import { describe, expect, it } from "vitest";
import { along, beam, foreshorten, oblong, ramp, slab, slant, strip, type Point } from "./ground";
import { canvas, get } from "./pixels";

/** Back from the picture to the ground. */
const flat = ([x, y]: Point): Point => [x, y / foreshorten];
const from = (a: Point, b: Point): Point => [flat(b)[0] - flat(a)[0], flat(b)[1] - flat(a)[1]];
const size = ([x, y]: Point) => Math.hypot(x, y);
const dot = (a: Point, b: Point) => a[0] * b[0] + a[1] * b[1];

describe("pieces at an angle on the ground (T282)", () => {
  it("keeps lengths and square corners on the ground, whichever way a piece is turned", () => {
    for (const degrees of [0, slant, 45, 90, 180 + slant]) {
      const [a, b, c, d] = oblong([50, 50], degrees, 30, 12) as [Point, Point, Point, Point];
      expect(size(from(a, b))).toBeCloseTo(30);
      expect(size(from(b, c))).toBeCloseTo(12);
      expect(dot(from(a, b), from(b, c))).toBeCloseTo(0);
      // Opposite sides are parallel in the picture too: there is no vanishing point.
      expect(b[0] - a[0]).toBeCloseTo(c[0] - d[0]);
      expect(b[1] - a[1]).toBeCloseTo(c[1] - d[1]);
    }
  });

  it("steps two across for one down at the yard's slant", () => {
    const [x, y] = along(slant, 20);
    expect(x / y).toBeCloseTo(2);
  });

  it("keeps a strip as wide along each leg, however it bends", () => {
    const route: Point[] = [[60, 10], [60, 40], [30, 55]], width = 6;
    const sides = strip(route, width);
    for (let leg = 0; leg < 2; leg++) {
      const left = sides[leg]!, right = sides[sides.length - 1 - leg]!;
      const way = from(route[leg]!, route[leg + 1]!), across = from(left, right);
      const square: Point = [-way[1] / size(way), way[0] / size(way)];
      expect(Math.abs(dot(across, square))).toBeCloseTo(width);
    }
  });

  it("draws walls upright and at full height on every near side, turned or not", () => {
    for (const degrees of [0, slant, 45]) {
      const c = canvas(120, 100), marked = "123456";
      slab(c, { corners: oblong([50, 40], degrees, 30, 20), h: 10, alloy: "ferric", shadow: 0, wall: () => marked });
      let columns = 0;
      for (let x = 0; x < 120; x++) {
        const wall = Array.from({ length: 100 }, (_, y) => y).filter(y => get(c, x, y) === marked);
        if (!wall.length) continue;
        columns++;
        expect(wall.length).toBe(10);
        expect(wall.at(-1)! - wall[0]!).toBe(9);
      }
      expect(columns).toBeGreaterThanOrEqual(29);
    }
  });

  it("draws beams and ramps in every direction", () => {
    for (let degrees = 0; degrees < 360; degrees += 30) {
      const c = canvas(120, 120), reach = along(degrees, 30);
      beam(c, [[60, 60], [60 + reach[0], 60 + reach[1]]], { width: 6, h: 4, alloy: "solar" });
      expect(get(c, Math.round(60 + reach[0] / 2), Math.round(56 + reach[1] / 2))).not.toBeNull();
      const other = canvas(120, 120);
      ramp(other, [60, 60], degrees, { w: 20, d: 20, h: 8, alloy: "ferric", mark: "ffffff" });
      expect(other.data.some(pixel => pixel === "ffffff")).toBe(true);
    }
  });
});
