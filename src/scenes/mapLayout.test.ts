import { expect, it } from "vitest";
import { betaRun } from "../content/run";
import { createRun } from "../game/run";
import { verticalRoute } from "./mapLayout";

it("keeps the current node and every next jump on screen across a bottom-up act", () => {
  for (const seed of [1, 2, 12, 21, 77]) {
    const { map } = createRun(betaRun, seed);
    for (const node of Object.values(map)) {
      const route = verticalRoute(map, node.id);
      const here = route.positions.get(node.id)!;
      expect(route.clamp(-9999)).toBe(route.min);
      expect(route.clamp(9999)).toBe(route.max);
      expect(here.y + route.home).toBeLessThanOrEqual(544);
      expect(here.y + route.home).toBeGreaterThanOrEqual(148);
      for (const edge of node.connections) {
        const next = route.positions.get(edge.to)!;
        expect(next.y).toBeLessThan(here.y);
        expect(next.y + route.home).toBeGreaterThanOrEqual(148);
        expect(next.x).toBeGreaterThan(76);
        expect(next.x).toBeLessThan(1204);
      }
    }
  }
});
