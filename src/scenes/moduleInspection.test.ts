import { describe, expect, it } from "vitest";
import { cellsOf, rotate } from "../game/ship";
import { perimeter } from "./moduleInspection";
import { moduleStyles } from "./theme";

describe("module inspection", () => {
  it("traces concave edges and leaves shared sides clear in all four orientations", () => {
    for (const turn of [0, 1, 2, 3] as const) {
      const cells = cellsOf(rotate(["###", "#.."], turn));
      const edges = perimeter(cells);
      expect(edges).toHaveLength(10);
      for (const [a, b, c, d] of edges) {
        const adjacent = cells.filter(({ x, y }) =>
          Math.abs(x + 0.5 - (a + c) / 2) + Math.abs(y + 0.5 - (b + d) / 2) === 0.5);
        expect(adjacent).toHaveLength(1);
      }
    }
  });

  it("keeps all types distinct, with red weapons and cyan shields", () => {
    const colors = Object.values(moduleStyles).map(s => s.color);
    expect(new Set(colors).size).toBe(colors.length);
    expect(moduleStyles.weapon.color).toBe(0xff414d);
    expect(moduleStyles.shield.color).toBe(0x27edff);
  });
});
