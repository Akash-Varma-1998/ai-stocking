export type Exchange = "NSE" | "BSE";
export type ActionType = "STOCK_SPLIT" | "BONUS" | "DIVIDEND" | "RIGHTS" | "OTHER";
export type Direction = "bullish" | "bearish" | "neutral" | "unknown";
export interface Candle { timestamp: string; open: number; high: number; low: number; close: number; volume: number }
export interface FundamentalSnapshot {
  asOf: string; revenueGrowthPct?: number; profitGrowthPct?: number; epsGrowthPct?: number;
  operatingMarginPct?: number; roePct?: number; rocePct?: number; debtToEquity?: number;
  interestCoverage?: number; operatingCashFlow?: number; freeCashFlow?: number;
  promoterHoldingPct?: number; promoterPledgePct?: number; fiiHoldingPct?: number;
  diiHoldingPct?: number; pe?: number; industryPe?: number; pb?: number; marketCap?: number;
}
export interface NewsItem {
  title: string; url: string; publisher: string; publishedAt: string;
  sentiment: "positive" | "negative" | "neutral"; impact: "high" | "medium" | "low";
  reliability: number; summary?: string;
}
export interface CorporateAction {
  symbol: string; exchange: Exchange; type: ActionType; ratio?: string;
  announcementDate?: string; exDate: string; recordDate?: string;
  sourceName: string; sourceUrl: string; observedAt: string;
}
export interface AnalysisBundle {
  symbol: string; candles: Candle[]; fundamentals?: FundamentalSnapshot; news: NewsItem[];
  asOf: string; sources: string[];
}
export interface ScoreComponent { name: string; score: number; weight: number; contribution: number; explanation: string }
export interface StockOutlook {
  symbol: string; horizonDays: 1 | 3 | 7 | 30; status: "ready" | "insufficient_data";
  direction: Direction; score: number | null; confidence: number | null;
  label: "Buy Candidate" | "Hold" | "Avoid" | "Insufficient Data";
  components: ScoreComponent[]; indicators: Record<string, number | null>;
  reasons: string[]; risks: string[]; dataCoverage: string[]; asOf: string; sources: string[];
}