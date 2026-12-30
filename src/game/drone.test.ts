import { describe, expect, it } from "vitest";
import { dronePorts } from "../content/modules/dronePorts";
import { betaRun, defaultRun } from "../content/run";
import { applyBattleAction, createBattle, stepBattle, type BattleState, type Enemy } from "./battle";
import { applyAction, createRun } from "./run";
import { buildShip, cargoUsed, type DronePort } from "./ship";
import { stepVolleys } from "./volleys.testing";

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
    const result = after(state, 108);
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

describe("D40 and D50 targeting", () => {
  const support = betaRun.laterActs![0]!.enemies.find(e => e.id === "corsair-support")!;
  const gun = { ...betaRun.startingModules.weapons[0], damage: 6, shots: 2, cooldownSeconds: 100 };
  const fight = () => createBattle(buildShip(hull, [reactor, gun, gun]), support, 12, { fuel: 50, ammo: 0 });

  it("aims one gun, sends the shot after the kill to the hull and launches exactly twice", () => {
    const start = fight();
    const uid = start.weapons[0]!.uid;
    const target = { type: "target", uid, aim: "drone" } as const;
    expect(() => applyBattleAction(after(start, 39), target)).toThrow(/flight/);
    const launched = after(start, 40);
    expect(launched.enemy.weapons[1]).toMatchObject({ droneHull: 2, units: 1 });
    const aim = applyBattleAction(launched, target);
    expect(aim.weapons.map(w => !!w.targetDrone)).toEqual([true, false]);
    expect(applyBattleAction(aim, { ...target, aim: "hull" }).weapons[0]!.targetDrone).toBe(false);
    const volley = (s: BattleState) => {
      const w = s.weapons[0]!;
      w.charge = w.energyPerShot || w.cooldownSteps;
      return stepVolleys(s).state;
    };
    const down = volley(aim);
    expect(down.enemy.hull).toBe(start.enemy.hull - 6);
    expect(down.weapons[0]!.targetDrone).toBeFalsy();
    expect(down.enemy.weapons[1]!.droneHull).toBe(0);
    // The wait for a new drone began with the first shot, a step before the volley ended.
    expect(after(down, 38).enemy.weapons[1]!.droneHull).toBe(0);
    const again = after(down, 39);
    expect(again.enemy.weapons[1]).toMatchObject({ droneHull: 2, units: 0 });
    const empty = after(volley(applyBattleAction(again, target)), 80);
    expect(empty.enemy.weapons[1]).toMatchObject({ droneHull: 0, units: 0, charge: 0 });
  });

  it("redirects enemy fire to a stronger drone and spends another unit to replace it", () => {
    const start = after(battle(2, port("strike")), 42);
    Object.assign(start.enemy.weapons[0]!, { charge: 1000, damage: 8, shots: 3 });
    const hit = after(start, 1);
    expect(hit.hull).toBe(start.hull);
    expect(hit.devices[0]!.drone).toMatchObject({ hull: 0, active: false, elapsed: 0, charge: 0 });
    expect(after(hit, 39).droneUnits).toBe(1);
    const next = after(hit, 40);
    expect(next.devices[0]!.drone).toMatchObject({ active: true, hull: 2 });
    expect(next.droneUnits).toBe(0);
  });

  it("keeps ordinary fire on the hull for non-strikers and breaks anti-drone ties by seed", () => {
    const start = after(battle(2, port("repair"), port("guard")), 50);
    const weapon = start.enemy.weapons[0]!;
    weapon.charge = weapon.cooldownSteps;
    expect(after(start, 1).hull).toBe(start.hull - 1);
    weapon.antiDrone = true;
    const hit = after(start, 1);
    expect(after(start, 1)).toEqual(hit);
    expect(hit.hull).toBe(start.hull);
    expect(hit.devices.map(d => d.drone!.hull).sort()).toEqual([1, 2]);
  });
});

describe("beta drone fleet", () => {
  const tender = betaRun.enemies.find(e => e.id === "scrapper-tender")!;
  const ember = dronePorts.find(p => p.id === "ember-drone-port")!;
  const needle = dronePorts.find(p => p.id === "needle-drone-port")!;
  const shield = port("shield");
  const kit = { fuel: 35, ammo: 0, droneUnits: 1 };

  it.each([ember, needle, shield])("launches one targetable $name drone", module => {
    const ready = after(battle(1, module), 41);
    expect(ready.droneUnits).toBe(0);
    expect(ready.devices[0]!.drone).toMatchObject({ active: true, hull: 2 });
    Object.assign(ready.enemy.weapons[0]!, { antiDrone: true, charge: 1000, damage: 2 });
    const destroyed = after(ready, 1);
    expect(destroyed.devices[0]!.drone).toMatchObject({ active: false, hull: 0 });
    expect(destroyed.hull).toBe(ready.hull);
  });

  it("Ember cannot light a shield but ignores plating, and gel increases upkeep and the third application", () => {
    const start = battle(1, ember);
    start.enemy.plating = 5;
    expect(after(start, 90).enemy).toMatchObject({ heat: 1, hull: 50 });
    start.enemy.shieldPoints = 1;
    expect(after(start, 90).enemy).toMatchObject({ heat: 0, shieldPoints: 1 });
    const ship = buildShip(hull, [reactor, ember]);
    const item = betaRun.port.items.find(i => i.id === "slow-burn-gel")!;
    const gel = createBattle({ ...ship, items: [{ uid: 3, item }] }, enemy, 13, kit);
    expect(gel.devices[0]!.upkeep).toBe(1.2);
    expect(after(gel, 184).enemy.heat).toBe(2);
  });

  it("Needle pierces every 2.5 seconds and Shield tender restores a missing point", () => {
    const start = battle(1, needle);
    start.enemy.shieldPoints = 3;
    expect(after(start, 64).enemy.hull).toBe(50);
    expect(after(start, 65).enemy).toMatchObject({ hull: 49, shieldPoints: 3 });
    const screen = betaRun.port.modules.find(m => m.id === "heavy-screen")!;
    const state = createBattle(buildShip(hull, [reactor, shield, screen]), enemy, 13, kit);
    state.shields[0]!.points = 1;
    state.shields[0]!.allocation = 0;
    expect(after(state, 86).shields[0]!.points).toBe(1);
    expect(after(state, 87).shields[0]!.points).toBe(2);
    expect(after(battle(1, shield), 100).shields).toEqual([]);
  });

  it("staggers shots by three seconds and launches one reserve strictly below half hull", () => {
    const state = createBattle(buildShip(hull, [reactor]), tender, 1, kit);
    expect(after(state, 29).hull).toBe(20);
    expect(after(state, 30).hull).toBe(19);
    expect(after(state, 60).hull).toBe(18);
    state.enemy.hull = 13;
    expect(after(state, 1).enemy.weapons[2]!.droneHull).toBe(0);
    state.enemy.hull = 12;
    const reserve = after(state, 1);
    expect(reserve.enemy.weapons[2]!.droneHull).toBe(2);
    reserve.enemy.weapons[2]!.droneHull = 0;
    expect(after(reserve, 1).enemy.weapons[2]!.droneHull).toBe(0);
    expect(after(state, 600).outcome).toBe("lost");
  });

  it("moves a volley from a dead tow drone to the next one", () => {
    const gun = { ...betaRun.startingModules.weapons[0], damage: 10, shots: 2, energyPerShot: 0, cooldownSeconds: 2 };
    const state = createBattle(buildShip(hull, [reactor, gun, gun]), tender, 1, kit);
    const target = { type: "target", uid: state.weapons[0]!.uid, aim: "drone", droneIndex: 1 } as const;
    expect(() => applyBattleAction(state, { ...target, droneIndex: 2 })).toThrow(/flight/);
    const aimed = applyBattleAction(state, target);
    aimed.weapons[0]!.charge = 20;
    const hit = after(aimed, 2);
    expect(hit.enemy.weapons.map(w => w.droneHull)).toEqual([0, 0, 0]);
    expect(hit.enemy.hull).toBe(26);
    expect(hit.weapons[0]!.targetDrone).toBeFalsy();
    expect(after(hit, 100).outcome).toBe("won");
  });

  it("uses act-specific rating bands and rolls only approved later ports on victory", () => {
    expect([betaRun, ...betaRun.laterActs!].map(a => [a.fightRatings.at(-1), a.eliteRating, a.boss.challenge]))
      .toEqual([[2, 3, 4], [6, 7, 7], [9, 10, 10]]);
    const base = createRun(betaRun, 2);
    const ship = buildShip(hull, [reactor, betaRun.startingModules.cargoBays[0]]);
    const ids = new Set<string>();
    let offered = 0;
    for (let seed = 0; seed < 500; seed++) {
      const run = { ...base, rngState: seed, stage: { name: "travel", ship } as const };
      const entry = run.map[run.currentNodeId]!.connections[0]!.to;
      Object.assign(run.map[entry]!, { kind: "battle", encounter: tender.id });
      const result = applyAction(betaRun, run, { type: "travel", to: entry });
      if (result.stage.name !== "battle") throw Error();
      const prize = result.stage.offer?.[0];
      if (prize?.kind !== "module") continue;
      offered++;
      ids.add(prize.module.id);
    }
    expect(ids).toEqual(new Set([ember.id, needle.id, shield.id]));
    expect(offered).toBeGreaterThan(110);
    expect(offered).toBeLessThan(190);
  });
});
