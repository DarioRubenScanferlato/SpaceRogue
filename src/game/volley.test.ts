import { describe, expect, it } from "vitest";
import { betaRun } from "../content/run";
import { createBattle, stepBattle, type BattleEvent, type BattleState, type Enemy, type EnemyWeapon } from "./battle";
import { buildShip, type Module } from "./ship";

const hull = { id: "test", name: "Test", description: "", maxHull: 20, grid: Array<string>(5).fill("########") };
const reactor = { ...betaRun.startingModules.reactors[0]!, energyPerSecond: 4, energyCap: 8, startingEnergy: 8 };
const gun = { ...betaRun.startingModules.weapons[0]!, damage: 2, shots: 4, energyPerShot: 0, ammoPerShot: 2, cooldownSeconds: 100, trait: undefined } as Module;
const claw: EnemyWeapon = { name: "Claw", damage: 3, shots: 3, cooldownSeconds: 100 };
const dummy: Enemy = { id: "d", name: "Dummy", hull: 100, challenge: 1, drawing: ["#"], weapons: [], rewards: { credits: 0, fuel: 0 } };

function fight(enemy: Enemy = dummy, escorts: Enemy[] = []): BattleState {
  return createBattle(buildShip(hull, [reactor, gun]), enemy, 3, { fuel: 30, ammo: 10 }, false, escorts);
}
/** The same fight with the player's gun due on the next step. */
function loaded(state = fight()): BattleState {
  state.weapons[0]!.charge = state.weapons[0]!.cooldownSteps;
  return state;
}
/** The same with every enemy gun due on the next step. */
function primed(state: BattleState): BattleState {
  for (const weapon of state.enemy.weapons) weapon.charge = weapon.cooldownSteps;
  return state;
}
/** Every shot, with the step it was fired on. */
function watch(state: BattleState, steps: number) {
  const shots: (Extract<BattleEvent, { type: "shot" }> & { step: number })[] = [];
  for (let i = 0; i < steps; i++) {
    const result = stepBattle(state);
    state = result.state;
    for (const event of result.events) if (event.type === "shot") shots.push({ ...event, step: state.step });
  }
  return { state, shots };
}

describe("a volley (T269)", () => {
  it("sends its shots 0.1 seconds apart, on both sides", () => {
    const { shots } = watch(primed(loaded(fight({ ...dummy, weapons: [claw] }))), 10);
    expect(shots.filter(s => s.by === "player").map(s => s.step)).toEqual([1, 2, 3, 4]);
    expect(shots.filter(s => s.by === "enemy").map(s => s.step)).toEqual([1, 2, 3]);
  });

  it("is paid for once, when the first shot leaves", () => {
    const first = stepBattle(loaded()).state;
    expect([first.ammo, first.weapons[0]!.volley?.left]).toEqual([8, 3]);
    const done = watch(first, 10).state;
    expect([done.ammo, done.enemy.hull, done.weapons[0]!.volley]).toEqual([8, 92, undefined]);
  });

  it("finishes even if the gun is stunned or loses the ammo to fire again", () => {
    const first = stepBattle(loaded()).state;
    first.weapons[0]!.stunLeft = 50;
    first.ammo = 0;
    expect(watch(first, 10).shots).toHaveLength(3);
  });

  it("drops the rest of your shots when the target is destroyed, without spilling onto another ship", () => {
    const state = loaded(fight({ ...dummy, hull: 3 }, [{ ...dummy, id: "e", hull: 50 }]));
    const { state: after, shots } = watch(state, 10);
    expect(shots.map(s => s.step)).toEqual([1, 2]);
    expect([after.enemy.hull, after.escorts![0]!.hull, after.weapons[0]!.volley]).toEqual([-1, 50, undefined]);
  });

  it("stops an enemy volley when its ship is destroyed, or yours is", () => {
    const broken = watch(primed(loaded(fight({ ...dummy, hull: 3, weapons: [claw] }, [{ ...dummy, id: "e" }]))), 10);
    // The wreck fired on step 1 and never gets its third shot off.
    expect(broken.shots.filter(s => s.by === "enemy").map(s => s.step)).toEqual([1]);
    const state = primed(fight({ ...dummy, weapons: [claw] }));
    state.hull = 4;
    const lost = watch(state, 10);
    expect(lost.state.outcome).toBe("lost");
    expect(lost.shots.map(s => s.step)).toEqual([1, 2]);
  });

  it("is no draw while the last shots are still on the way", () => {
    const state = loaded(fight({ ...dummy, hull: 8 }));
    state.ammo = 2;
    state.reactors[0]!.energy = 0;
    state.fuel = 0;
    const { state: after } = watch(state, 10);
    expect(after.outcome).toBe("won");
  });

  it("plays out the same from the same state", () => {
    const start = () => primed(loaded(fight({ ...dummy, evasion: 0.5, weapons: [claw] })));
    expect(watch(start(), 20)).toEqual(watch(start(), 20));
  });
});
