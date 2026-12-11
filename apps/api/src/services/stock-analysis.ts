import type { AnalysisBundle, StockOutlook } from "../domain/types.js";
import type { StockDataProvider } from "../providers/ports.js";
import { buildOutlook } from "../analysis/scoring.js";

export async function analyseStock(provider: StockDataProvider, symbol: string, horizon: 1 | 3 | 7 | 30): Promise<StockOutlook> {
  const now = new Date();
  const from = new Date(now.getTime() - 400 * 86400000).toISOString().slice(0,10);
  const to = now.toISOString().slice(0,10);
  const since = new Date(now.getTime() - 30 * 86400000).toISOString();
  const results = await Promise.allSettled([
    provider.getCandles(symbol, from, to),
    provider.getFundamentals(symbol),
    provider.getNews(symbol, since)
  ]);
  const candleResult = results[0]!;
  const fundamentalsResult = results[1]!;
  const newsResult = results[2]!;
  const candles = candleResult.status === "fulfilled" ? candleResult.value : [];
  const fundamentals = fundamentalsResult.status === "fulfilled" ? fundamentalsResult.value : null;
  const news = newsResult.status === "fulfilled" ? newsResult.value : [];
  const warnings = results.flatMap((result, index) => result.status === "rejected"
    ? [["price history", "fundamentals", "news"][index] + " feed unavailable"] : []);
  const bundle: AnalysisBundle = {
    symbol, candles: [...candles].sort((a,b)=>a.timestamp.localeCompare(b.timestamp)),
    ...(fundamentals ? { fundamentals } : {}), news, providerWarnings: warnings,
    asOf: now.toISOString(), sources: [provider.name]
  };
  return buildOutlook(bundle, horizon);
}