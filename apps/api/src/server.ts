import "dotenv/config";
import Fastify from "fastify";
import { z } from "zod";

const config = z.object({ HOST:z.string().default("0.0.0.0"), PORT:z.coerce.number().int().min(1).max(65535).default(3001) }).parse(process.env);
const app = Fastify({ logger:true });

app.get("/health", async () => ({ status:"ok", service:"ai-stocking-api", timestamp:new Date().toISOString() }));

// Provider adapters must return sourced, timestamped records. Never synthesize corporate actions.
app.get("/api/v1/splits", async (request, reply) => {
  const query = z.object({ from:z.string().date().optional(), to:z.string().date().optional() }).safeParse(request.query);
  if (!query.success) return reply.code(400).send({ error:"Dates must use YYYY-MM-DD." });
  const today = new Date().toISOString().slice(0,10);
  const from = query.data.from ?? today;
  const to = query.data.to ?? new Date(Date.now()+2*86400000).toISOString().slice(0,10);
  if (from > to) return reply.code(400).send({ error:"from must not be after to." });
  return { from,to,count:0,events:[],sourceStatus:"provider_not_configured" };
});

app.get("/api/v1/stocks/:symbol/outlook", async (request, reply) => {
  const params=z.object({symbol:z.string().trim().min(1).max(20).regex(/^[A-Za-z0-9&.-]+$/)}).safeParse(request.params);
  const query=z.object({horizon:z.coerce.number().refine(v=>[1,3,7,30].includes(v)).default(7)}).safeParse(request.query);
  if(!params.success || !query.success) return reply.code(400).send({error:"Invalid symbol or horizon; use 1, 3, 7 or 30 days."});
  return {symbol:params.data.symbol.toUpperCase(),horizonDays:query.data.horizon,status:"insufficient_data",direction:"unknown",confidence:null,label:"Insufficient Data",reasons:["No verified market, fundamental or news provider is configured yet."],risks:[],dataCoverage:[]};
});

await app.listen({host:config.HOST,port:config.PORT});
