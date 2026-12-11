import { describe, expect, it } from "vitest";
import { buildOutlook } from "./scoring.js";
import type { AnalysisBundle } from "../domain/types.js";
describe("outlook scoring", () => {
  it("does not invent a score when there is no evidence", () => {
    const bundle: AnalysisBundle = {symbol:"TEST",candles:[],news:[],asOf:"2026-01-01T00:00:00.000Z",sources:[]};
    expect(buildOutlook(bundle,7).status).toBe("insufficient_data");
    expect(buildOutlook(bundle,7).score).toBeNull();
  });
  it("returns a bounded score when price history is available", () => {
    const candles = Array.from({length:60},(_,i)=>({timestamp:new Date(Date.UTC(2026,0,i+1)).toISOString(),open:100+i,high:102+i,low:99+i,close:101+i,volume:1000+i}));
    const bundle: AnalysisBundle = {symbol:"TEST",candles,news:[],asOf:"2026-03-01T00:00:00.000Z",sources:["test-fixture"]};
    const result = buildOutlook(bundle,7);
    expect(result.status).toBe("ready");
    expect(result.score).toBeGreaterThanOrEqual(-100);
    expect(result.score).toBeLessThanOrEqual(100);
  });
});