import type { AnalysisBundle, ScoreComponent, StockOutlook } from "../domain/types.js";
import { calculateIndicators } from "./indicators.js";

const clamp = (value: number, min = -100, max = 100) => Math.max(min, Math.min(max, value));
const present = (value: number | undefined): value is number => typeof value === "number" && Number.isFinite(value);

export function buildOutlook(bundle: AnalysisBundle, horizonDays: 1 | 3 | 7 | 30): StockOutlook {
  const indicators = calculateIndicators(bundle.candles);
  const components: ScoreComponent[] = [];
  const reasons: string[] = [], risks: string[] = [], coverage: string[] = [];
  const add = (name: string, score: number, weight: number, explanation: string) => {
    const safe = clamp(score);
    components.push({ name, score: safe, weight, contribution: safe * weight, explanation });
  };

  if (bundle.candles.length >= 20) {
    const trend = indicators.sma20 !== null && indicators.latestPrice !== null
      ? (indicators.latestPrice > indicators.sma20 ? 35 : -35) : 0;
    const momentum = indicators.return5dPct === null ? 0 : clamp(indicators.return5dPct * 5);
    const rsi = indicators.rsi14 === null ? 0 : indicators.rsi14 > 70 ? -30 : indicators.rsi14 < 30 ? 25 : (50 - indicators.rsi14) * -0.7;
    add("Price trend", trend, 0.35, "Latest close compared with the 20-session average.");
    add("Short momentum", momentum, 0.25, "Five-session price return, scaled and capped.");
    add("RSI", rsi, 0.15, "14-session RSI; extreme readings are treated as risk, not certainty.");
    coverage.push("price_history");
    if (trend > 0) reasons.push("Latest close is above the 20-session average.");
    if (momentum > 10) reasons.push("Short-term price momentum is positive.");
    if (rsi < -15) risks.push("RSI indicates potentially overbought conditions.");
    if (rsi > 15) reasons.push("RSI indicates a potentially oversold rebound setup; confirmation is needed.");
  }

  const f = bundle.fundamentals;
  if (f) {
    const growth = [f.revenueGrowthPct, f.profitGrowthPct, f.epsGrowthPct].filter(present);
    if (growth.length) {
      const avg = growth.reduce((a,b)=>a+b,0)/growth.length;
      add("Business growth", clamp(avg * 2), 0.25, "Average of available year-on-year revenue, profit and EPS growth.");
      coverage.push("fundamentals");
      if (avg > 0) reasons.push("Available growth metrics are positive on average.");
      if (avg < 0) risks.push("Available growth metrics are negative on average.");
    }
    if (present(f.debtToEquity) && f.debtToEquity > 1.5) risks.push("Debt-to-equity is elevated; review leverage and cash flows.");
    if (present(f.promoterPledgePct) && f.promoterPledgePct > 20) risks.push("Promoter pledge is elevated and deserves further review.");
    if (present(f.roePct) && f.roePct < 8) risks.push("Return on equity is relatively weak.");
    if (present(f.pe) && present(f.industryPe) && f.pe > f.industryPe * 1.5) risks.push("Valuation is materially above the supplied industry P/E.");
  }
  const usableNews = bundle.news.filter(n => n.reliability >= 0.6);
  if (usableNews.length) {
    const weighted = usableNews.reduce((sum, n) => sum + (n.sentiment === "positive" ? 1 : n.sentiment === "negative" ? -1 : 0) * (n.impact === "high" ? 1 : n.impact === "medium" ? 0.6 : 0.3) * n.reliability, 0);
    add("Verified news sentiment", clamp(weighted / usableNews.length * 100), 0.15, "Publisher reliability and stated impact weight the available news sentiment.");
    coverage.push("news");
    if (weighted > 0) reasons.push("Recent reliable news items skew positive.");
    if (weighted < 0) risks.push("Recent reliable news items skew negative.");
  }

  if (components.length === 0) return {
    symbol: bundle.symbol, horizonDays, status: "insufficient_data", direction: "unknown",
    score: null, confidence: null, label: "Insufficient Data", components: [],
    indicators, reasons: ["Not enough verified price, fundamental or reliable news data to calculate an outlook."],
    risks: ["Do not interpret missing data as a neutral or positive signal."], dataCoverage: coverage,
    asOf: bundle.asOf, sources: bundle.sources
  };

  const weightTotal = components.reduce((sum, c) => sum + c.weight, 0);
  const score = clamp(components.reduce((sum, c) => sum + c.contribution, 0) / weightTotal);
  const confidence = Math.round(Math.min(75, 25 + coverage.length * 15 + Math.min(bundle.candles.length, 100) / 10));
  const direction = score >= 15 ? "bullish" : score <= -15 ? "bearish" : "neutral";
  const label = score >= 35 ? "Buy Candidate" : score <= -30 ? "Avoid" : "Hold";
  if (horizonDays === 1 && indicators.volatilityAnnualizedPct !== null && indicators.volatilityAnnualizedPct > 55)
    risks.push("High annualized historical volatility makes a one-day view especially uncertain.");
  if (bundle.candles.length < 50) risks.push("Price history is shorter than 50 sessions; longer-term trend context is limited.");
  risks.push("Score and confidence are heuristic research signals, not calibrated return probabilities or investment advice.");
  return { symbol: bundle.symbol, horizonDays, status: "ready", direction, score: Math.round(score),
    confidence, label, components, indicators, reasons, risks, dataCoverage: coverage,
    asOf: bundle.asOf, sources: bundle.sources };
}