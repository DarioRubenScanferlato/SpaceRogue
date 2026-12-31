import { describe, expect, it } from "vitest";
import { cellWidthFor, controlWidth, rateAt, wheelRate } from "./powerCells";

describe("power cells (T275)", () => {
  it("switches off at the switch and asks for the cell that was clicked", () => {
    expect(rateAt(2.5, 15, 0)).toBe(0);
    expect(rateAt(2.5, 15, 22)).toBe(0);
    expect(rateAt(2.5, 15, 26)).toBe(0.5);
    expect(rateAt(2.5, 15, 26 + 17 * 2)).toBe(1.5);
    // The gap after a cell still belongs to it, and past the last is the last.
    expect(rateAt(2.5, 15, 26 + 16)).toBe(0.5);
    expect(rateAt(2.5, 15, 999)).toBe(2.5);
  });

  it("moves one step a turn of the wheel and stays within the module", () => {
    expect(wheelRate(2.5, 1, -100)).toBe(1.5);
    expect(wheelRate(2.5, 1, 100)).toBe(0.5);
    expect(wheelRate(2.5, 2.5, -1)).toBe(2.5);
    expect(wheelRate(2.5, 0, 1)).toBe(0);
  });

  it("narrows the cells until a big module fits", () => {
    for (const max of [0.5, 3, 4, 6]) {
      const cell = cellWidthFor(max, 148, 15);
      expect(cell).toBeGreaterThan(0);
      expect(controlWidth(max, cell)).toBeLessThanOrEqual(148);
    }
    expect(cellWidthFor(2.5, 148, 15)).toBe(15);
  });
});
