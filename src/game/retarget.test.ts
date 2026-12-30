import { describe, expect, it } from "vitest";
import { betaRun } from "../content/run";
import { applyBattleAction, createBattle, type Enemy } from "./battle";
import { buildShip } from "./ship";
import { stepVolleys } from "./volleys.testing";

const hull = { id: "test", name: "Test", description: "", maxHull: 20, grid: Array<string>(5).fill("########") };
const reactor = { ...betaRun.startingModules.reactors[0]!, energyPerSecond: 4, energyCap: 8, startingEnergy: 8 };
const gun = { ...betaRun.startingModules.weapons[0]!, damage: 2, shots: 3, cooldownSeconds: 100, trait: undefined };
const support = betaRun.laterActs![0]!.enemies.find(e => e.id === "corsair-support")!;
const carrier = support.weapons.find(w => w.launch)!;
const enemy: Enemy = { ...support, hull: 50, evasion: 0, shields: undefined, plating: 0, weapons: [support.weapons[0]!, carrier, carrier] };

/** One volley of two guns' worth of setup: gun A fires at drone 1 with the given drone hulls. */
function volley(first: number, second = 0, guns = 1) {
  const state = createBattle(buildShip(hull, [reactor, ...Array(guns).fill(gun)]), enemy, 12, { fuel: 50, ammo: 3 });
  state.enemy.weapons[1]!.droneHull = first;
  state.enemy.weapons[2]!.droneHull = second;
  let aimed = state;
  for (const { uid } of state.weapons) aimed = applyBattleAction(aimed, { type: "target", uid, aim: "drone", droneIndex: 1 });
  const w = aimed.weapons[0]!;
  w.charge = w.energyPerShot || w.cooldownSteps;
  const { state: after, events } = stepVolleys(aimed);
  const shots = events.flatMap(e => e.type === "shot" && e.by === "player" ? [[e.droneHit ? e.droneIndex : "hull", e.damage]] : []);
  return { before: aimed, after, shots };
}

describe("retargeting after a drone kill (T255)", () => {
  it.each([
    [2, [[1, 2], ["hull", 2], ["hull", 2]]],
    [4, [[1, 2], [1, 2], ["hull", 2]]],
    [6, [[1, 2], [1, 2], [1, 2]]],
    [8, [[1, 2], [1, 2], [1, 2]]],
  ])("sends the shots after the kill to the hull (drone hull %i)", (droneHull, expected) => {
    const { after, shots } = volley(droneHull);
    expect(shots).toEqual(expected);
    expect(after.enemy.hull).toBe(50 - 2 * shots.filter(s => s[0] === "hull").length);
    expect(after.weapons[0]!.targetDrone ?? false).toBe(droneHull > 6);
  });

  it("goes to another live drone before the hull, and keeps the killing shot's excess on the first", () => {
    const { after, shots } = volley(1, 2);
    expect(shots).toEqual([[1, 1], [2, 2], ["hull", 2]]);
    expect(after.enemy.hull).toBe(48);
  });

  it("moves other guns aimed at the dead drone and leaves their charge alone", () => {
    const { after } = volley(2, 8, 2);
    expect(after.weapons.map(w => [w.targetDrone, w.droneIndex])).toEqual([[true, 2], [true, 2]]);
    expect(after.weapons[1]!.charge).toBeLessThan(after.weapons[1]!.energyPerShot);
  });

  it("costs the same volley and cooldown whether or not it redirects", () => {
    const redirected = volley(2).after, stayed = volley(8).after;
    expect([redirected.ammo, redirected.weapons[0]!.charge]).toEqual([stayed.ammo, stayed.weapons[0]!.charge]);
  });
});
