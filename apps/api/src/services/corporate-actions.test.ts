import { describe, expect, it } from "vitest";
import { normalizeCorporateActions } from "./corporate-actions.js";
describe("corporate action normalization", () => {
  it("filters dates and deduplicates the same event", () => {
    const base = {symbol:"reliance",exchange:"NSE",type:"STOCK_SPLIT",ratio:"1:2",exDate:"2026-12-15",sourceName:"Exchange",sourceUrl:"https://example.com/event",observedAt:"2026-12-10T10:00:00.000Z"};
    const rows = normalizeCorporateActions([base,{...base,observedAt:"2026-12-11T10:00:00.000Z"},{...base,exDate:"2027-01-01"}],"2026-12-01","2026-12-31");
    expect(rows).toHaveLength(1);
    expect(rows[0]?.symbol).toBe("RELIANCE");
    expect(rows[0]?.observedAt).toBe("2026-12-11T10:00:00.000Z");
  });
});