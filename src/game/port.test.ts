import { describe, expect, it } from "vitest";
import { defaultRun } from "../content/run";
import type { Bonus, Shop } from "./port";
import { applyAction, createRun, travelCost, type RunAction, type RunState } from "./run";
import {
  buildShip,
  cargoCapacity,
  hasRoomFor,
  moduleOnShip,
  rotate,
  type Item,
  type Module,
  type Ship,
} from "./ship";

const config = defaultRun;

function moduleById(id: string): Module {
  const { modules } = config.port;
  const { reactors, weapons, cargoBays } = config.startingModules;
  const found = [...modules, ...reactors, ...weapons, ...cargoBays].find((module) => module.id === id);
  if (!found) throw new Error(`No module ${id}`);
  return found;
}

function itemById(id: string): Item {
  const found = config.port.items.find((item) => item.id === id);
  if (!found) throw new Error(`No item ${id}`);
  return found;
}

const design = { id: "test", name: "Test", description: "", maxHull: 20, grid: ["#####", "#####", "#####"] };

/** uid 1 is a Fission core, 2 a Pulse laser, 3 a Cargo pod holding 45. */
function testShip(): Ship {
  return buildShip(design, [moduleById("fission-core"), moduleById("pulse-laser"), moduleById("cargo-pod")]);
}

const shop: Shop = {
  modules: [{ goods: moduleById("side-pod"), price: 16, discounted: false, bought: false }],
  items: [{ goods: itemById("cargo-netting"), price: 20, discounted: false, bought: false }],
};

function docked(overrides: Partial<RunState> = {}, freeUpgrades = 0, ship = testShip()): RunState {
  return {
    ...createRun(config, 1),
    fuel: 40,
    ammo: 0,
    credits: 40,
    stage: { name: "port", ship, shop, freeUpgrades },
    ...overrides,
  };
}

function act(state: RunState, ...actions: RunAction[]): RunState {
  return actions.reduce((current, action) => applyAction(config, current, action), state);
}

function shipOf(state: RunState): Ship {
  if (state.stage.name === "pickShip") throw new Error("No ship yet");
  return state.stage.ship;
}

describe("arriving at the port", () => {
  const arrive = (seed: number) => act(createRun(config, seed), { type: "pickShip", designId: "hauler" });

  it("offers three different bonuses, modules and items", () => {
    const { stage } = arrive(3);
    if (stage.name !== "bonus") throw new Error("expected the bonus stage");
    expect(new Set(stage.bonuses.map(({ kind }) => kind)).size).toBe(3);
    expect(new Set(stage.shop.modules.map(({ goods }) => goods.id)).size).toBe(3);
    expect(new Set(stage.shop.items.map(({ goods }) => goods.id)).size).toBe(3);
  });

  it("gives the same port for the same seed", () => {
    expect(arrive(9)).toEqual(arrive(9));
  });

  it("discounts some offers by a quarter, rounded down", () => {
    const offers = Array.from({ length: 100 }, (_, seed) => arrive(seed)).flatMap(({ stage }) =>
      stage.name === "bonus" ? [...stage.shop.modules, ...stage.shop.items] : [],
    );
    const discounted = offers.filter((offer) => offer.discounted);
    expect(discounted.length).toBeGreaterThan(0);
    expect(discounted.length).toBeLessThan(offers.length / 4);
    for (const offer of offers) {
      expect(offer.price).toBe(offer.discounted ? Math.floor(offer.goods.price * 0.75) : offer.goods.price);
    }
  });

  it("allows nothing but the bonus until it is taken", () => {
    expect(() => act(arrive(1), { type: "reroll" })).toThrow("Take your free bonus first");
  });
});

describe("takeBonus", () => {
  const offering = (bonus: Bonus): RunState => ({
    ...docked(),
    stage: { name: "bonus", ship: testShip(), shop, bonuses: [bonus] },
  });
  const take = (bonus: Bonus) => act(offering(bonus), { type: "takeBonus", index: 0 });

  it("adds credits", () => {
    expect(take({ kind: "credits", amount: 25 }).credits).toBe(65);
  });

  it("raises maximum hull and hull together", () => {
    expect(shipOf(take({ kind: "maxHull", amount: 4 })).hull).toBe(24);
  });

  it("puts a module aside, to be installed", () => {
    const ship = shipOf(take({ kind: "module", module: moduleById("hull-bracing") }));
    expect(ship.stowed.map(({ module }) => module.id)).toEqual(["hull-bracing"]);
    expect(ship.hull).toBe(20);
  });

  it("grants one free upgrade that must be used before leaving", () => {
    const state = take({ kind: "upgrade" });
    expect(() => act(state, { type: "undock" })).toThrow("free upgrade");
    const upgraded = act(state, { type: "upgradeModule", uid: 2 }, { type: "undock" });
    expect(upgraded.credits).toBe(40);
    expect(upgraded.stage.name).toBe("travel");
  });
});

describe("buying", () => {
  it("is allowed with exactly enough credits and rejected with one too few", () => {
    expect(act(docked({ credits: 16 }), { type: "buyModule", index: 0 }).credits).toBe(0);
    expect(() => act(docked({ credits: 15 }), { type: "buyModule", index: 0 })).toThrow("Costs 16 credits");
  });

  it("sells each offer once", () => {
    const state = act(docked(), { type: "buyModule", index: 0 });
    expect(() => act(state, { type: "buyModule", index: 0 })).toThrow("Already bought");
  });

  it("applies an item as soon as it is bought, and undoes it when sold", () => {
    const bought = act(docked(), { type: "buyItem", index: 0 });
    expect(cargoCapacity(shipOf(bought))).toBe(60);
    expect(shipOf(bought).hull).toBe(17);
    const sold = act(bought, { type: "sellItem", uid: 4 });
    expect(sold.credits).toBe(30);
    expect(cargoCapacity(shipOf(sold))).toBe(45);
    expect(shipOf(sold).hull).toBe(20);
  });

  it("fills cargo exactly and rejects one unit more", () => {
    const full = act(docked(), { type: "buySupplies", resource: "ammo", amount: 5 });
    expect(full).toMatchObject({ ammo: 5, credits: 35 });
    expect(() => act(full, { type: "buySupplies", resource: "fuel", amount: 1 })).toThrow("cargo space");
  });

  it("rejects supplies the player can't pay for", () => {
    expect(() => act(docked({ credits: 4 }), { type: "buySupplies", resource: "fuel", amount: 5 })).toThrow("Costs 5");
  });

  it("re-rolls the shop for 5 credits", () => {
    const after = act(docked({ credits: 5 }), { type: "reroll" });
    expect(after.credits).toBe(0);
    if (after.stage.name !== "port") throw new Error("expected the port");
    expect(after.stage.shop.modules).toHaveLength(3);
    expect(() => act(after, { type: "reroll" })).toThrow("Costs 5");
  });
});

describe("rearranging", () => {
  it("turns shapes a quarter at a time", () => {
    expect(rotate(["###", "#.."], 1)).toEqual(["##", ".#", ".#"]);
    expect(rotate(["###", "#.."], 2)).toEqual(["..#", "###"]);
    expect(rotate(["###", "#.."], 4 as never)).toEqual(["###", "#.."]);
  });

  it("moves and turns a module on the grid", () => {
    const state = act(docked(), { type: "placeModule", uid: 2, x: 3, y: 1, rotation: 1 });
    expect(shipOf(state).installed.find(({ uid }) => uid === 2)).toMatchObject({ x: 3, y: 1, rotation: 1 });
  });

  it("rejects a place that overlaps another module or leaves the grid", () => {
    expect(() => act(docked(), { type: "placeModule", uid: 2, x: 0, y: 0, rotation: 0 })).toThrow("doesn't fit");
    expect(() => act(docked(), { type: "placeModule", uid: 2, x: 4, y: 2, rotation: 0 })).toThrow("doesn't fit");
  });

  it("rejects a second reactor", () => {
    const state = docked({}, 0, { ...testShip(), stowed: [{ uid: 4, module: moduleById("lean-burner"), upgraded: false }] });
    expect(() => act(state, { type: "placeModule", uid: 4, x: 0, y: 2, rotation: 0 })).toThrow("one reactor");
  });

  it("knows when no free space is left for a module", () => {
    expect(hasRoomFor(testShip(), moduleById("side-pod"))).toBe(true);
    const cramped = buildShip({ ...design, grid: ["##", "##"] }, [moduleById("fission-core")]);
    expect(hasRoomFor(cramped, moduleById("side-pod"))).toBe(false);
  });

  it("won't remove the cargo bay that holds the fuel", () => {
    expect(() => act(docked(), { type: "stowModule", uid: 3 })).toThrow("wouldn't fit");
    expect(() => act(docked(), { type: "sellModule", uid: 3 })).toThrow("wouldn't fit");
    expect(act(docked({ fuel: 0 }), { type: "stowModule", uid: 3 }).stage.name).toBe("port");
  });

  it("sells a module for half its price", () => {
    const state = act(docked(), { type: "sellModule", uid: 2 });
    expect(state.credits).toBe(48);
    expect(shipOf(state).installed.map(({ uid }) => uid)).toEqual([1, 3]);
  });

  it("needs a reactor and nothing left aside to leave", () => {
    const noLaser = act(docked(), { type: "stowModule", uid: 2 });
    expect(() => act(noLaser, { type: "undock" })).toThrow("Install or sell");
    expect(() => act(docked(), { type: "stowModule", uid: 1 }, { type: "undock" })).toThrow("Install a reactor");
  });

  it("won't sell a reactor unless another one is installed", () => {
    expect(() => act(docked(), { type: "sellModule", uid: 1 })).toThrow("Install another reactor");
    const removed = act(docked(), { type: "stowModule", uid: 1 });
    expect(() => act(removed, { type: "sellModule", uid: 1 })).toThrow("Install another reactor");
    const spare = { uid: 4, module: moduleById("lean-burner"), upgraded: false };
    const sold = act(docked({}, 0, { ...testShip(), stowed: [spare] }), { type: "sellModule", uid: 4 });
    expect(sold.credits).toBe(48);
  });
});

describe("upgrading", () => {
  it("costs 50 credits, so the starting 40 aren't enough", () => {
    expect(() => act(docked(), { type: "upgradeModule", uid: 2 })).toThrow("Costs 50 credits, you have 40");
    expect(() => act(docked({ credits: 49 }), { type: "upgradeModule", uid: 2 })).toThrow("Costs 50");
  });

  it("is affordable after selling a module, and improves it once", () => {
    const state = act(docked({ credits: 42 }), { type: "sellModule", uid: 2 }, { type: "upgradeModule", uid: 1 });
    expect(state.credits).toBe(0);
    const ship = shipOf(state);
    const reactor = ship.installed.find(({ uid }) => uid === 1);
    if (!reactor) throw new Error("no reactor");
    expect(moduleOnShip(ship, reactor)).toMatchObject({ energyPerSecond: 4, energyCap: 14 });
    expect(() => act({ ...state, credits: 50 }, { type: "upgradeModule", uid: 1 })).toThrow("already upgraded");
  });
});

describe("travel after the port", () => {
  const leaveWith = (...ids: string[]) => {
    const ship = testShip();
    const items = ids.map((id, index) => ({ uid: 10 + index, item: itemById(id) }));
    return act(docked({}, 0, { ...ship, items }), { type: "undock" });
  };

  it("costs less with a cruise drive, but never less than 1", () => {
    const ship = testShip();
    const drive = { uid: 4, module: moduleById("cruise-drive"), upgraded: false, x: 0, y: 2, rotation: 0 as const };
    const state = act(docked({}, 0, { ...ship, installed: [...ship.installed, drive] }), { type: "undock" });
    expect(travelCost(state, 3)).toBe(2);
    expect(travelCost(state, 1)).toBe(1);
  });

  it("gathers fuel with a ram scoop, only if there is room", () => {
    const state = leaveWith("ram-scoop");
    const [connection] = state.map[state.currentNodeId]?.connections ?? [];
    if (!connection) throw new Error("expected a connection");
    const after = act(state, { type: "travel", to: connection.to });
    expect(after.fuel).toBe(40 - connection.fuelCost + 1);
  });
});
