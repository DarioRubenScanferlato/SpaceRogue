import { describe, expect, it } from "vitest";
import { chargeSegments, litOfCell } from "./chargeSegments";

describe("charge bar segments (T260)", () => {
  it("shows six for a cost of 3, with two lit and the third half filled at 1.25", () => {
    expect(chargeSegments(3, 1.25).map(s => s.lit)).toEqual([1, 1, 0.5, 0, 0, 0]);
  });

  it("ends a cost between half units with a shorter segment", () => {
    const parts = chargeSegments(11.2, 11.1);
    expect(parts).toHaveLength(23);
    expect(parts.at(-1)!.size * 11.2).toBeCloseTo(0.2);
    expect(parts.at(-1)!.lit).toBeCloseTo(0.5);
    expect(parts.reduce((sum, s) => sum + s.size, 0)).toBeCloseTo(1);
  });

  it("stays within empty and full, on and around a boundary", () => {
    expect(chargeSegments(3, 0).every(s => s.lit === 0)).toBe(true);
    expect(chargeSegments(3, 9).every(s => s.lit === 1)).toBe(true);
    expect(chargeSegments(3, 0.5).map(s => s.lit).slice(0, 2)).toEqual([1, 0]);
    expect(chargeSegments(0, 1)).toEqual([]);
  });

  it("splits the same fraction over a module's columns", () => {
    expect([0, 1, 2].map(column => litOfCell(0.5, 3, column))).toEqual([1, 0.5, 0]);
  });
});
