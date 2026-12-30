import { betaRun } from "../content/run";
import { describe, expect, it } from "vitest";
import { defaultRun } from "../content/run";
import { dataCore, ore, scrap } from "../content/tradeGoods";
import { upgradeShip, marketOffer, type Bonus, type Shop } from "./port";
import { applyAction, createRun, travelCost, type RunAction, type RunState } from "./run";
import {
  baseModule,
  buildShip,
  cargoCapacity,
  cargoUsed,
  maxHull,
  cellsOf,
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
  goods: [
    marketOffer(ore, "normal"),
    marketOffer(dataCore, "normal"),
  ],
};

function docked(overrides: Partial<RunState> = {}, freeUpgrades = 0, ship = testShip()): RunState {
  return {
    ...createRun(config, 1),
    fuel: 40,
    ammo: 0,
    credits: 40,
    stage: { name: "port", ship, shop, freeUpgrades, freeCells: 0, bought: {} },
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

describe("starting cargo", () => {
  it.each(config.startingModules.cargoBays)("fits ammo and goods in $name and checks each extra unit", bay => {
    const ship = buildShip(design, [moduleById("fission-core"), moduleById("pulse-laser"), bay]);
    const start = docked({ fuel: config.startingFuel, goods: [{ good: dataCore, units: 1 }] }, 0, ship);
    const ammo = { type: "buySupplies", resource: "ammo", amount: 1 } as const;
    const stocked = act(start, { ...ammo, amount: 5 });
    const room = bay.capacity - cargoUsed(ship, stocked);
    const full = act(stocked, ...Array(room).fill(ammo));
    expect(cargoUsed(ship, full)).toBe(bay.capacity);
    expect(() => act(full, ammo)).toThrow("cargo space");
    expect(() => act(full, { ...ammo, resource: "fuel" })).toThrow("cargo space");
    expect(act(full, { type: "dump", what: "fuel", units: 1 }, ammo).ammo).toBe(full.ammo + 1);
  });
});

function pickFirst(seed: number) {
  const run = createRun(config, seed);
  if (run.stage.name !== "pickShip") throw new Error();
  return act(run, { type: "pickShip", designId: run.stage.offers[0]!.design.id });
}

describe("arriving at the port", () => {

  it("offers three different bonuses, modules and items", () => {
    const { stage } = pickFirst(3);
    if (stage.name !== "bonus") throw new Error("expected the bonus stage");
    expect(new Set(stage.bonuses.map(({ kind }) => kind)).size).toBe(3);
    expect(new Set(stage.shop.modules.map(({ goods }) => goods.id)).size).toBe(3);
    expect(new Set(stage.shop.items.map(({ goods }) => goods.id)).size).toBe(3);
  });

  it("gives the same port for the same seed", () => {
    expect(pickFirst(9)).toEqual(pickFirst(9));
  });

  it("discounts some offers by a quarter, rounded down", () => {
    const offers = Array.from({ length: 100 }, (_, seed) => pickFirst(seed)).flatMap(({ stage }) =>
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
    expect(() => act(pickFirst(1), { type: "reroll" })).toThrow("Take your free bonus first");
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

describe("where a purchase goes", () => {
  const buy = { type: "buyModule", index: 0 } as const;
  const pod = moduleById("cargo-pod");
  const unit = moduleById("side-pod");
  function offer(grid: string[], modules: Module[], goods: Module, fuel = 0) {
    const ship = buildShip({ ...design, grid }, modules);
    const state = docked({ fuel }, 0, ship);
    if (state.stage.name !== "port") throw Error();
    state.stage.shop = { ...shop, modules: [{ goods, price: 16, bought: false, discounted: false }] };
    return state;
  }

  /** A pod the ship has no copy of, so buying it adds a module. */
  const spare = { ...pod, id: "spare-pod" };

  it("uses a rotated opening even with full cargo and keeps existing positions", () => {
    const state = offer(["####", "##.."], [pod, pod], spare, 90);
    const after = shipOf(act(state, buy));
    expect(after.installed.slice(0, 2)).toEqual(shipOf(state).installed);
    expect(after.installed[2]).toMatchObject({ uid: 3, x: 2, y: 0, rotation: 1 });
    expect(after.stowed).toHaveLength(0);
    expect(act(state, buy)).toEqual(act(state, buy));
  });

  it("stows a disassembled module at exact capacity but rejects one unit over", () => {
    const stowed = act(offer(["#", "#"], [pod], spare, 39), buy);
    expect(cargoUsed(shipOf(stowed), stowed)).toBe(45);
    expect(shipOf(stowed).stowed[0]?.module).toEqual(spare);
    const full = offer(["#", "#"], [pod], spare, 40);
    const before = structuredClone(full);
    expect(() => act(full, buy)).toThrow("No space on the grid or in cargo");
    expect(full).toEqual(before);
  });

  it("rechecks a fragmented grid after moving a module", () => {
    const state = offer(["###"], [unit], pod);
    const split = act(state, { type: "placeModule", uid: 1, x: 1, y: 0, rotation: 0 });
    const full = { ...split, fuel: cargoCapacity(shipOf(split)) };
    expect(() => act(full, buy)).toThrow("doesn't fit the current arrangement");
    expect(shipOf(act(split, buy)).stowed).toHaveLength(1);
    const moved = act(full, { type: "placeModule", uid: 1, x: 0, y: 0, rotation: 0 }, buy);
    expect(shipOf(moved).installed[1]).toMatchObject({ x: 1, rotation: 1 });
  });

  it("does not mistake enough disconnected cells for a legal arrangement", () => {
    expect(() => act(offer(["#.#.#"], [unit], pod, 25), buy)).toThrow("No space");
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

  it("sells items in shops and only allows unpaid discards away from shops", () => {
    const bought = act(docked(), { type: "buyItem", index: 0 });
    expect(cargoCapacity(shipOf(bought))).toBe(60);
    expect(shipOf(bought).hull).toBe(17);
    expect(() => act(bought, { type: "dumpItem", uid: 4 })).toThrow("Sell");
    const sale = { type: "sellItem", uid: 4 } as const;
    const sold = act(bought, sale);
    expect(sold.credits).toBe(bought.credits + Math.floor(itemById("cargo-netting").price / 2));
    expect(shipOf(sold).hull).toBe(20);
    expect(() => act(sold, sale)).toThrow("don't own");
    const rest: RunState = { ...bought, stage: { name: "rest", ship: shipOf(bought) } };
    expect(() => act(rest, sale)).toThrow("no shop");
    const dropped = act(rest, { type: "dumpItem", uid: 4 });
    expect(dropped.credits).toBe(bought.credits);
    expect(cargoCapacity(shipOf(dropped))).toBe(45);
    expect(shipOf(dropped).hull).toBe(20);
    expect(() => act(dropped, { type: "dumpItem", uid: 4 })).toThrow("don't own");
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

  it("installs a second reactor", () => {
    const spare = { uid: 4, module: moduleById("lean-burner"), upgrades: 0 };
    const state = docked({}, 0, { ...testShip(), stowed: [spare] });
    const after = act(state, { type: "placeModule", uid: 4, x: 0, y: 2, rotation: 0 }, { type: "undock" });
    expect(shipOf(after).installed.filter(({ module }) => module.type === "reactor")).toHaveLength(2);
  });

  it("knows when no free space is left for a module", () => {
    expect(hasRoomFor(testShip(), moduleById("side-pod"))).toBe(true);
    const cramped = buildShip({ ...design, grid: ["##", "##"] }, [moduleById("fission-core")]);
    expect(hasRoomFor(cramped, moduleById("side-pod"))).toBe(false);
  });

  it("lets the fuel's cargo bay come off, but not the ship leave like that", () => {
    const removed = act(docked(), { type: "stowModule", uid: 3 });
    expect(cargoCapacity(shipOf(removed))).toBe(0);
    const sold = act(removed, { type: "sellModule", uid: 3 });
    expect(() => act(sold, { type: "undock" })).toThrow("Your cargo is 40 of 0");
  });

  it("leaves with cargo exactly full, not one unit over", () => {
    expect(act(docked({ fuel: 45 }), { type: "undock" }).stage.name).toBe("travel");
    expect(() => act(docked({ fuel: 46 }), { type: "undock" })).toThrow("46 of 45");
    expect(act(docked({ fuel: 46 }), { type: "dump", what: "fuel", units: 1 }, { type: "undock" }).fuel).toBe(45);
  });

  it("throws away no more cargo than is aboard", () => {
    expect(() => act(docked({ fuel: 2 }), { type: "dump", what: "fuel", units: 3 })).toThrow("only have 2 fuel");
    expect(() => act(docked(), { type: "dump", what: "ore", units: 1 })).toThrow("aren't carrying");
  });

  it("won't discard an item whose loss would leave no hull", () => {
    const braced = { ...testShip(), hull: 3, items: [{ uid: 9, item: itemById("reinforced-ribs") }] };
    expect(() => act(docked({}, 0, braced), { type: "sellItem", uid: 9 })).toThrow("hull would not survive");
  });

  it("sells a module for half its price", () => {
    const state = act(docked(), { type: "sellModule", uid: 2 });
    expect(state.credits).toBe(45);
    expect(shipOf(state).installed.map(({ uid }) => uid)).toEqual([1, 3]);
  });

  it("needs a reactor installed to leave", () => {
    expect(() => act(docked(), { type: "stowModule", uid: 1 }, { type: "undock" })).toThrow("Install a reactor");
  });

  it("carries a removed module at 3 cargo a cell, with exactly room and not one unit over", () => {
    // The Pulse laser is 2 cells, so it takes 6 of the pod's 45.
    const removed = (fuel: number) => act(docked({ fuel }), { type: "stowModule", uid: 2 });
    expect(cargoUsed(shipOf(removed(39)), removed(39))).toBe(45);
    expect(act(removed(39), { type: "undock" }).stage.name).toBe("travel");
    expect(() => act(removed(40), { type: "undock" })).toThrow("46 of 45");
    expect(() => act(removed(39), { type: "buySupplies", resource: "fuel", amount: 1 })).toThrow("Not enough cargo");
    const back = act(removed(40), { type: "placeModule", uid: 2, x: 3, y: 2, rotation: 0 });
    expect(cargoUsed(shipOf(back), back)).toBe(40);
  });

  it("abandons a removed module for nothing, which frees its cargo", () => {
    const removed = act(docked({ fuel: 40 }), { type: "stowModule", uid: 2 });
    const left = act(removed, { type: "abandonModule", uid: 2 });
    expect(left.credits).toBe(40);
    expect(shipOf(left).stowed).toEqual([]);
    expect(act(left, { type: "undock" }).stage.name).toBe("travel");
    expect(() => act(docked(), { type: "abandonModule", uid: 2 })).toThrow("Remove a module");
    expect(() => act(docked(), { type: "stowModule", uid: 1 }, { type: "abandonModule", uid: 1 })).toThrow("another reactor");
  });

  it("won't sell the only reactor, but sells one of two, installed or not", () => {
    expect(() => act(docked(), { type: "sellModule", uid: 1 })).toThrow("Get another reactor");
    const spare = { uid: 4, module: moduleById("lean-burner"), upgrades: 0 };
    const state = docked({}, 0, { ...testShip(), stowed: [spare] });
    expect(act(state, { type: "sellModule", uid: 1 }).credits).toBe(45);
    expect(act(state, { type: "sellModule", uid: 4 }).credits).toBe(45);
  });
});

describe("upgrading", () => {
  it("costs 50 credits, so the starting 40 aren't enough", () => {
    expect(() => act(docked(), { type: "upgradeModule", uid: 2 })).toThrow("Costs 50 credits, you have 40");
    expect(() => act(docked({ credits: 49 }), { type: "upgradeModule", uid: 2 })).toThrow("Costs 50");
  });

  it("is affordable after selling a module", () => {
    const state = act(docked({ credits: 45 }), { type: "sellModule", uid: 2 }, { type: "upgradeModule", uid: 1 });
    expect(state.credits).toBe(0);
  });

  it("improves a module twice, and no more", () => {
    const reactorOf = (state: RunState) => {
      const ship = shipOf(state);
      const reactor = ship.installed.find(({ uid }) => uid === 1);
      if (!reactor) throw new Error("no reactor");
      return moduleOnShip(ship, reactor);
    };
    const once = act(docked({ credits: 150 }), { type: "upgradeModule", uid: 1 });
    expect(reactorOf(once)).toMatchObject({ energyPerSecond: 3.5, energyCap: 14 });
    const twice = act(once, { type: "upgradeModule", uid: 1 });
    expect(reactorOf(twice)).toMatchObject({ energyPerSecond: 4, energyCap: 16 });
    expect(() => act(twice, { type: "upgradeModule", uid: 1 })).toThrow("all 2 upgrades");
    expect(twice.credits).toBe(50);
  });
});

describe("trade goods", () => {
  it("profits on a shipment from a plentiful shop to a short one", () => {
    const start = docked({ fuel: 0 });
    if (start.stage.name !== "port") throw Error();
    start.stage.shop = { ...shop, goods: [marketOffer(ore, "plentiful")] };
    const loaded = act(start, { type: "buyGood", id: "ore", units: 5 });
    const destination = docked({ fuel: 0, credits: loaded.credits, goods: loaded.goods });
    if (destination.stage.name !== "port") throw Error();
    destination.stage.shop = { ...shop, goods: [marketOffer(ore, "short")] };
    const sold = act(destination, { type: "sellGood", id: "ore", units: 5 });
    expect(sold.credits - start.credits).toBe(5 * (ore.prices.short.pays - ore.prices.plentiful.charges));
    expect(sold.credits).toBeGreaterThan(start.credits);
  });

  it("prices each unit at the same margin across either direction of a tier change", () => {
    const start = docked({ fuel: 0, credits: 150 });
    const buy = (units: number) => ({ type: "buyGood", id: "ore", units } as const);
    const sell = (units: number) => ({ type: "sellGood", id: "ore", units } as const);
    const bulk = act(start, buy(12));
    expect(bulk).toEqual(act(start, ...Array(12).fill(buy(1))));
    expect(bulk.credits).toBe(150 - 5 * 4 - 7 * 7);
    expect(act(bulk, sell(12))).toEqual(act(bulk, ...Array(12).fill(sell(1))));
    expect(act(bulk, sell(12)).credits).toBe(138);
    const boundary = act(start, buy(4));
    expect(act(boundary, buy(1), sell(1)).credits).toBe(boundary.credits - 1);
    const carried = docked({ fuel: 0, goods: [{ good: ore, units: 12 }] });
    const sold = act(carried, sell(12));
    expect(sold.credits).toBe(40 + 5 * 3 + 7);
    expect(act(sold, buy(12)).credits).toBe(28);
  });

  it("keeps local scarcity through a reroll and resets it at a different shop", () => {
    const start = docked({ fuel: 0, credits: 100 });
    const buy = { type: "buyGood", id: "ore", units: 5 } as const;
    const bought = act(start, buy, { type: "reroll" });
    if (bought.stage.name !== "port") throw Error();
    expect(bought.stage.shop.goods[0]).toMatchObject({ supply: "short", price: 7 });
    const next = docked({ fuel: 0, goods: bought.goods });
    if (next.stage.name !== "port") throw Error();
    expect(next.stage.shop.goods[0]!.supply).toBe("normal");
  });

  it("charges one price and pays a lower one, so trading in one shop loses money", () => {
    const bought = act(docked({ fuel: 0 }), { type: "buyGood", id: "ore", units: 5 });
    expect(bought).toMatchObject({ credits: 20, goods: [{ good: ore, units: 5 }] });
    const sold = act(bought, { type: "sellGood", id: "ore", units: 5 });
    expect(sold).toMatchObject({ credits: 35, goods: [] });
    expect(() => act(sold, { type: "sellGood", id: "ore", units: 1 })).toThrow("only have 0 Ore");
  });

  it.each(config.port.tradeGoods)("pays less for $name than any shop charges there, and more where it is short than a plentiful shop charges", (good) => {
    for (const { charges, pays } of Object.values(good.prices)) expect(pays).toBeLessThan(charges);
    expect(good.prices.short.pays).toBeGreaterThan(good.prices.plentiful.charges);
  });

  it("prices each good in a shop by how short the shop is of it", () => {
    const offers = Array.from({ length: 40 }, (_, seed) => pickFirst(seed))
      .flatMap(({ stage }) => (stage.name === "bonus" ? stage.shop.goods : []));
    for (const { good, supply, price, pays } of offers) {
      expect({ charges: price, pays }).toEqual(good.prices[supply]);
    }
    expect(new Set(offers.map(({ supply }) => supply))).toEqual(new Set(["plentiful", "normal", "short"]));
  });

  it("fills the cargo exactly and rejects one unit more", () => {
    const full = act(docked(), { type: "buyGood", id: "ore", units: 5 });
    expect(() => act(full, { type: "buyGood", id: "ore", units: 1 })).toThrow("cargo space");
    expect(() => act(full, { type: "buySupplies", resource: "fuel", amount: 1 })).toThrow("cargo space");
  });

  it("is rejected with one credit too few", () => {
    expect(() => act(docked({ fuel: 0, credits: 19 }), { type: "buyGood", id: "ore", units: 5 })).toThrow("Costs 20");
  });

  it("has only one of a single piece, which takes more room", () => {
    expect(() => act(docked({ fuel: 41 }), { type: "buyGood", id: "data-core", units: 1 })).toThrow("cargo space");
    const bought = act(docked({ fuel: 0 }), { type: "buyGood", id: "data-core", units: 1 });
    expect(cargoUsed(shipOf(bought), bought)).toBe(5);
    expect(() => act(bought, { type: "buyGood", id: "data-core", units: 1 })).toThrow("has 0 to sell");
    expect(act(bought, { type: "sellGood", id: "data-core", units: 1 }).credits).toBe(35);
  });

  it("keeps a shop's prices and stock through a re-roll", () => {
    const bought = act(docked({ fuel: 0 }), { type: "buyGood", id: "data-core", units: 1 });
    const { stage } = act(bought, { type: "reroll" });
    if (stage.name !== "port") throw new Error("Not at a port");
    expect(stage.shop.goods).toEqual([
      marketOffer(ore, "normal"),
      marketOffer(dataCore, "normal", 1),
    ]);
  });
});

describe("travel after the port", () => {
  it("costs less with a jump discount, but never less than 1", () => {
    const ship = testShip();
    // Nothing on sale gives a discount since the owner rejected both drives, so this is a made-up one.
    const module: Module = { type: "thrusters", id: "drive", name: "Drive", price: 1, shape: ["#"], effects: [{ kind: "jumpCost", amount: -1 }] };
    const drive = { uid: 4, module, upgrades: 0, x: 0, y: 2, rotation: 0 as const };
    const state = act(docked({}, 0, { ...ship, installed: [...ship.installed, drive] }), { type: "undock" });
    expect(travelCost(state, 3)).toBe(2);
    expect(travelCost(state, 1)).toBe(1);
  });

  it("deducts the travel cost when the ship jumps", () => {
    const state = act(docked(), { type: "undock" });
    const [connection] = state.map[state.currentNodeId]?.connections ?? [];
    if (!connection) throw new Error("expected a connection");
    const after = act(state, { type: "travel", to: connection.to });
    expect(after.fuel).toBe(40 - connection.fuelCost);
  });
});

/** The port with these bonuses on offer and nothing else changed. */
function offering(bonus: Bonus, overrides: Partial<RunState> = {}, ship = testShip()): RunState {
  return { ...docked(overrides, 0, ship), stage: { name: "bonus", ship, shop, bonuses: [bonus] } };
}
const take = (state: RunState) => act(state, { type: "takeBonus", index: 0 });

describe("the newer bonuses", () => {
  it("can all come up", () => {
    const seen = new Set<string>();
    for (let seed = 1; seed <= 60; seed++) {
      const { stage } = pickFirst(seed);
      if (stage.name === "bonus") stage.bonuses.forEach(({ kind }) => seen.add(kind));
    }
    expect(seen.size).toBe(10);
  });

  it("add two cells next to the grid, which have to be placed before leaving", () => {
    const state = take(offering({ kind: "gridExtension", cells: 2 }));
    expect(() => act(state, { type: "undock" })).toThrow("Add your new cells");
    expect(() => act(state, { type: "extendGrid", x: 7, y: 0 })).toThrow("touch the ship");
    expect(() => act(state, { type: "extendGrid", x: 0, y: 0 })).toThrow("touch the ship");
    const after = act(state, { type: "extendGrid", x: 5, y: 0 }, { type: "extendGrid", x: 0, y: 3 });
    expect(shipOf(after).design.grid).toEqual(["######", "#####.", "#####.", "#....."]);
    expect(() => act(after, { type: "extendGrid", x: 0, y: 4 })).toThrow("no cells");
    expect(act(after, { type: "undock" }).stage.name).toBe("travel");
  });

  it("move the modules over when the grid grows left or up", () => {
    const before = shipOf(docked()).installed.map(({ x, y }) => [x, y]);
    const after = shipOf(act(take(offering({ kind: "gridExtension", cells: 2 })), { type: "extendGrid", x: -1, y: 0 }, { type: "extendGrid", x: 1, y: -1 }));
    expect(after.installed.map(({ x, y }) => [x, y])).toEqual(before.map(([x, y]) => [x! + 1, y! + 1]));
    expect(cellsOf(after.design.grid)).toHaveLength(17);
    expect(after.design.grid).toHaveLength(4);
  });

  it("give 10 ore, even past the cargo space, which then has to be put right", () => {
    const state = take(offering({ kind: "goods", good: ore, units: 10 }, { fuel: 40 }));
    expect(state.goods).toEqual([{ good: ore, units: 10 }]);
    expect(() => act(state, { type: "undock" })).toThrow("50 of 45");
  });

  it("give fuel up to the room there is", () => {
    expect(take(offering({ kind: "fuel", amount: 10 }, { fuel: 30 })).fuel).toBe(40);
    expect(take(offering({ kind: "fuel", amount: 10 }, { fuel: 40 })).fuel).toBe(45);
    expect(take(offering({ kind: "fuel", amount: 10 }, { fuel: 45 })).fuel).toBe(45);
  });

  it("build a blueprint's module from Scrap, 4 a cell, once", () => {
    // A Pulse laser is 2 cells, so it takes 8.
    const module = moduleById("pulse-laser");
    const scrapOf = (units: number) => take(offering({ kind: "blueprint", module }, { fuel: 10, goods: [{ good: scrap, units }] }));
    const uid = shipOf(scrapOf(8)).blueprints[0]!.uid;
    expect(() => act(scrapOf(7), { type: "build", uid })).toThrow("takes 8 Scrap, and you have 7");
    const built = act(scrapOf(8), { type: "build", uid });
    expect(built.goods).toEqual([]);
    // The ship has a Pulse laser, so the build upgrades it.
    expect(shipOf(built).stowed).toEqual([]);
    expect(shipOf(built).installed.find(({ uid }) => uid === 2)).toMatchObject({ upgrades: 1 });
    expect(shipOf(built).blueprints).toEqual([]);
    expect(() => act(built, { type: "build", uid })).toThrow("don't have that blueprint");
  });

  it("remember a bounty", () => {
    const state = take(offering({ kind: "bounty", enemyId: "cinder-moth", name: "Cinder moth", credits: 50 }));
    expect(state.bounty).toEqual({ enemyId: "cinder-moth", name: "Cinder moth", credits: 50 });
    expect(state.credits).toBe(40);
  });
});

describe("plugging a module into a reactor", () => {
  const spare = { uid: 4, module: moduleById("lean-burner"), upgrades: 0 };
  const twin = () =>
    act(docked({}, 0, { ...testShip(), stowed: [spare] }), { type: "placeModule", uid: 4, x: 0, y: 2, rotation: 0 });
  const laser = (state: RunState) => shipOf(state).installed.find(({ uid }) => uid === 2)!;

  it("keeps the choice when the module is moved", () => {
    const state = act(twin(), { type: "assignReactor", uid: 2, reactorUid: 4 });
    expect(laser(state).reactorUid).toBe(4);
    expect(laser(act(state, { type: "placeModule", uid: 2, x: 3, y: 2, rotation: 0 })).reactorUid).toBe(4);
  });

  it("needs a module that takes energy and a reactor on the grid", () => {
    expect(() => act(twin(), { type: "assignReactor", uid: 3, reactorUid: 4 })).toThrow("takes no energy");
    expect(() => act(twin(), { type: "assignReactor", uid: 2, reactorUid: 3 })).toThrow("installed reactor");
    expect(() => act(docked(), { type: "assignReactor", uid: 2, reactorUid: 9 })).toThrow("installed reactor");
  });
});

describe("restricted cargo bays", () => {
  const holding = (bay: string) =>
    buildShip(design, ["fission-core", "cargo-pod", bay].map(moduleById));
  /** A Cargo pod of 45 and 40 more for fuel only. */
  const bladdered = (fuel: number, ammo: number) => docked({ fuel, ammo, credits: 200 }, 0, holding("fuel-bladder"));
  /** A Cargo pod of 45 and 30 more for ammo only. */
  const magazined = (fuel: number, ammo: number) => docked({ fuel, ammo, credits: 200 }, 0, holding("ammo-magazine"));
  const buy = (resource: "fuel" | "ammo", amount: number) => ({ type: "buySupplies", resource, amount }) as const;

  it("holds fuel in a fuel bladder, up to exactly full", () => {
    expect(cargoCapacity(shipOf(bladdered(0, 0)))).toBe(85);
    expect(act(bladdered(80, 0), buy("fuel", 5)).fuel).toBe(85);
    expect(() => act(bladdered(80, 0), buy("fuel", 6))).toThrow("cargo space");
  });

  it("keeps everything but fuel out of a fuel bladder", () => {
    // 40 fuel sits in the bladder, so all 45 of the pod is open to ammo.
    expect(act(bladdered(40, 40), buy("ammo", 5)).ammo).toBe(45);
    expect(() => act(bladdered(40, 40), buy("ammo", 6))).toThrow("cargo space");
    // An empty bladder is no help to ammo.
    expect(() => act(bladdered(0, 45), buy("ammo", 1))).toThrow("cargo space");
  });

  it("cannot put a ship mod in spare magazine space", () => {
    const bonus = { kind: "item", item: itemById("overclocked-coils") } as const;
    const ship = holding("ammo-magazine");
    expect(() => take(offering(bonus, { fuel: 45 }, ship))).toThrow(/cargo/i);
    expect(shipOf(take(offering(bonus, { fuel: 44 }, ship))).items).toHaveLength(1);
  });

  it("holds only ammo in a magazine, up to exactly full", () => {
    expect(act(magazined(45, 25), buy("ammo", 5)).ammo).toBe(30);
    expect(() => act(magazined(45, 25), buy("ammo", 6))).toThrow("cargo space");
    expect(() => act(magazined(45, 0), buy("fuel", 1))).toThrow("cargo space");
  });

  it("won't leave with more of one kind than has a place, though the total would fit", () => {
    expect(() => act(magazined(46, 0), { type: "undock" })).toThrow("46 of 45");
    expect(act(magazined(45, 30), { type: "undock" }).stage.name).toBe("travel");
  });
});

describe("what a module changes outside a fight", () => {
  const carrying = (...ids: string[]) => buildShip(design, ["fission-core", "cargo-pod", ...ids].map(moduleById));

  it("adds hull from a Keel frame for each large module, at most 9", () => {
    const big = { ...design, grid: Array<string>(6).fill("########") };
    const hull = (...ids: string[]) => maxHull(buildShip(big, ids.map(moduleById)));
    // A Fission core and each Heavy screen are 4 cells.
    expect(hull("keel-frame", "cargo-pod")).toBe(20);
    expect(hull("keel-frame", "fission-core")).toBe(23);
    expect(hull("keel-frame", "fission-core", "heavy-screen")).toBe(26);
    expect(hull("keel-frame", "fission-core", "heavy-screen", "heavy-screen", "heavy-screen")).toBe(29);
  });

  it("won't charge for an upgrade that changes nothing", () => {
    const state = docked({ credits: 50 }, 0, carrying("sensor-mast"));
    expect(() => act(state, { type: "upgradeModule", uid: 3 })).toThrow("nothing to upgrade");
  });

  it("sells trade goods for 1 more a unit with a Trade hold", () => {
    const state = docked({ fuel: 0, goods: [{ good: ore, units: 4 }] }, 0, carrying("trade-hold"));
    expect(act(state, { type: "sellGood", id: "ore", units: 4 }).credits).toBe(40 + 4 * 4);
  });

  it("pays a Trade hold nothing extra for goods bought in the same shop, even after a re-roll", () => {
    const start = docked({ fuel: 0 }, 0, carrying("trade-hold"));
    const bought = act(start, { type: "buyGood", id: "ore", units: 5 });
    expect(act(bought, { type: "sellGood", id: "ore", units: 5 }).credits).toBe(35);
    const rerolled = act(bought, { type: "reroll" });
    const { stage } = rerolled;
    if (stage.name !== "port") throw new Error("Not at a port");
    const { pays } = stage.shop.goods.find((offer) => offer.good.id === "ore")!;
    expect(act(rerolled, { type: "sellGood", id: "ore", units: 5 }).credits).toBe(rerolled.credits + 5 * pays);
  });

  it("pays it on the goods carried in, and only once", () => {
    const start = docked({ fuel: 0, goods: [{ good: ore, units: 2 }] }, 0, carrying("trade-hold"));
    const bought = act(start, { type: "buyGood", id: "ore", units: 3 });
    const first = act(bought, { type: "sellGood", id: "ore", units: 2 });
    expect(first.credits - bought.credits).toBe(2 * 4);
    expect(act(first, { type: "sellGood", id: "ore", units: 3 }).credits - first.credits).toBe(3 * 3);
  });
});

it("lets cargo and items be thrown away on the way, but not modules moved", () => {
  const run = createRun(betaRun, 3);
  if (run.stage.name !== "pickShip") throw new Error("Expected offers");
  const ship = run.stage.offers[0]!;
  const travelling: RunState = { ...run, fuel: 5, stage: { name: "travel", ship } };
  expect(applyAction(betaRun, travelling, { type: "dump", what: "fuel", units: 2 }).fuel).toBe(3);
  const dropped = applyAction(betaRun, travelling, { type: "dumpItem", uid: ship.items[0]!.uid });
  if (dropped.stage.name !== "travel") throw new Error("Expected to be travelling");
  expect(dropped.stage.ship.items).toEqual([]);
  expect(dropped.stage.ship.hull).toBeLessThanOrEqual(maxHull(dropped.stage.ship));
  expect(() => applyAction(betaRun, travelling, { type: "stowModule", uid: ship.installed[0]!.uid })).toThrow("aren't docked");
});

it("allows discards before the free bonus and at the gate without enabling a refit", () => {
  const run = createRun(betaRun, 1);
  if (run.stage.name !== "pickShip") throw Error();
  const ship = run.stage.offers[0]!;
  const bonus = applyAction(betaRun, run, { type: "pickShip", designId: ship.design.id });
  const gate: RunState = { ...run, stage: { name: "station", lane: "dealer", ship } };
  for (const state of [bonus, gate]) {
    expect(applyAction(betaRun, state, { type: "dump", what: "fuel", units: 1 }).fuel).toBe(state.fuel - 1);
    const after = applyAction(betaRun, state, { type: "dumpItem", uid: ship.items[0]!.uid });
    expect(after.stage).toMatchObject({ name: state.stage.name, ship: { items: [] } });
    expect(() => applyAction(betaRun, state, { type: "stowModule", uid: ship.installed[0]!.uid })).toThrow();
  }
});

describe("beta combat mod purchases", () => {
  function offer(id: string, ship = testShip()) {
    const state = docked({ credits: 100 }, 0, ship);
    if (state.stage.name !== "port") throw new Error("Expected port");
    const goods = betaRun.port.items.find(item => item.id === id)!;
    state.stage.shop = { ...shop, items: [{ goods, price: goods.price, bought: false, discounted: false }] };
    return state;
  }
  const buy = { type: "buyItem", index: 0 } as const;

  it("reserves ten cargo units for Weak-point charts", () => {
    const state = offer("weak-point-charts");
    expect(() => act({ ...state, fuel: 35 }, buy)).toThrow(/cargo/i);
    const exact = act({ ...state, fuel: 34 }, buy);
    expect(cargoCapacity(shipOf(exact))).toBe(35);
    expect(cargoUsed(shipOf(exact), exact)).toBe(35);
  });

  it("rejects a second unique mod and a refit that would destroy the ship", () => {
    const first = shipOf(act(offer("heat-reclamator"), buy));
    expect(() => act(offer("heat-reclamator", first), buy)).toThrow(/one per ship/i);
    expect(() => act(offer("micro-capacitors", { ...testShip(), hull: 3 }), buy)).toThrow(/hull/);
  });
});

describe("module refits", () => {
  it("uses the same form for a reward, an event grant and a configured discount", () => {
    const action = { type: "upgradeModule", uid: 2 } as const;
    const eventGrant = upgradeShip(testShip(), 2, config.port.maxUpgrades);
    const reward = act(docked({ credits: 0 }, 1), action);
    const discounted = { ...config, port: { ...config.port, prices: { ...config.port.prices, upgrade: 25 } } };
    const paid = applyAction(discounted, docked({ credits: 25 }), action);
    expect(() => applyAction(discounted, docked({ credits: 24 }), action)).toThrow("Costs 25");
    expect(paid.credits).toBe(0);
    expect(reward.stage).toMatchObject({ freeUpgrades: 0 });
    for (const result of [paid, reward]) expect(shipOf(result)).toEqual(eventGrant);
    expect(baseModule(eventGrant.installed[1]!)).toMatchObject({ name: "Rapid pulse", cooldownSeconds: 2.6 });
  });

  it("keeps a packed refit on installation and preserves missing hull", () => {
    const ship = testShip();
    ship.stowed.push({ uid: ship.nextUid++, module: moduleById("hull-bracing"), upgrades: 0 });
    ship.hull -= 3;
    const packed = upgradeShip(ship, 4, 2);
    expect(packed.hull).toBe(17);
    const fitted = act(docked({}, 0, packed), { type: "placeModule", uid: 4, x: 0, y: 2, rotation: 0 });
    expect(shipOf(fitted).hull).toBe(28);
    expect(upgradeShip(shipOf(fitted), 4, 2).hull).toBe(36);
    expect(ship.stowed[0]!.upgrades).toBe(0);
  });
});

describe("beta shop repairs", () => {
  const damaged = (credits: number) => docked({ credits }, 0, { ...testShip(), hull: 15 });
  const buy = (run: RunState, amount: number) => applyAction(betaRun, run, { type: "buyRepair", amount });
  it("charges for each point and spends the exact remainder for a full repair", () => {
    const partial = buy(damaged(15), 2);
    expect(partial.credits).toBe(9);
    expect(shipOf(partial).hull).toBe(17);
    const full = buy(partial, 3);
    expect(full.credits).toBe(0);
    expect(shipOf(full).hull).toBe(20);
    expect(() => buy(full, 1)).toThrow("maximum hull");
  });
  it("refuses short payment, excess points and invalid quantities", () => {
    expect(() => buy(damaged(14), 5)).toThrow("Costs 15");
    for (const n of [0, -1, 0.5, 6]) expect(() => buy(damaged(40), n)).toThrow();
    expect(() => buy(applyAction(betaRun, damaged(40), { type: "undock" }), 1)).toThrow();
  });
  it("spends the credits otherwise available for a weapon upgrade", () => {
    const start = damaged(betaRun.port.prices.upgrade);
    const upgrade = { type: "upgradeModule", uid: 2 } as const;
    expect(applyAction(betaRun, start, upgrade).credits).toBe(0);
    expect(() => applyAction(betaRun, buy(start, 1), upgrade)).toThrow("Costs");
  });
});

describe("ship mods in shared cargo", () => {
  const item = itemById("overclocked-coils");
  const buy = { type: "buyItem", index: 0 } as const;

  it("charges one shared unit on purchase and returns it on sale or discard", () => {
    const state = docked({ fuel: 44, credits: item.price });
    if (state.stage.name !== "port") throw Error();
    state.stage.shop = { ...shop, items: [{ goods: item, price: item.price, discounted: false, bought: false }] };
    expect(() => act({ ...state, fuel: 45 }, buy)).toThrow(/cargo/i);
    const bought = act(state, buy);
    expect(bought.credits).toBe(0);
    expect(cargoUsed(shipOf(bought), bought)).toBe(45);
    const sold = act(bought, { type: "sellItem", uid: 4 });
    expect(cargoUsed(shipOf(sold), sold)).toBe(44);
    const dropped = act(bought, { type: "undock" }, { type: "dumpItem", uid: 4 });
    expect(cargoUsed(shipOf(dropped), dropped)).toBe(44);
  });

  it("can turn down an act reward or unload first at a bonus", () => {
    const full = offering({ kind: "item", item }, { fuel: 45, act: 2 });
    expect(() => take(full)).toThrow(/cargo/i);
    expect(shipOf(act(full, { type: "skipActReward" })).items).toHaveLength(0);
    const freed = act(full, { type: "dump", what: "fuel", units: 1 });
    expect(shipOf(take(freed)).items).toHaveLength(1);
  });

  it("checks the resulting capacity and ammo size, including a mod that makes its own room", () => {
    const net = act(docked({ fuel: 45 }), buy);
    expect(cargoUsed(shipOf(net), net)).toBe(46);
    const loaded = { ...net, fuel: 46 };
    expect(() => act(loaded, { type: "sellItem", uid: 4 })).toThrow(/cargo/i);
    const map = act(loaded, { type: "undock" });
    expect(() => act(map, { type: "dumpItem", uid: 4 })).toThrow(/cargo/i);
    expect(shipOf(act(net, { type: "sellItem", uid: 4 })).items).toHaveLength(0);
    const bonus = { kind: "item", item: itemById("tungsten-slugs") } as const;
    expect(() => take(offering(bonus, { fuel: 41, ammo: 2 }))).toThrow(/cargo/i);
    expect(shipOf(take(offering(bonus, { fuel: 40, ammo: 2 }))).items).toHaveLength(1);
  });
});
