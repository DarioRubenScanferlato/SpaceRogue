import { ore, scrap } from "../content/tradeGoods";
import { openShop } from "./port";
import { Rng } from "./rng";
import { describe, expect, it } from "vitest";
import { consumables } from "../content/consumables";
import { betaRun, defaultRun } from "../content/run";
import { outputRate, shieldPoints, createBattle, stepBattle, type Enemy } from "./battle";
import { advanceBattle, applyAction, createRun, type RunState } from "./run";
import { buildShip, cargoUsed, jumpCost, moduleOnShip, type Consumable } from "./ship";
import { stepVolleys } from "./volleys.testing";

const hull = { id: "test", name: "Test", description: "", maxHull: 20, grid: Array<string>(5).fill("########") };
const { reactors, cargoBays } = betaRun.startingModules;
const moduleById = (id: string) => betaRun.port.modules.find(m => m.id === id)!;
const ship = buildShip(hull, [reactors[0], reactors[1]!, cargoBays[0], moduleById("deflector-screen"), moduleById("heavy-screen")]);
const enemy: Enemy = {
  id: "test", name: "Test", hull: 50, challenge: 1, drawing: ["#"], rewards: { credits: 0, fuel: 0 },
  shields: { capacity: 4, restoreSeconds: 10 },
  weapons: [{ name: "Volley", shots: 4, damage: 2, cooldownSeconds: 0.1 }],
};

function fight() {
  const battle = createBattle(ship, enemy, 23, { fuel: 20, ammo: 0, consumables });
  return { ...createRun(betaRun, 2), consumables, stage: { name: "battle", battle, ship } } as const;
}

function use(state: RunState, id: Consumable["id"]) {
  const next = applyAction(betaRun, state, { type: "useConsumable", id });
  if (next.stage.name !== "battle") throw new Error();
  return { next, battle: next.stage.battle };
}

describe("battle supplies", () => {
  it("only sells reviewed consumables in beta and charges cargo and credits exactly once", () => {
    const run = createRun(betaRun, 12);
    if (run.stage.name !== "pickShip") throw new Error();
    const bonus = applyAction(betaRun, run, { type: "pickShip", designId: run.stage.offers[1]!.design.id });
    const port = applyAction(betaRun, bonus, { type: "takeBonus", index: 0 });
    if (port.stage.name !== "port") throw new Error();
    const state = { ...port, stage: { ...port.stage, ship, shop: { ...port.stage.shop, supply: consumables[0] } }, credits: 6, fuel: 44 };
    const buy = { type: "buyConsumable", id: "flask" } as const;
    expect(defaultRun.port.consumables).toBeUndefined();
    expect(defaultRun.port.items.some(item => ["plating-weave", "bounty-licence", "hair-trigger-relays", "load-bearing-spine"].includes(item.id))).toBe(false);
    expect(consumables.map(c => c.id)).toEqual(["flask", "chaff", "thermite", "primer", "patch-kit", "phoenix-foam", "cold-snap", "decoy-crate", "pressure-valve", "exit-interview"]);
    expect(() => applyAction(defaultRun, state, buy)).toThrow(/does not sell/);
    expect(() => applyAction(betaRun, { ...state, credits: 5 }, buy)).toThrow();
    expect(() => applyAction(betaRun, { ...state, fuel: 45 }, buy)).toThrow(/space/);
    const bought = applyAction(betaRun, state, buy);
    expect(bought.credits).toBe(0);
    expect(cargoUsed(ship, bought)).toBe(45);
    expect(() => use(bought, "flask")).toThrow();
    const dumped = applyAction(betaRun, bought, { type: "dump", what: "flask", units: 1 });
    expect(cargoUsed(ship, dumped)).toBe(44);
  });

  it("fills all reactors, spends only the flask and rejects reuse", () => {
    const state = fight();
    const { battle, next } = use(state, "flask");
    expect(battle.reactors.every(r => r.energy === r.energyCap)).toBe(true);
    expect(state.stage.battle.reactors[0]!.energy).toBeLessThan(battle.reactors[0]!.energy);
    expect(cargoUsed(ship, next)).toBe(cargoUsed(ship, state) - 1);
    expect(() => use(next, "flask")).toThrow(/do not have/);
    expect(() => use({ ...next, consumables }, "flask")).toThrow(/full/);
  });

  it("forces exactly three misses in a four-shot volley", () => {
    const { battle } = use(fight(), "chaff");
    const result = stepVolleys(battle);
    expect(result.events.flatMap(e => e.type === "shot" ? [!!e.missed] : [])).toEqual([true, true, true, false]);
    expect(result.state.chaff).toBe(0);
  });

  it("plants three Overheat through shields and deals 3, 2, 1", () => {
    const run = fight();
    run.stage.battle.enemy.shieldPoints = 4;
    const { battle } = use(run, "thermite");
    battle.enemy.weapons[0]!.cooldownSteps = 500;
    let current = battle;
    for (const remaining of [47, 45, 44]) {
      for (let i = 0; i < 10; i++) current = stepBattle(current).state;
      expect(current.enemy.hull).toBe(remaining);
      expect(current.enemy.shieldPoints).toBe(4);
    }
    expect(current.enemy.heat).toBe(0);
  });

  it("restores every shield without spending energy and refuses a wasted primer", () => {
    const state = fight();
    for (const shield of state.stage.battle.shields) shield.points = shield.capacity;
    expect(() => use(state, "primer")).toThrow(/refill/);
    for (const shield of state.stage.battle.shields) shield.points = 0;
    const { battle } = use(state, "primer");
    expect(battle.shields.every(s => s.points === s.capacity)).toBe(true);
    expect(battle.reactors).toEqual(state.stage.battle.reactors);
    expect(state.stage.battle.shields[0]!.points).toBe(0);
  });

  it("does not allow a consumable after a battle ends", () => {
    const state = fight();
    state.stage.battle.outcome = "lost";
    expect(() => use(state, "chaff")).toThrow(/over/);
  });
});

it("Load-bearing spine boosts a four-cell reactor but leaves a three-cell reactor alone", () => {
  const item = betaRun.port.items.find(i => i.id === "load-bearing-spine")!;
  const equipped = { ...ship, items: [{ uid: 99, item }] };
  const output = equipped.installed.map(m => moduleOnShip(equipped, m)).flatMap(m => m.type === "reactor" ? [m.energyPerSecond] : []);
  expect(output).toEqual([3.5, 3]);
  expect(jumpCost(equipped, 1)).toBe(2);
});

it("replays a mid-fight use at the same step, keeping the second charge for later", () => {
  const state = fight();
  const charge = consumables.find(c => c.id === "thermite")!;
  const carried = { ...state, consumables: [charge, charge] };
  const play = () => {
    const running = advanceBattle(carried, 1).state;
    const { battle, next } = use(running, "thermite");
    expect(battle.step).toBe(1);
    expect(next.consumables).toEqual([charge]);
    expect(battle.enemy.heat).toBe(3);
    return advanceBattle(next, 1);
  };
  expect(play()).toEqual(play());
  expect(carried.consumables).toHaveLength(2);
});

it("stocks occasional repeatable supplies and rerolls only the outfit shelves", () => {
  const seen = new Set<string>();
  const run = createRun(betaRun, 1);
  for (let seed = 0; seed < 150; seed++) {
    const rng = new Rng(seed);
    const stage = openShop(betaRun.port, ship, rng);
    const { supply } = stage.shop;
    seen.add(supply?.id ?? "none");
    expect(openShop(betaRun.port, ship, new Rng(seed)).shop).toEqual(stage.shop);
    const state = { ...run, stage, rngState: rng.state, credits: 100, fuel: 1 };
    const other = consumables.find(c => c.id !== supply?.id)!;
    expect(() => applyAction(betaRun, state, { type: "buyConsumable", id: other.id })).toThrow(/does not sell/);
    if (supply) {
      const buy = { type: "buyConsumable", id: supply.id } as const;
      const twice = applyAction(betaRun, applyAction(betaRun, state, buy), buy);
      expect(twice.consumables).toEqual([supply, supply]);
      expect(twice.credits).toBe(100 - supply.price * 2);
    }
    const next = applyAction(betaRun, state, { type: "reroll" });
    if (next.stage.name !== "port") throw Error();
    expect(next.stage.shop.goods).toEqual(stage.shop.goods);
    expect(next.stage.shop.supply).toEqual(openShop(betaRun.port, ship, rng).shop.supply);
  }
  expect(seen).toEqual(new Set(["none", ...consumables.map(c => c.id)]));
});

describe("reviewed one-use supplies", () => {
  it("only patches damaged hull on the map, up to maximum", () => {
    const run = fight();
    const patch = { type: "useConsumable", id: "patch-kit" } as const;
    expect(() => applyAction(betaRun, run, patch)).toThrow(/map/);
    const map = { ...run, stage: { name: "travel", ship } } as const;
    expect(() => applyAction(betaRun, map, patch)).toThrow(/full/);
    for (const hull of [10, 19]) {
      const after = applyAction(betaRun, { ...map, stage: { name: "travel", ship: { ...ship, hull } } }, patch);
      expect(after.stage).toMatchObject({ ship: { hull: Math.min(hull + 5, 20) } });
      expect(cargoUsed(ship, after)).toBe(cargoUsed(ship, run) - 2);
    }
  });

  it("repairs immediately and adds heat without resetting an existing tick", () => {
    const run = fight();
    expect(() => use(run, "phoenix-foam")).toThrow(/full/);
    Object.assign(run.stage.battle, { hull: 13, heat: 2, heatWait: 1 });
    const { battle, next } = use(run, "phoenix-foam");
    expect(battle).toMatchObject({ hull: 18, heat: 3, heatWait: 1 });
    expect(() => use(next, "phoenix-foam")).toThrow(/do not have/);
    run.stage.battle.hull = 19;
    expect(use(run, "phoenix-foam").battle.hull).toBe(20);
  });

  it("removes up to four stacks without draining stores and cuts generation for exactly two seconds", () => {
    const run = fight();
    expect(() => use(run, "cold-snap")).toThrow(/Overheat/);
    Object.assign(run.stage.battle, { heat: 6, heatWait: 5 });
    const { battle, next } = use(run, "cold-snap");
    expect(battle).toMatchObject({ heat: 2, heatWait: 5 });
    expect(battle.reactors.map(r => r.energy)).toEqual(run.stage.battle.reactors.map(r => r.energy));
    battle.enemy.weapons[0]!.cooldownSteps = 500;
    let current = battle;
    for (let i = 0; i < 20; i++) {
      expect(current.reactors.every(r => outputRate(r) === 0)).toBe(true);
      current = stepBattle(current).state;
    }
    expect(current.reactors.every(r => outputRate(r) > 0)).toBe(true);
    expect(() => use(next, "cold-snap")).toThrow(/do not have/);
    run.stage.battle.heat = 3;
    expect(use(run, "cold-snap").battle).toMatchObject({ heat: 0, heatWait: 0 });
  });

  it("spends the chosen good and diverts every shot in only the next volley", () => {
    const run = { ...fight(), goods: [{ good: ore, units: 2 }, { good: scrap, units: 1 }] };
    const decoy = { type: "useConsumable", id: "decoy-crate", good: "scrap" } as const;
    expect(() => use(run, "decoy-crate")).toThrow(/trade good/);
    expect(() => applyAction(betaRun, { ...run, goods: [] }, decoy)).toThrow(/trade good/);
    const after = applyAction(betaRun, run, decoy);
    expect(after.goods).toEqual([{ good: ore, units: 2 }]);
    expect(() => applyAction(betaRun, after, decoy)).toThrow(/do not have/);
    if (after.stage.name !== "battle") throw Error();
    const first = stepVolleys(after.stage.battle);
    expect(first.events.flatMap(e => e.type === "shot" ? [!!e.missed] : [])).toEqual([true, true, true, true]);
    expect(stepVolleys(first.state).events.filter(e => e.type === "shot" && !e.missed)).toHaveLength(4);
  });

  it("trades only whole points, spending at most three across shield and reactor boundaries", () => {
    const run = fight();
    const original = run.stage.battle;
    for (const shield of original.shields) shield.points = shield.capacity;
    for (const r of original.reactors) r.energy = r.energyCap - 0.99;
    expect(() => use(run, "pressure-valve")).toThrow(/shield points/);
    for (const room of [2, 5, 8]) {
      for (const r of original.reactors) r.energy = r.energyCap - room / 2;
      const { battle, next } = use(run, "pressure-valve");
      const points = Math.min(3, Math.floor(room / 2));
      expect(shieldPoints(original) - shieldPoints(battle)).toBe(points);
      expect(battle.reactors.reduce((sum, r) => sum + r.energyCap - r.energy, 0)).toBe(room - 2 * points);
      expect(() => use(next, "pressure-valve")).toThrow(/do not have/);
    }
    for (const s of original.shields) s.points = 0;
    expect(() => use(run, "pressure-valve")).toThrow(/shield points/);
  });
});
