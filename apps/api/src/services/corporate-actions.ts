import { z } from "zod";
import type { CorporateAction } from "../domain/types.js";

const actionSchema = z.object({
  symbol: z.string().trim().min(1).max(20).transform(v => v.toUpperCase()),
  exchange: z.enum(["NSE", "BSE"]), type: z.enum(["STOCK_SPLIT", "BONUS", "DIVIDEND", "RIGHTS", "OTHER"]),
  ratio: z.string().optional(), announcementDate: z.string().date().optional(),
  exDate: z.string().date(), recordDate: z.string().date().optional(),
  sourceName: z.string().min(1), sourceUrl: z.string().url(), observedAt: z.string().datetime()
});
export function normalizeCorporateActions(rows: unknown[], from: string, to: string): CorporateAction[] {
  const unique = new Map<string, CorporateAction>();
  for (const row of rows) {
    const parsed = actionSchema.safeParse(row);
    if (!parsed.success) continue;
    const item = parsed.data;
    if (item.exDate < from || item.exDate > to) continue;
    const key = [item.symbol,item.exchange,item.type,item.exDate,item.ratio ?? ""].join("|");
    const previous = unique.get(key);
    if (!previous || item.observedAt > previous.observedAt) unique.set(key, item);
  }
  return [...unique.values()].sort((a,b)=>a.exDate.localeCompare(b.exDate) || a.symbol.localeCompare(b.symbol));
}