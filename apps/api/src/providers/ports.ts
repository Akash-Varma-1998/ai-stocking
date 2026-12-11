import type { Candle, CorporateAction, FundamentalSnapshot, NewsItem } from "../domain/types.js";

export interface StockDataProvider {
  readonly name: string;
  getCandles(symbol: string, from: string, to: string): Promise<Candle[]>;
  getFundamentals(symbol: string): Promise<FundamentalSnapshot | null>;
  getNews(symbol: string, since: string): Promise<NewsItem[]>;
  getCorporateActions(from: string, to: string): Promise<CorporateAction[]>;
}
export class ProviderNotConfiguredError extends Error {
  constructor(message = "No verified market-data provider is configured.") { super(message); this.name = "ProviderNotConfiguredError"; }
}
export class UnavailableDataProvider implements StockDataProvider {
  readonly name = "unconfigured";
  async getCandles(): Promise<Candle[]> { throw new ProviderNotConfiguredError(); }
  async getFundamentals(): Promise<null> { throw new ProviderNotConfiguredError(); }
  async getNews(): Promise<NewsItem[]> { throw new ProviderNotConfiguredError(); }
  async getCorporateActions(): Promise<CorporateAction[]> { throw new ProviderNotConfiguredError(); }
}
export class ProviderRegistry {
  constructor(private readonly provider: StockDataProvider = new UnavailableDataProvider()) {}
  get active(): StockDataProvider { return this.provider; }
  get configured(): boolean { return this.provider.name !== "unconfigured"; }
}