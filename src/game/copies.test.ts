import { describe, expect, it } from "vitest";
import { betaRun, defaultRun } from "../content/run";
import { purchaseDestination, stockShop, type Shop } from "./port";
import { Rng } from "./rng";
import { applyAction, createRun, type RunAction, type RunState } from "./run";
import { buildShip, canUpgrade, type Module, type Ship } from "./ship";

const config = defaultRun;
const { modules } = config.port;
const all = [...betaRun.port.modules, ...modules, ...config.startingModules.reactors, ...config.startingModules.weapons, ...config.startingModules.cargoBays];
const byId = (id: string): Module => all.find((module) => module.id === id)!;
const laser = byId("pulse-laser");
const design = { id: "test", name: "Test", description: "", maxHull: 20, grid: ["#####", "#####", "#####"] };

/** uid 1 is a Fission core, 2 a Cargo pod, then the guns. */
const ship = (...guns: Module[]): Ship => buildShip(design, [byId("fission-core"), byId("cargo-pod"), ...guns]);

function docked(owned: Ship, extra: Partial<RunState> = {}): RunState {
  const shop: Shop = { modules: [{ goods: laser, price: 16, bought: false, discounted: false }], items: [], goods: [] };
  return {
    ...createRun(config, 1), fuel: 10, ammo: 0, credits: 40,
    stage: { name: "port", ship: owned, shop, freeUpgrades: 0, freeCells: 0, bought: {} },
    ...extra,
  };
}

const act = (state: RunState, action: RunAction) => applyAction(config, state, action);
const shipOf = (state: RunState): Ship => {
  if (state.stage.name === "pickShip") throw new Error("No ship yet");
  return state.stage.ship;
};
const levels = (state: RunState) => [...shipOf(state).installed, ...shipOf(state).stowed]
  .filter(({ module }) => module.id === laser.id).map(({ uid, upgrades }) => [uid, upgrades]);
const buy = { type: "buyModule", index: 0 } as const;

describe("a second copy of a module", () => {
  it("upgrades the one the ship has, where it is, for the offer's price", () => {
    const before = docked(ship(laser));
    const after = act(before, buy);
    expect(levels(after)).toEqual([[3, 1]]);
    expect(shipOf(after).installed.map(({ uid, x, y }) => [uid, x, y]))
      .toEqual(shipOf(before).installed.map(({ uid, x, y }) => [uid, x, y]));
    expect(shipOf(after).stowed).toEqual([]);
    expect(after.credits).toBe(24);
    expect(act(before, buy)).toEqual(after);
  });

  it("needs no room for itself", () => {
    const full = docked(buildShip({ ...design, grid: ["###", "###", "##."] }, [byId("fission-core"), byId("cargo-pod"), laser]), { fuel: 45 });
    expect(levels(act(full, buy))).toEqual([[3, 1]]);
  });

  it("takes the pick between several copies, the first without one", () => {
    const two = docked(ship(laser, laser));
    expect(levels(act(two, buy))).toEqual([[3, 1], [4, 0]]);
    expect(levels(act(two, { ...buy, upgrade: 4 }))).toEqual([[3, 0], [4, 1]]);
    expect(() => act(two, { ...buy, upgrade: 2 })).toThrow("you can upgrade");
  });

  const maxed = () => {
    const owned = ship(laser);
    return { ...owned, installed: owned.installed.map((m) => m.uid === 3 ? { ...m, upgrades: 2 } : m) };
  };

  it("is refused once every copy is at the last level, with nothing charged", () => {
    expect(() => act(docked(maxed()), buy)).toThrow("it can't be upgraded");
    expect(() => act(docked(maxed()), { ...buy, upgrade: 3 })).toThrow("you can upgrade");
  });

  it("is refused for a module with no upgrade", () => {
    const port = byId("strike-drone-port");
    const state = docked(ship(port), { credits: 999 });
    if (state.stage.name !== "port") throw new Error();
    state.stage.shop.modules = [{ goods: port, price: 16, bought: false, discounted: false }];
    expect(() => act(state, buy)).toThrow("it can't be upgraded");
    expect(purchaseDestination(shipOf(state), state, port).kind).toBe("blocked");
  });

  it("is never stocked, and leaves the rest of the run's rolls alone", () => {
    for (let seed = 1; seed <= 200; seed++) {
      const [plain, rng] = [new Rng(seed), new Rng(seed)];
      const before = stockShop(betaRun.port, plain, ship());
      const owned = before.modules.map(({ goods }) => goods).find((module) => !canUpgrade(module));
      if (!owned) continue;
      const after = stockShop(betaRun.port, rng, ship(owned));
      expect(after.modules.map(({ goods }) => goods.id)).not.toContain(owned.id);
      expect(after.modules).toHaveLength(before.modules.length);
      expect(after.items).toEqual(before.items);
      expect(after.goods).toEqual(before.goods);
      expect(rng.state).toBe(plain.state);
      return;
    }
    throw new Error("No seed stocked a module without an upgrade");
  });

  it("upgrades when claimed as a port bonus", () => {
    const state: RunState = {
      ...createRun(config, 1), fuel: 10, ammo: 0,
      stage: { name: "bonus", ship: ship(laser), shop: { modules: [], items: [], goods: [] }, bonuses: [{ kind: "module", module: laser }] },
    } as RunState;
    expect(levels(act(state, { type: "takeBonus", index: 0 }))).toEqual([[3, 1]]);
  });

  it("upgrades when taken from an event", () => {
    const result = { offer: laser, text: "", credits: 0, fuel: 0, ammo: 0, goods: [], hullLost: 0, leftBehind: { fuel: 0, goods: [] }, charged: false };
    const state = { ...createRun(config, 1), stage: { name: "event", ship: ship(laser), result } } as unknown as RunState;
    expect(levels(act(state, { type: "leaveEvent", take: true }))).toEqual([[3, 1]]);
  });
});
