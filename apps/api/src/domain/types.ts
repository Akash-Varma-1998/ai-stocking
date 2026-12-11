export type Exchange = "NSE" | "BSE";
export type ActionType = "STOCK_SPLIT" | "BONUS" | "DIVIDEND" | "RIGHTS" | "OTHER";
export type Direction = "bullish" | "bearish" | "neutral" | "unknown";
export interface Candle { timestamp: string; open: number; high: number; low: number; close: number; volume: number }
export interface FundamentalSnapshot {
  asOf: string;
  revenueGrowthPct?: number | undefined; profitGrowthPct?: number | undefined; epsGrowthPct?: number | undefined;
  operatingMarginPct?: number | undefined; roePct?: number | undefined; rocePct?: number | undefined;
  debtToEquity?: number | undefined; interestCoverage?: number | undefined;
  operatingCashFlow?: number | undefined; freeCashFlow?: number | undefined;
  promoterHoldingPct?: number | undefined; promoterPledgePct?: number | undefined;
  fiiHoldingPct?: number | undefined; diiHoldingPct?: number | undefined;
  pe?: number | undefined; industryPe?: number | undefined; pb?: number | undefined; marketCap?: number | undefined;
}
export interface NewsItem {
  title: string; url: string; publisher: string; publishedAt: string;
  sentiment: "positive" | "negative" | "neutral"; impact: "high" | "medium" | "low";
  reliability: number; summary?: string | undefined;
}
export interface CorporateAction {
  symbol: string; exchange: Exchange; type: ActionType; ratio?: string | undefined;
  announcementDate?: string | undefined; exDate: string; recordDate?: string | undefined;
  sourceName: string; sourceUrl: string; observedAt: string;
}
export interface AnalysisBundle {
  symbol: string; candles: Candle[]; fundamentals?: FundamentalSnapshot | undefined; news: NewsItem[];
  providerWarnings?: string[] | undefined; asOf: string; sources: string[];
}
export interface ScoreComponent { name: string; score: number; weight: number; contribution: number; explanation: string }
export interface StockOutlook {
  symbol: string; horizonDays: 1 | 3 | 7 | 30; status: "ready" | "insufficient_data";
  direction: Direction; score: number | null; confidence: number | null;
  label: "Buy Candidate" | "Hold" | "Avoid" | "Insufficient Data";
  components: ScoreComponent[]; indicators: Record<string, number | null>;
  reasons: string[]; risks: string[]; dataCoverage: string[]; asOf: string; sources: string[];
}