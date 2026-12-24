import { describe, expect, it } from "vitest";
import { defaultRun } from "../content/run";
import { applyAction, canTravel, createRun, isOutOfFuel, type RunState } from "./run";
import type { Ship } from "./ship";

const ship: Ship = {
  design: { id: "test", name: "Test", description: "", maxHull: 20, grid: ["#"] },
  hull: 20,
  installed: [
    {
      uid: 1,
      module: { type: "cargoBay", id: "bay", name: "Bay", price: 16, shape: ["#"], capacity: 50 },
      upgraded: false,
      x: 0,
      y: 0,
      rotation: 0,
    },
  ],
  stowed: [],
  items: [],
  buffs: [],
  nextUid: 2,
};

/** Start connects to a shop for 2 fuel and a battle for 3. Both lead to the boss for 1. */
function runWithFuel(fuel: number): RunState {
  return {
    rngState: 0,
    currentNodeId: "start",
    fuel,
    ammo: 0,
    credits: 0,
    stage: { name: "travel", ship },
    map: {
      start: {
        id: "start",
        kind: "start",
        layer: 0,
        connections: [
          { to: "shop", fuelCost: 2 },
          { to: "battle", fuelCost: 3 },
        ],
      },
      shop: { id: "shop", kind: "shop", layer: 1, connections: [{ to: "boss", fuelCost: 1 }] },
      battle: { id: "battle", kind: "battle", layer: 1, connections: [{ to: "boss", fuelCost: 1 }] },
      boss: { id: "boss", kind: "boss", layer: 2, connections: [] },
    },
  };
}

describe("createRun", () => {
  it("starts at the start node with the configured fuel and credits", () => {
    const run = createRun(defaultRun, 1);
    expect(run.map[run.currentNodeId]?.kind).toBe("start");
    expect(run.fuel).toBe(defaultRun.startingFuel);
    expect(run.credits).toBe(defaultRun.startingCredits);
  });

  it("offers one ship per starting design, each at full hull with a reactor, weapon and cargo bay", () => {
    const run = createRun(defaultRun, 1);
    if (run.stage.name !== "pickShip") throw new Error("expected the pickShip stage");
    expect(run.stage.offers.map((offer) => offer.design)).toEqual(defaultRun.startingShips);
    for (const offer of run.stage.offers) {
      expect(offer.hull).toBe(offer.design.maxHull);
      expect(offer.installed.map(({ module }) => module.type)).toEqual(["reactor", "weapon", "cargoBay"]);
    }
  });

  it("gives the same run for the same seed", () => {
    expect(createRun(defaultRun, 7)).toEqual(createRun(defaultRun, 7));
  });

  it("varies the starting modules between seeds", () => {
    const loadouts = new Set(
      [1, 2, 3, 4, 5].map((seed) => {
        const { stage } = createRun(defaultRun, seed);
        return JSON.stringify(stage.name === "pickShip" && stage.offers.map((offer) => offer.installed));
      }),
    );
    expect(loadouts.size).toBeGreaterThan(1);
  });

  it("is plain serializable data", () => {
    const run = createRun(defaultRun, 1);
    expect(JSON.parse(JSON.stringify(run))).toEqual(run);
  });
});

describe("pickShip", () => {
  it("takes the offered ship and docks at the space port", () => {
    const run = createRun(defaultRun, 1);
    if (run.stage.name !== "pickShip") throw new Error("expected the pickShip stage");
    const offer = run.stage.offers[1];
    const after = applyAction(defaultRun, run, { type: "pickShip", designId: "pathfinder" });
    expect(after.stage).toMatchObject({ name: "bonus", ship: offer });
  });

  it("is rejected for a design that isn't on offer", () => {
    const run = createRun(defaultRun, 1);
    expect(() => applyAction(defaultRun, run, { type: "pickShip", designId: "battleship" })).toThrow("No ship battleship");
  });

  it("is rejected once a ship has been picked", () => {
    const run = applyAction(defaultRun, createRun(defaultRun, 1), { type: "pickShip", designId: "hauler" });
    expect(() => applyAction(defaultRun, run, { type: "pickShip", designId: "bulwark" })).toThrow("already been picked");
  });
});

describe("travel", () => {
  it("moves the ship and spends fuel without changing the previous state", () => {
    const before = runWithFuel(5);
    const after = applyAction(defaultRun, before, { type: "travel", to: "battle" });
    expect(after).toMatchObject({ currentNodeId: "battle", fuel: 2 });
    expect(before).toEqual(runWithFuel(5));
  });

  it("is allowed with exactly enough fuel", () => {
    const run = runWithFuel(3);
    expect(canTravel(run, "battle")).toBe(true);
    expect(applyAction(defaultRun, run, { type: "travel", to: "battle" }).fuel).toBe(0);
  });

  it("is rejected with one fuel too few", () => {
    const run = runWithFuel(2);
    expect(canTravel(run, "battle")).toBe(false);
    expect(() => applyAction(defaultRun, run, { type: "travel", to: "battle" })).toThrow("costs 3 fuel");
  });

  it("is rejected before leaving the space port", () => {
    const run = createRun(defaultRun, 1);
    const [first] = Object.values(run.map).find((node) => node.kind === "start")?.connections ?? [];
    if (!first) throw new Error("expected a connection from the start");
    expect(canTravel(run, first.to)).toBe(false);
    expect(() => applyAction(defaultRun, run, { type: "travel", to: first.to })).toThrow("Leave the space port");
  });

  it("is rejected to a node that isn't connected", () => {
    const run = runWithFuel(5);
    expect(canTravel(run, "boss")).toBe(false);
    expect(() => applyAction(defaultRun, run, { type: "travel", to: "boss" })).toThrow("not connected");
  });
});

describe("isOutOfFuel", () => {
  it("is false while at least one connected node is affordable", () => {
    expect(isOutOfFuel(runWithFuel(2))).toBe(false);
  });

  it("is true when no connected node is affordable", () => {
    expect(isOutOfFuel(runWithFuel(1))).toBe(true);
  });

  it("is false at the boss, where there is nowhere left to travel", () => {
    expect(isOutOfFuel({ ...runWithFuel(0), currentNodeId: "boss" })).toBe(false);
  });
});
