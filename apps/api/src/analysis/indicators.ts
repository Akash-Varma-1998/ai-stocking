import type { Candle } from "../domain/types.js";

export function sma(values: number[], period: number): number | null {
  if (period < 1 || values.length < period) return null;
  const window = values.slice(-period);
  return window.reduce((sum, value) => sum + value, 0) / period;
}
export function ema(values: number[], period: number): number | null {
  if (period < 1 || values.length < period) return null;
  const seed = values.slice(0, period).reduce((a, b) => a + b, 0) / period;
  const multiplier = 2 / (period + 1);
  return values.slice(period).reduce((previous, value) => (value - previous) * multiplier + previous, seed);
}
export function rsi(closes: number[], period = 14): number | null {
  if (closes.length <= period) return null;
  let gains = 0, losses = 0;
  for (let i = closes.length - period; i < closes.length; i++) {
    const change = closes[i]! - closes[i - 1]!;
    if (change > 0) gains += change; else losses -= change;
  }
  if (losses === 0) return gains === 0 ? 50 : 100;
  const rs = (gains / period) / (losses / period);
  return 100 - 100 / (1 + rs);
}
export function calculateIndicators(candles: Candle[]): Record<string, number | null> {
  const closes = candles.map(c => c.close);
  const volumes = candles.map(c => c.volume);
  const latest = closes.at(-1) ?? null;
  const ma20 = sma(closes, 20), ma50 = sma(closes, 50);
  const ema12 = ema(closes, 12), ema26 = ema(closes, 26);
  const macd = ema12 !== null && ema26 !== null ? ema12 - ema26 : null;
  const avgVolume20 = sma(volumes, 20);
  const returns = closes.slice(1).map((v, i) => (v - closes[i]!) / closes[i]!);
  const mean = returns.length ? returns.reduce((a,b)=>a+b,0)/returns.length : 0;
  const volatility = returns.length > 1 ? Math.sqrt(returns.reduce((s,v)=>s+(v-mean)**2,0)/(returns.length-1))*Math.sqrt(252)*100 : null;
  return {
    latestPrice: latest, sma20: ma20, sma50: ma50, rsi14: rsi(closes),
    ema12, ema26, macd, avgVolume20,
    volumeRatio: avgVolume20 && volumes.length ? volumes.at(-1)! / avgVolume20 : null,
    volatilityAnnualizedPct: volatility,
    return5dPct: closes.length >= 6 ? (closes.at(-1)! / closes.at(-6)! - 1) * 100 : null,
    return20dPct: closes.length >= 21 ? (closes.at(-1)! / closes.at(-21)! - 1) * 100 : null
  };
}