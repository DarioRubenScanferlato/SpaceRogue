import { describe, expect, it } from "vitest";
import { consumables } from "../content/consumables";
import { betaRun, defaultRun } from "../content/run";
import { createBattle, stepBattle, type Enemy } from "./battle";
import { advanceBattle, applyAction, createRun, type RunState } from "./run";
import { buildShip, cargoUsed, jumpCost, moduleOnShip, type Consumable } from "./ship";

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
    const state = { ...port, stage: { ...port.stage, ship }, credits: 6, fuel: 44 };
    const buy = { type: "buyConsumable", id: "flask" } as const;
    expect(defaultRun.port.consumables).toBeUndefined();
    expect(defaultRun.port.items.some(item => ["plating-weave", "bounty-licence", "hair-trigger-relays", "load-bearing-spine"].includes(item.id))).toBe(false);
    expect(consumables.map(c => c.id)).toEqual(["flask", "chaff", "thermite", "primer"]);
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
    const result = stepBattle(battle);
    expect(result.events.flatMap(e => e.type === "shot" ? [!!e.missed] : [])).toEqual([true, true, true, false]);
    expect(result.state.chaff).toBe(0);
  });

  it("plants three Overheat through shields and deals 3, 2, 1", () => {
    const { battle } = use(fight(), "thermite");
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
