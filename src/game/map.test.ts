import { createRun } from "./run";
import { describe, expect, it } from "vitest";
import { betaRun, defaultRun } from "../content/run";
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

it("keeps the first two layers shop-free across all three seeded acts", () => {
  for (const act of [betaRun, ...betaRun.laterActs!]) {
    const rules = { ...betaRun, ...act };
    for (const seed of seeds) {
      const { map } = createRun(rules, seed);
      if (Object.values(map).some(node => node.layer <= 2 && node.kind === "shop")) {
        throw Error(`Early shop for seed ${seed}`);
      }
      if (seed === 1) expect(map).toEqual(createRun(rules, seed).map);
    }
  }
});

it("offers free repairs early, at commitment and late on every beta path", () => {
  for (const act of [betaRun, ...betaRun.laterActs!]) {
    for (const seed of seeds) {
      const { map, currentNodeId } = createRun({ ...betaRun, ...act }, seed);
      const count = Object.values(map).filter(n => n.elite).length;
      expect([3, 4]).toContain(count);
      const exits = new Set<string>();
      const visit = (id: string, lastService: number, lastRest: number, elites: number) => {
        const node = map[id]!;
        const { layer, kind } = node;
        const service = kind === "shop" || kind === "rest";
        if (service && layer === lastService + 1) throw Error(`Adjacent stops at ${id} on seed ${seed}`);
        if (service) lastService = layer;
        if (kind === "rest") lastRest = layer;
        if ((layer === 5 && lastRest < 3) || (layer === 9 && lastRest < 7) || (layer === 14 && lastRest < 12)) {
          throw Error(`Missing free repair by ${id} on seed ${seed}`);
        }
        if (kind === "boss") {
          exits.add(node.lane!);
          return elites === 0;
        }
        if (layer - lastService > 3) throw Error(`Fourth encounter at ${id} on seed ${seed}`);
        let bypass = false;
        for (const edge of node.connections) {
          if (visit(edge.to, lastService, lastRest, elites + Number(!!node.elite))) bypass = true;
        }
        return bypass;
      };
      expect(visit(currentNodeId, 0, 0, 0)).toBe(true);
      expect(exits.size).toBe(3);
    }
  }
});
