import { describe, expect, it } from "vitest";
import { ema, rsi, sma } from "./indicators.js";
describe("technical indicators", () => {
  it("calculates a simple moving average", () => expect(sma([1,2,3,4],3)).toBe(3));
  it("returns null when there is not enough history", () => expect(sma([1,2],3)).toBeNull());
  it("calculates EMA from a valid series", () => expect(ema([1,2,3,4,5],3)).not.toBeNull());
  it("detects a monotonic rise with RSI 100", () => expect(rsi(Array.from({length:16},(_,i)=>i+1))).toBe(100));
});