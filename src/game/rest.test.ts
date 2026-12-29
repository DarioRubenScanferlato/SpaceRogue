import { describe, expect, it } from "vitest";
import { betaRun, defaultRun } from "../content/run";
import { scrap } from "../content/tradeGoods";
import type { Find } from "./rest";
import { applyAction, createRun, type RunAction, type RunConfig, type RunState } from "./run";
import { buildShip, type Module, type Ship } from "./ship";

const { reactors, weapons, cargoBays } = defaultRun.startingModules;
const design = { id: "test", name: "Test", description: "", maxHull: 20, grid: ["#####", "#####", "#####"] };

/** uid 1 is a reactor, 2 a weapon, 3 a Cargo pod holding 45. */
function testShip(hull = 20): Ship {
  const modules: Module[] = [reactors[0], weapons[0], cargoBays[0]];
  return { ...buildShip(design, modules), hull };
}

function resting(ship = testShip(), overrides: Partial<RunState> = {}): RunState {
  return { ...createRun(defaultRun, 1), stage: { name: "rest", ship }, ...overrides };
}

const only = (find: Find): RunConfig => ({ ...defaultRun, rest: { ...defaultRun.rest, finds: [find] } });
const act = (state: RunState, action: RunAction, config = defaultRun) => applyAction(config, state, action);
const restOf = (state: RunState) => {
  if (state.stage.name !== "rest") throw new Error("expected a rest stop");
  return state.stage;
};

describe("resting", () => {
  it("repairs 30% of maximum hull, rounded down", () => {
    expect(restOf(act(resting(testShip(5)), { type: "rest" })).ship.hull).toBe(11);
  });

  it("never goes past maximum hull", () => {
    const after = restOf(act(resting(testShip(19)), { type: "rest" }));
    expect(after.ship.hull).toBe(20);
    expect(after.rested).toEqual({ kind: "rest", repaired: 1 });
  });

  it("is rejected when the hull is whole", () => {
    expect(() => act(resting(), { type: "rest" })).toThrow("needs no repair");
  });

  it("can't be followed by exploring, or the other way round", () => {
    const rested = act(resting(testShip(5)), { type: "rest" });
    expect(() => act(rested, { type: "explore" })).toThrow("already rested");
    const explored = act(resting(testShip(5)), { type: "explore" });
    expect(() => act(explored, { type: "rest" })).toThrow("already explored");
  });
});

describe("exploring", () => {
  it("finds something, the same for the same seed", () => {
    const after = act(resting(), { type: "explore" });
    expect(after).toEqual(act(resting(), { type: "explore" }));
    const rested = restOf(after).rested;
    expect(rested?.kind === "explore" && rested.amount + rested.leftBehind).toBeGreaterThan(0);
  });

  it("takes only the fuel that fits", () => {
    const after = act(resting(testShip(), { fuel: 43 }), { type: "explore" }, only({ weight: 1, kind: "fuel", min: 5, max: 5 }));
    expect(after.fuel).toBe(45);
    expect(restOf(after).rested).toEqual({ kind: "explore", found: "fuel", amount: 2, leftBehind: 3 });
  });

  it("puts trade goods in the cargo, and none when it is full", () => {
    const config = only({ weight: 1, kind: "goods", good: scrap, min: 4, max: 4 });
    expect(act(resting(), { type: "explore" }, config).goods).toEqual([{ good: scrap, units: 4 }]);
    expect(act(resting(testShip(), { fuel: 45 }), { type: "explore" }, config).goods).toEqual([]);
  });
});

describe("leaving a rest stop", () => {
  it("keeps a new arrangement", () => {
    const moved = act(resting(), { type: "placeModule", uid: 2, x: 3, y: 2, rotation: 0 });
    const after = act(moved, { type: "undock" });
    expect(after.stage.name === "travel" && after.stage.ship.installed.find(({ uid }) => uid === 2)).toMatchObject({ x: 3, y: 2 });
  });

  it("takes a removed module along in the cargo, or leaves it behind", () => {
    const removed = act(resting(testShip(), { fuel: 30 }), { type: "stowModule", uid: 2 });
    const kept = act(removed, { type: "undock" });
    expect(kept.stage.name === "travel" && kept.stage.ship.stowed.map(({ uid }) => uid)).toEqual([2]);
    const left = act(act(removed, { type: "abandonModule", uid: 2 }), { type: "undock" });
    expect(left.stage.name === "travel" && left.stage.ship.stowed).toEqual([]);
  });

  it("sells nothing", () => {
    expect(() => act(resting(), { type: "sellModule", uid: 2 })).toThrow("no shop here");
  });
});

describe("arriving on the map", () => {
  const travelTo = (kind: "shop" | "rest") => {
    const base = createRun(defaultRun, 1);
    const state: RunState = {
      ...base,
      currentNodeId: "a",
      stage: { name: "travel", ship: testShip() },
      map: {
        a: { id: "a", kind: "start", layer: 0, connections: [{ to: "b", fuelCost: 2 }] },
        b: { id: "b", kind, layer: 1, connections: [] },
      },
    };
    return act(state, { type: "travel", to: "b" });
  };

  it("opens a shop with no free bonus", () => {
    const after = travelTo("shop");
    if (after.stage.name !== "port") throw new Error("expected a shop");
    expect(after.stage.freeUpgrades).toBe(0);
    expect(after.stage.shop.modules).toHaveLength(3);
    expect(after.stage.shop.goods.map(({ good }) => good.id)).toEqual(["ore", "scrap", "data-core"]);
    for (const { good, supply, price, pays } of after.stage.shop.goods) {
      expect({ charges: price, pays }).toEqual(good.prices[supply]);
    }
  });

  it("stops at a rest stop", () => {
    expect(travelTo("rest").stage).toMatchObject({ name: "rest" });
  });
});

describe("beta rest balance", () => {
  it.each([[0.3, 6], [0.4, 8]])("caps a %s repair at missing hull", (repairShare, limit) => {
    const config = { ...betaRun, rest: { ...betaRun.rest, repairShare } };
    for (const missing of [1, limit - 1, limit, limit + 1, 19]) {
      const after = restOf(act(resting(testShip(20 - missing)), { type: "rest" }, config));
      expect(after.rested).toEqual({ kind: "rest", repaired: Math.min(missing, limit) });
      expect(after.ship.hull).toBe(Math.min(20, 20 - missing + limit));
    }
  });

  it("keeps all credits at full cargo and leaves only excess ammo behind", () => {
    const full = resting(testShip(), { fuel: 45 });
    const paid = act(full, { type: "explore" }, only({ weight: 1, kind: "credits", min: 12, max: 12 }));
    expect(paid.credits).toBe(full.credits + 12);
    const ammo = only({ weight: 1, kind: "ammo", min: 3, max: 3 });
    for (const room of [0, 2, 3]) {
      const after = act(resting(testShip(), { fuel: 45 - room }), { type: "explore" }, ammo);
      expect(after.ammo).toBe(room);
      expect(restOf(after).rested).toEqual({ kind: "explore", found: "ammo", amount: room, leftBehind: 3 - room });
    }
  });
});
