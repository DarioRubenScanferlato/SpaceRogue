import { describe, expect, it } from "vitest";
import { defaultRun } from "../content/run";
import { generateMap } from "./map";
import { Rng } from "./rng";

const config = defaultRun.map;
const seeds = Array.from({ length: 200 }, (_, seed) => seed);

describe("generateMap", () => {
  it("gives the same map for the same seed", () => {
    expect(generateMap(config, new Rng(7))).toEqual(generateMap(config, new Rng(7)));
    expect(generateMap(config, new Rng(7))).not.toEqual(generateMap(config, new Rng(8)));
  });

  it("only connects each node to the next layer, and only the boss is a dead end", () => {
    for (const seed of seeds) {
      const map = generateMap(config, new Rng(seed));
      for (const node of Object.values(map)) {
        expect(node.connections.length === 0).toBe(node.kind === "boss");
        for (const { to } of node.connections) expect(map[to]?.layer).toBe(node.layer + 1);
      }
    }
  });

  it("makes every node except the start reachable", () => {
    for (const seed of seeds) {
      const nodes = Object.values(generateMap(config, new Rng(seed)));
      const targets = new Set(nodes.flatMap((node) => node.connections.map(({ to }) => to)));
      for (const node of nodes) expect(targets.has(node.id)).toBe(node.kind !== "start");
    }
  });

  it("keeps layer sizes and fuel costs within the configured ranges", () => {
    for (const seed of seeds) {
      const nodes = Object.values(generateMap(config, new Rng(seed)));
      for (let layer = 1; layer <= config.encounterLayers; layer++) {
        const size = nodes.filter((node) => node.layer === layer).length;
        expect(size).toBeGreaterThanOrEqual(config.nodesPerLayer.min);
        expect(size).toBeLessThanOrEqual(config.nodesPerLayer.max);
      }
      for (const { fuelCost } of nodes.flatMap((node) => node.connections)) {
        expect(fuelCost).toBeGreaterThanOrEqual(config.fuelCost.min);
        expect(fuelCost).toBeLessThanOrEqual(config.fuelCost.max);
      }
    }
  });
});
