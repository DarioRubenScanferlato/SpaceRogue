import { createRun } from "./run";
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

  it("takes twelve jumps from the start to the boss", () => {
    for (const seed of seeds) {
      const nodes = Object.values(generateMap(config, new Rng(seed)));
      expect(nodes.find((node) => node.kind === "boss")?.layer).toBe(12);
    }
  });

  it("always has a route that the starting fuel covers, battles included", () => {
    // A battle burns about 2 fuel today. The rest is margin.
    const battleBurn = 2.5;
    for (const seed of seeds) {
      const map = generateMap(config, new Rng(seed));
      const cheapest = new Map<string, number>();
      for (const node of Object.values(map).reverse()) {
        const routes = node.connections.map(
          ({ to, fuelCost }) => fuelCost + (map[to]?.kind === "battle" ? battleBurn : 0) + (cheapest.get(to) ?? 0),
        );
        cheapest.set(node.id, routes.length ? Math.min(...routes) : 0);
      }
      expect(cheapest.get("0-0")).toBeLessThanOrEqual(defaultRun.startingFuel);
    }
  });
});

it("avoids adjacent service stops, immediate rests and forced fourth encounters on every route", () => {
  for (const seed of [...seeds, 463]) {
    const run = createRun(defaultRun, seed);
    const visit = (id: string, previousService: boolean, streak: number) => {
      const node = run.map[id]!;
      if (node.kind === "boss") return;
      const service = node.kind === "rest" || node.kind === "shop";
      if (node.layer === 1 && node.kind === "rest") throw new Error(`Rest at start of seed ${seed}`);
      if (service && previousService) throw new Error(`Adjacent services at ${id} seed ${seed}`);
      const length = service || node.kind === "start" ? 0 : streak + 1;
      if (length > 3) throw new Error(`Fourth forced encounter at ${id} seed ${seed}`);
      for (const edge of node.connections) visit(edge.to, service, node.connections.length > 1 ? 0 : length);
    };
    visit(run.currentNodeId, false, 0);
  }
});
