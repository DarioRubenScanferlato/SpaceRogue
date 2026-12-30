import { describe, expect, it } from "vitest";
import { plasmaSpark, betaWeapons } from "../content/modules/weapons";
import { betaRun, scarceModules } from "../content/run";
import { applyBattleAction, createBattle, releaseMinimum, stepBattle, volleyOf, type BattleState, type Enemy } from "./battle";
import { createRun } from "./run";
import { buildShip, type Module } from "./ship";

const gun = (id: string) => [plasmaSpark, ...betaWeapons].find(w => w.id === id)!;
const reactor = betaRun.startingModules.reactors[0]!;
const cargo = betaRun.startingModules.cargoBays[0]!;
const design = { id: "t", name: "T", description: "", maxHull: 30, grid: ["######", "######", "######"] };
const dummy: Enemy = { id: "d", name: "Dummy", hull: 100, challenge: 1, drawing: ["#"], weapons: [], rewards: { credits: 0, fuel: 0 } };

/** A fight where the gun starts empty and is given all the power it can use. */
function fight(weapon: Module, power?: number): BattleState {
  const state = createBattle(buildShip(design, [reactor, cargo, weapon]), dummy, 1, { fuel: 30, ammo: 0, droneUnits: 0 } as never);
  const uid = state.weapons[0]!.uid;
  for (const r of state.reactors) r.energy = 0;
  const full = state.weapons[0]!.energyPerShot / (state.weapons[0]!.cooldownSteps / 10);
  return applyBattleAction(state, { type: "allocate", uid, energyPerSecond: power ?? Math.ceil(full * 2) / 2 });
}
const run = (state: BattleState, steps: number) => {
  for (let i = 0; i < steps; i++) state = stepBattle(state).state;
  return state;
};
const release = (state: BattleState) => applyBattleAction(state, { type: "release", uid: state.weapons[0]!.uid });

describe("a Plasma gun", () => {
  it("stores up to its cap and waits", () => {
    const state = run(fight(gun("plasma-lance")), 600);
    expect(state.weapons[0]!.charge).toBeCloseTo(16);
    expect(state.enemy.hull).toBe(100);
    expect(run(state, 100).reactors[0]!.energy).toBeGreaterThan(0);
  });

  it("fires a full store once when released, then charges again", () => {
    const full = run(fight(gun("plasma-lance")), 600);
    const after = run(release(full), 1);
    expect(after.enemy.hull).toBe(90);
    expect(after.weapons[0]!.charge).toBe(0);
    expect(after.weapons[0]!.releasing).toBeUndefined();
    expect(run(after, 600).enemy.hull).toBe(90);
  });

  it("scales a partial release", () => {
    const state = fight(gun("plasma-lance"));
    state.weapons[0]!.charge = 8;
    expect(volleyOf(state.weapons[0]!)).toMatchObject({ damage: 5, shots: 1 });
    expect(run(release(state), 1).enemy.hull).toBe(95);
    const scatter = fight(gun("plasma-scatter"));
    scatter.weapons[0]!.charge = 9;
    expect(volleyOf(scatter.weapons[0]!)).toMatchObject({ damage: 2, shots: 2 });
    expect(run(release(scatter), 2).enemy.hull).toBe(96);
    const scorcher = fight(gun("plasma-scorcher"));
    scorcher.weapons[0]!.charge = 8;
    expect(volleyOf(scorcher.weapons[0]!)).toMatchObject({ damage: 2, overheat: 1 });
    expect(run(release(scorcher), 1).enemy.heat).toBe(1);
  });

  it("keeps its store without power and can be released from it", () => {
    let state = run(fight(gun("plasma-lance")), 40);
    const held = state.weapons[0]!.charge;
    state = applyBattleAction(state, { type: "allocate", uid: state.weapons[0]!.uid, energyPerSecond: 0 });
    state = run(state, 100);
    expect(state.weapons[0]!.charge).toBe(held);
    expect(run(release(state), 1).enemy.hull).toBeLessThan(100);
  });

  it("refuses too little, a second press and an ordinary gun", () => {
    const state = fight(gun("plasma-spark"));
    state.weapons[0]!.charge = releaseMinimum - 0.5;
    expect(() => release(state)).toThrow(/needs 4/);
    state.weapons[0]!.charge = releaseMinimum;
    expect(() => release(release(state))).toThrow(/already/);
    expect(() => release(fight(betaRun.startingModules.weapons[0]!))).toThrow(/by itself/);
  });

  it("replays the same, and leaves automatic guns firing on their own", () => {
    const play = () => run(release(run(fight(gun("plasma-spark")), 80)), 20);
    expect(play()).toEqual(play());
    expect(run(fight(betaRun.startingModules.weapons[0]!), 100).enemy.hull).toBeLessThan(100);
  });

  it("is beta only", () => {
    expect(betaRun.startingModules.plasma).toBe(plasmaSpark);
    const guns = Array.from({ length: 60 }, (_, seed) => createRun(betaRun, seed + 1))
      .flatMap(run => run.stage.name === "pickShip" ? run.stage.offers : [])
      .flatMap(ship => ship.installed.filter(m => m.module.type === "weapon").map(m => m.module.id));
    expect(guns).toContain("plasma-spark");
    expect(guns).toContain("pulse-laser");
    expect(betaRun.port.modules.filter(m => m.type === "weapon" && m.release)).toHaveLength(3);
    expect(scarceModules).not.toContain("plasma-lance");
  });
});
