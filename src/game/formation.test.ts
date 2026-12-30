import { expect, it } from "vitest";
import { betaRun } from "../content/run";
import { applyBattleAction, createBattle, opponents, stepBattle, type Enemy } from "./battle";
import { startBattle } from "./event";
import { advanceBattle, applyAction, battleReport, createRun, fightTotals } from "./run";
import { encounterFleet } from "./variants";

function fight(foe: Enemy = betaRun.enemies.find(e => e.id === "scrap-skiff")!) {
  const run = createRun(betaRun, 4);
  if (run.stage.name !== "pickShip") throw Error();
  const ship = { ...run.stage.offers[0]!, items: [] };
  const b = createBattle(ship, foe, 9, run, true, [foe, foe]);
  const gun = { ...b.weapons[0]!, charge: 10, cooldownSteps: 10, energyPerShot: 0, shots: 1, damage: 2, ammoPerShot: 0 };
  b.weapons = [gun, { ...gun, uid: 99 }];
  return b;
}

it("keeps live orders stable and redirects a later gun in the same step without spilling a volley", () => {
  const b = fight();
  b.weapons[0]!.shots = 3;
  b.escorts![0]!.hull = 1;
  b.weapons.push({ ...b.weapons[1]!, uid: 100, enemyIndex: 2 });
  const aimed = b.weapons.slice(0, 2).reduce((s, gun) => applyBattleAction(s, {
    type: "target", aim: "hull", enemyIndex: 1, uid: gun.uid,
  }), b);
  const snapshot = structuredClone(aimed);
  const { state, events } = stepBattle(aimed);
  expect(aimed).toEqual(snapshot);
  expect(state.outcome).toBeUndefined();
  expect(events.map(e => e.type === "shot" && e.enemyIndex)).toEqual([1, 0, 2]);
  expect(state.weapons.map(g => g.enemyIndex)).toEqual([0, 0, 2]);
  for (const enemyIndex of [1, -1, 3]) {
    expect(() => applyBattleAction(state, { type: "target", uid: 99, aim: "hull", enemyIndex })).toThrow(/live ship/);
  }
});

it("resolves matching drone slots on different carriers independently", () => {
  const carrier = betaRun.laterActs![0]!.enemies.find(e => e.id === "corsair-support")!;
  const b = fight(carrier);
  for (const enemy of opponents(b)) enemy.weapons[1]!.droneHull = 2;
  b.weapons[1]!.charge = 0;
  const aimed = b.weapons.reduce((s, gun, enemyIndex) => applyBattleAction(s, {
    type: "target", aim: "drone", enemyIndex, droneIndex: 1, uid: gun.uid,
  }), b);
  const { state } = stepBattle(aimed);
  expect(state.weapons[0]!.droneIndex).toBeUndefined();
  expect(state.weapons[1]!.droneIndex).toBe(1);
  expect(opponents(state).map(e => e.weapons[1]!.droneHull)).toEqual([0, 2, 2]);
  expect(() => applyBattleAction(state, { type: "target", uid: 99, aim: "drone", enemyIndex: 0 })).toThrow(/No drone/);
});

it("removes a burning ship before it fires and opens only the attacking core", () => {
  const b = fight(betaRun.enemies.find(e => e.id === "bastion-picket")!);
  b.weapons = [];
  b.enemy.heat = b.enemy.hull;
  b.enemy.heatWait = 1;
  for (const e of opponents(b)) {
    e.weapons[0]!.charge = e.weapons[0]!.cooldownSteps;
    e.shieldPoints = 2;
  }
  b.escorts![1]!.weapons[0]!.stunLeft = 2;
  const { state, events } = stepBattle(b);
  expect(state.outcome).toBeUndefined();
  expect(events).toMatchObject([{ type: "overheat", enemyIndex: 0 }, { type: "shot", enemyIndex: 1 }]);
  expect(state.escorts![0]!.opening).toBeGreaterThan(0);
  expect(state.escorts![1]!.opening).toBeUndefined();
  expect(state.escorts![1]!.shieldPoints).toBe(2);
});

it("replays ordinary map formations with one payout and counts damage on every hull", () => {
  const run = createRun(betaRun, 4);
  if (run.stage.name !== "pickShip") throw Error();
  const node = run.map["15-1"]!;
  const enemy = betaRun.enemies.find(e => e.id === node.encounter)!;
  const ship = { ...run.stage.offers[0]!, items: [] };
  const start = () => startBattle(betaRun, { ...run, currentNodeId: node.id, fuel: 20, ammo: 10 }, ship, enemy);
  const first = start();
  if (first.stage.name !== "battle") throw Error();
  const ships = opponents(first.stage.battle);
  expect(ships).toHaveLength(3);
  const result = advanceBattle(first, 1500);
  expect(advanceBattle(JSON.parse(JSON.stringify(start())), 1500)).toEqual(result);
  // The bonus choice is the whole pay, however many ships there were.
  expect(battleReport(result.state).credits).toBe(0);
  const paid = applyAction(betaRun, result.state, { type: "leaveBattle" });
  expect(paid.credits).toBe(first.credits);
  expect(fightTotals(paid)).toEqual({ won: 1, damage: ships.reduce((total, e) => total + e.hull, 0) });
  expect(() => applyAction(betaRun, paid, { type: "leaveBattle" })).toThrow();
});

it("reserves formations for a reproducible subset of ordinary fights after the first jump", () => {
  const counts = new Set<number>();
  for (let enemySeed = 0; enemySeed < 100; enemySeed++) {
    const node = { enemySeed, layer: 2 };
    const foe = betaRun.enemies.find(e => e.id === "scrap-skiff")!;
    const ships = encounterFleet(foe, node);
    counts.add(ships.length);
    expect(encounterFleet(foe, node)).toEqual(ships);
    expect(encounterFleet(foe, { ...node, layer: 1 })).toHaveLength(1);
    expect(encounterFleet(foe, { ...node, elite: true })).toHaveLength(1);
  }
  expect(counts).toEqual(new Set([1, 2, 3]));
});
