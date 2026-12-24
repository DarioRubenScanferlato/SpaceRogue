import { describe, expect, it } from "vitest";
import { defaultRun } from "../content/run";
import { applyAction, canTravel, createRun, isOutOfFuel, type RunState } from "./run";

/** Start connects to a shop for 2 fuel and a battle for 3. Both lead to the boss for 1. */
function runWithFuel(fuel: number): RunState {
  return {
    rngState: 0,
    currentNodeId: "start",
    fuel,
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
  it("starts at the start node with the configured fuel", () => {
    const run = createRun(defaultRun, 1);
    expect(run.map[run.currentNodeId]?.kind).toBe("start");
    expect(run.fuel).toBe(defaultRun.startingFuel);
  });

  it("is plain serializable data", () => {
    const run = createRun(defaultRun, 1);
    expect(JSON.parse(JSON.stringify(run))).toEqual(run);
  });
});

describe("travel", () => {
  it("moves the ship and spends fuel without changing the previous state", () => {
    const before = runWithFuel(5);
    const after = applyAction(before, { type: "travel", to: "battle" });
    expect(after).toMatchObject({ currentNodeId: "battle", fuel: 2 });
    expect(before).toEqual(runWithFuel(5));
  });

  it("is allowed with exactly enough fuel", () => {
    const run = runWithFuel(3);
    expect(canTravel(run, "battle")).toBe(true);
    expect(applyAction(run, { type: "travel", to: "battle" }).fuel).toBe(0);
  });

  it("is rejected with one fuel too few", () => {
    const run = runWithFuel(2);
    expect(canTravel(run, "battle")).toBe(false);
    expect(() => applyAction(run, { type: "travel", to: "battle" })).toThrow("costs 3 fuel");
  });

  it("is rejected to a node that isn't connected", () => {
    const run = runWithFuel(5);
    expect(canTravel(run, "boss")).toBe(false);
    expect(() => applyAction(run, { type: "travel", to: "boss" })).toThrow("not connected");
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
