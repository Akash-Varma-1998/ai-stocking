import type { AnalysisBundle, StockOutlook } from "../domain/types.js";
import type { StockDataProvider } from "../providers/ports.js";
import { buildOutlook } from "../analysis/scoring.js";

export async function analyseStock(provider: StockDataProvider, symbol: string, horizon: 1 | 3 | 7 | 30): Promise<StockOutlook> {
  const now = new Date();
  const from = new Date(now.getTime() - 400 * 86400000).toISOString().slice(0,10);
  const to = now.toISOString().slice(0,10);
  const [candles, fundamentals, news] = await Promise.all([
    provider.getCandles(symbol, from, to),
    provider.getFundamentals(symbol),
    provider.getNews(symbol, new Date(now.getTime() - 30 * 86400000).toISOString())
  ]);
  const bundle: AnalysisBundle = {
    symbol, candles: [...candles].sort((a,b)=>a.timestamp.localeCompare(b.timestamp)),
    ...(fundamentals ? { fundamentals } : {}), news,
    asOf: now.toISOString(), sources: [provider.name]
  };
  return buildOutlook(bundle, horizon);
}