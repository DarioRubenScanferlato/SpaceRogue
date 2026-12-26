import { describe, expect, it } from "vitest";
import { dronePorts } from "../content/modules/dronePorts";
import { betaRun, defaultRun } from "../content/run";
import { applyBattleAction, createBattle, stepBattle, type BattleState, type Enemy } from "./battle";
import { applyAction, createRun } from "./run";
import { buildShip, cargoUsed, type DronePort } from "./ship";

const hull = { id: "test", name: "Test", description: "", maxHull: 20, grid: Array<string>(5).fill("########") };
const reactor = { ...betaRun.startingModules.reactors[0], energyPerSecond: 4, energyCap: 8, startingEnergy: 8 };
const enemy: Enemy = {
  id: "test", name: "Test", hull: 50, challenge: 1, drawing: ["#"], rewards: { credits: 0, fuel: 0 },
  weapons: [{ name: "Gun", cooldownSeconds: 100, shots: 1, damage: 1 }],
};
const port = (kind: DronePort["action"]["kind"]) => dronePorts.find(p => p.action.kind === kind)!;
const battle = (units: number, ...ports: DronePort[]) =>
  createBattle(buildShip(hull, [reactor, ...ports]), enemy, 13, { fuel: 50, ammo: 0, droneUnits: units });
function after(state: BattleState, steps: number) {
  for (let i = 0; i < steps; i++) state = stepBattle(state).state;
  return state;
}

describe("drone ports", () => {
  it("charges exactly four energy, spends the last unit once and never returns it", () => {
    const start = battle(1, port("strike"), port("strike"));
    const before = after(start, 39);
    expect(before.droneUnits).toBe(1);
    const launched = after(before, 1);
    expect(launched.droneUnits).toBe(0);
    expect(launched.devices.map(d => d.drone?.active)).toEqual([true, false]);
    expect(before.devices[0]!.drone!.active).toBe(false);
    expect(after(launched, 29).enemy.hull).toBe(50);
    expect(after(launched, 30).enemy.hull).toBe(48);
    expect(after(launched, 60).droneUnits).toBe(0);
  });

  it("spends neither fuel nor charge without units", () => {
    const result = after(battle(0, port("strike")), 100);
    expect(result.devices[0]!.drone!.charge).toBe(0);
    expect(result.fuel).toBe(50);
    expect(result.enemy.hull).toBe(50);
  });

  it("pauses without upkeep and resumes without another launch", () => {
    const launched = after(battle(1, port("strike")), 60);
    const allocate = (s: BattleState, rate: number) =>
      applyBattleAction(s, { type: "allocate", uid: s.devices[0]!.uid, energyPerSecond: rate });
    const paused = after(allocate(launched, 0), 40);
    expect(paused.enemy.hull).toBe(50);
    expect(after(allocate(paused, 1), 10).enemy.hull).toBe(48);
  });

  it("blocks only the first hit and its heat in a volley", () => {
    const state = battle(1, port("guard"));
    Object.assign(state.enemy.weapons[0]!, { shots: 2, cooldownSteps: 107, overheat: 2 });
    const result = after(state, 107);
    expect(result.hull).toBe(19);
    expect(result.heat).toBe(2);
  });

  it("repairs at most five points and stops drawing power", () => {
    const state = battle(1, port("repair"));
    state.hull = 10;
    const result = after(state, 400);
    expect(result.hull).toBe(15);
    expect(result.devices[0]!.running).toBe(false);
  });

  it("lets a Strike drone win alone through shields and plating", () => {
    const state = battle(1, port("strike"));
    state.enemy.weapons = [];
    state.enemy.hull = 2;
    state.enemy.plating = 1;
    state.enemy.shieldPoints = 2;
    expect(after(state, 129).outcome).toBeUndefined();
    expect(after(state, 130).outcome).toBe("won");
  });

  it("sells a unit only in beta, for six credits and three free cargo spaces", () => {
    const run = createRun(betaRun, 6);
    if (run.stage.name !== "pickShip") throw new Error();
    const bonus = applyAction(betaRun, run, { type: "pickShip", designId: run.stage.offers[0]!.design.id });
    const shop = applyAction(betaRun, bonus, { type: "takeBonus", index: 0 });
    if (shop.stage.name !== "port") throw new Error();
    const ship = buildShip(hull, [reactor, betaRun.startingModules.cargoBays[0]]);
    const state = { ...shop, credits: 6, fuel: 42, stage: { ...shop.stage, ship } };
    const buy = { type: "buySupplies", resource: "droneUnits", amount: 1 } as const;
    expect(() => applyAction(defaultRun, state, buy)).toThrow(/no drone/);
    expect(() => applyAction(betaRun, { ...state, fuel: 43 }, buy)).toThrow(/cargo/);
    expect(() => applyAction(betaRun, { ...state, credits: 5 }, buy)).toThrow();
    const bought = applyAction(betaRun, state, buy);
    expect(bought.credits).toBe(0);
    expect(cargoUsed(ship, bought)).toBe(45);
    expect(applyAction(betaRun, bought, { type: "dump", what: "droneUnits", units: 1 }).droneUnits).toBe(0);
  });
});

it("releases the three cargo spaces for an ammo fabricator at launch", () => {
  const factory = betaRun.port.modules.find(m => m.id === "ammo-fabricator")!;
  const ship = buildShip(hull, [reactor, betaRun.startingModules.cargoBays[0], factory, port("strike")]);
  const start = createBattle(ship, enemy, 13, { fuel: 42, ammo: 0, droneUnits: 1 });
  expect(start.ammoLimit).toBe(0);
  expect(after(start, 40).ammoLimit).toBe(3);
  expect(after(start, 101).ammo).toBe(1);
});

it("carries only unused units back to the map after a win", () => {
  const ship = buildShip(hull, [reactor, betaRun.startingModules.cargoBays[0], port("strike")]);
  const run = createRun(betaRun, 6);
  const target = { ...enemy, hull: 2 };
  const fight = createBattle(ship, target, 13, { fuel: 30, ammo: 0, droneUnits: 2 });
  const won = after(fight, 70);
  const next = applyAction(betaRun, { ...run, fuel: 30, droneUnits: 2, stage: { name: "battle", ship, battle: won } }, { type: "leaveBattle" });
  expect(next.droneUnits).toBe(1);
  expect(next.stage.name).toBe("travel");
});
