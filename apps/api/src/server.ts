import "dotenv/config";
import Fastify from "fastify";
import { z } from "zod";
import { ProviderRegistry, ProviderNotConfiguredError } from "./providers/ports.js";
import { normalizeCorporateActions } from "./services/corporate-actions.js";
import { analyseStock } from "./services/stock-analysis.js";

const config = z.object({
  HOST: z.string().default("0.0.0.0"),
  PORT: z.coerce.number().int().min(1).max(65535).default(3001)
}).parse(process.env);
const app = Fastify({ logger: true });
const providers = new ProviderRegistry();

const dateRangeSchema = z.object({
  from: z.string().date().optional(),
  to: z.string().date().optional()
});
const symbolSchema = z.object({
  symbol: z.string().trim().min(1).max(20).regex(/^[A-Za-z0-9&.-]+$/).transform(v => v.toUpperCase())
});
const outlookQuerySchema = z.object({
  horizon: z.coerce.number().refine(v => [1,3,7,30].includes(v)).transform(v => v as 1 | 3 | 7 | 30).default(7)
});

app.get("/health", async () => ({
  status: "ok", service: "ai-stocking-api", timestamp: new Date().toISOString(),
  provider: providers.active.name, providerConfigured: providers.configured
}));
app.get("/api/v1/market/status", async () => ({
  provider: providers.active.name, configured: providers.configured,
  capabilities: ["candles", "fundamentals", "news", "corporate_actions"],
  message: providers.configured ? "Provider adapter registered." : "Provider credentials and a verified adapter are not configured."
}));

app.get("/api/v1/splits", async (request, reply) => {
  const parsed = dateRangeSchema.safeParse(request.query);
  if (!parsed.success) return reply.code(400).send({ error: "Dates must use YYYY-MM-DD." });
  const today = new Date().toISOString().slice(0,10);
  const from = parsed.data.from ?? today;
  const to = parsed.data.to ?? new Date(Date.now() + 2 * 86400000).toISOString().slice(0,10);
  if (from > to) return reply.code(400).send({ error: "from must not be after to." });
  try {
    const actions = await providers.active.getCorporateActions(from, to);
    const events = normalizeCorporateActions(actions, from, to);
    return { from, to, count: events.filter(e => e.type === "STOCK_SPLIT").length, events, sourceStatus: "connected", provider: providers.active.name };
  } catch (error) {
    if (error instanceof ProviderNotConfiguredError) return { from, to, count: 0, events: [], sourceStatus: "provider_not_configured" };
    request.log.error(error);
    return reply.code(502).send({ error: "Corporate-action provider request failed.", sourceStatus: "provider_error" });
  }
});

app.get("/api/v1/stocks/:symbol/outlook", async (request, reply) => {
  const params = symbolSchema.safeParse(request.params);
  const query = outlookQuerySchema.safeParse(request.query);
  if (!params.success || !query.success) return reply.code(400).send({ error: "Invalid symbol or horizon; use 1, 3, 7 or 30 days." });
  try {
    return await analyseStock(providers.active, params.data.symbol, query.data.horizon);
  } catch (error) {
    if (error instanceof ProviderNotConfiguredError) return {
      symbol: params.data.symbol, horizonDays: query.data.horizon, status: "insufficient_data",
      direction: "unknown", score: null, confidence: null, label: "Insufficient Data",
      components: [], indicators: {}, reasons: ["No verified market, fundamental or news provider is configured yet."],
      risks: ["No live or historical data has been used. No investment conclusion can be drawn."],
      dataCoverage: [], asOf: new Date().toISOString(), sources: []
    };
    request.log.error(error);
    return reply.code(502).send({ error: "Stock-data provider request failed." });
  }
});

app.setErrorHandler((error, request, reply) => {
  request.log.error(error);
  reply.code(500).send({ error: "Unexpected server error." });
});

await app.listen({ host: config.HOST, port: config.PORT });
