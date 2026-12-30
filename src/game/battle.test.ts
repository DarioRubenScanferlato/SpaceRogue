import { betaRun, defaultRun } from "../content/run";
import { describe, expect, it } from "vitest";
import { enemies } from "../content/enemies";
import { portModules, startingModules } from "../content/modules";
import { port } from "../content/port";
import {
  applyBattleAction,
  createBattle,
  energyFlow,
  evasionOf,
  maxShield,
  powerUp,
  shieldPoints,
  stepBattle,
  enemyShotSeconds,
  outputRate,
  stepSeconds,
  type BattleEvent,
  type BattleState,
  type Enemy,
} from "./battle";
import { buildShip, jumpCost, type Module, type Ship } from "./ship";
import { stepVolleys } from "./volleys.testing";

/** The energy costs the sums below are worked out with, so that balancing the content doesn't move them. The reference Fission core gets 15 energy per fuel. */
const costs: Record<string, number> = {
  "pulse-laser": 3, "ion-cannon": 4, "rail-driver": 5, "twin-pulse": 4, "disruptor": 3, "needle-laser": 1,
  "siege-lance": 9, "plasma-thrower": 3, "ward-hammer": 4, "flash-boiler": 5, "cascade-beam": 3,
  "heavy-screen": 2, "flicker-screen": 2, "pip-screen": 2, "bastion-lattice": 2,
  "mirror-veil": 2, "siphon-screen": 3, "hardened-screen": 2,
  "vector-jets": 0.3, "combat-thrusters": 0.7, "feint-jets": 0.3, "micro-jets": 0.3,
  "targeting-array": 0.8, "damage-control": 0.2, "repair-gantry": 3, "ammo-fabricator": 3,
};

function fixedCost(module: Module): Module {
  if (module.type === "reactor" && module.id === "fission-core") return { ...module, startingEnergy: 6, secondsPerFuel: 5 };
  const cost = costs[module.id];
  if (cost === undefined) return module;
  if (module.type === "weapon") return { ...module, energyPerShot: cost };
  if (module.type === "shield") return { ...module, energyPerPoint: cost };
  if (module.type === "thrusters") return { ...module, upkeep: cost };
  if (module.type !== "utility" || !module.job) return module;
  return { ...module, job: "upkeep" in module.job ? { ...module.job, upkeep: cost } : { ...module.job, energy: cost } };
}

const everyModule: Module[] = [
  ...startingModules.reactors,
  ...startingModules.weapons,
  ...startingModules.cargoBays,
  ...portModules,
].map(fixedCost);

function moduleById(id: string): Module {
  const found = everyModule.find((module) => module.id === id);
  if (!found) throw new Error(`No module ${id}`);
  return found;
}

const design = { id: "test", name: "Test", description: "", maxHull: 20, grid: Array<string>(6).fill("########") };

/** uid 1 is the first module named, uid 2 the second, and so on. */
const shipWith = (...ids: string[]): Ship => buildShip(design, ids.map(moduleById));
const laserShip = () => shipWith("fission-core", "pulse-laser");

const dummy: Enemy = { id: "dummy", name: "Dummy", challenge: 1, hull: 100, drawing: ["#"], weapons: [], rewards: { credits: 0, fuel: 0 } };
const gun = (damage: number, cooldownSeconds: number, shots = 1) => ({ name: "Gun", damage, shots, cooldownSeconds });
/** Still armed, so a battle isn't called a draw while a test waits. */
const idle: Enemy = { ...dummy, weapons: [gun(1, 1000)] };

const start = (ship = laserShip(), enemy = dummy, fuel = 40, ammo = 0) => createBattle(ship, enemy, 1, { fuel, ammo });

function run(state: BattleState, seconds: number) {
  const events: (BattleEvent & { step: number })[] = [];
  let current = state;
  for (let i = 0; i < Math.round(seconds / stepSeconds); i++) {
    const after = stepBattle(current);
    current = after.state;
    events.push(...after.events.map((event) => ({ ...event, step: current.step })));
  }
  return { state: current, events };
}

const playerShots = (events: (BattleEvent & { step: number })[]) =>
  events.flatMap((event) => (event.type === "shot" && event.by === "player" ? [event] : []));
const allocate = (state: BattleState, uid: number, energyPerSecond: number) =>
  applyBattleAction(state, { type: "allocate", uid, energyPerSecond });
const weapon = (state: BattleState) => state.weapons[0]!;
/** The same battle with `total` shield points, filling the shields in order. */
function withPoints(state: BattleState, total: number): BattleState {
  let left = total;
  const shields = state.shields.map((shield) => {
    const points = Math.min(shield.capacity, left);
    left -= points;
    return { ...shield, points };
  });
  return { ...state, shields };
}
/** Isolate hit effects from the time needed to charge up before the hit. */
function charged(state: BattleState) {
  return { ...withPoints(state, Infinity), enemy: { ...state.enemy, shieldPoints: state.enemy.shields?.capacity ?? 0 } };
}
const reactor = (state: BattleState) => state.reactors[0]!;

describe("a battle's start", () => {
  it("has weapons uncharged and already given what they can use", () => {
    const state = start();
    expect(weapon(state)).toMatchObject({ charge: 0, allocation: 1 });
    expect(reactor(state)).toMatchObject({ energy: 6 });
  });

  it("starts each battle from the reactor's starting energy", () => {
    const after = run(start(), 5).state;
    expect(reactor(after).energy).toBeGreaterThan(6);
    expect(reactor(start()).energy).toBe(6);
  });

  it("applies upgrades and items", () => {
    const ship = laserShip();
    ship.installed[0]!.upgrades = 1;
    ship.items.push({ uid: 9, item: port.items.find(({ id }) => id === "overclocked-coils")! });
    const state = start(ship);
    expect(reactor(state)).toMatchObject({ energyPerSecond: 3.5, energyCap: 14 });
    expect(weapon(state)).toMatchObject({ cooldownSteps: 24, energyPerShot: 4.8 });
  });
});

describe("steps", () => {
  it("give the same battle for the same actions", () => {
    const fight = () => run(allocate(start(laserShip(), enemies[0]), 2, 0.5), 30);
    expect(fight()).toEqual(fight());
  });

  it("fire a weapon on the step its cooldown ends and not one before", () => {
    expect(playerShots(run(start(), 2.9).events)).toEqual([]);
    expect(playerShots(run(start(), 3).events).map((shot) => shot.step)).toEqual([30]);
    expect(playerShots(run(start(), 9).events).map((shot) => shot.step)).toEqual([30, 60, 90]);
  });

  it.each(["pulse-laser", "ion-cannon", "rail-driver"])("charge a %s in exactly its cooldown", (id) => {
    const state = start(shipWith("fission-core", id));
    const cooldown = weapon(state).cooldownSteps;
    expect(playerShots(run(state, (cooldown * 3) * stepSeconds).events).map((shot) => shot.step)).toEqual([
      cooldown, cooldown * 2, cooldown * 3,
    ]);
  });

  it("end the battle at exactly 0 hull, and not at 1", () => {
    expect(run(start(laserShip(), { ...dummy, hull: 3 }), 3).state.outcome).toBe("won");
    expect(run(start(laserShip(), { ...dummy, hull: 4 }), 3).state.outcome).toBeUndefined();
  });

  it("do nothing once the battle is over", () => {
    const over = run(start(laserShip(), { ...dummy, hull: 3 }), 3).state;
    expect(stepBattle(over)).toEqual({ state: over, events: [] });
    expect(() => allocate(over, 2, 0)).toThrow("over");
  });

  it("let the player's shot win a tie", () => {
    const ship = { ...laserShip(), hull: 1 };
    const tie = run(start(ship, { ...dummy, hull: 3, weapons: [gun(5, 3)] }), 3);
    expect(tie.state).toMatchObject({ outcome: "won", hull: 1 });
  });

  it("destroy a ship the enemy gets to first", () => {
    const ship = { ...laserShip(), hull: 2 };
    expect(run(start(ship, { ...dummy, weapons: [gun(2, 1)] }), 1).state.outcome).toBe("lost");
  });

  it("call it a draw when neither side can hurt the other", () => {
    expect(run(start(shipWith("fission-core")), 0.1).state.outcome).toBe("draw");
    expect(run(start(), 1).state.outcome).toBeUndefined();
  });
});

describe("energy", () => {
  it("is set in steps of 0.5 a second, up to what the weapon can use", () => {
    expect(() => allocate(start(), 2, 0.7)).toThrow("steps of 0.5");
    expect(() => allocate(start(), 2, -0.5)).toThrow("steps of 0.5");
    expect(() => allocate(start(), 2, 1.5)).toThrow("more than 1");
    expect(() => allocate(start(), 1, 0.5)).toThrow("can't be given energy");
  });

  it("can draw on stored power, then share generation and reduce demand when empty", () => {
    // Four lasers want 1 a second each, and the reactor makes 3.
    const ship = shipWith("fission-core", "pulse-laser", "pulse-laser", "pulse-laser", "pulse-laser");
    const state = start(ship);
    expect(state.weapons.map(({ allocation }) => allocation)).toEqual([1, 1, 1, 0]);
    const boosted = allocate(state, 5, 1);
    const empty = run(boosted, 6).state;
    expect(reactor(empty).energy).toBeCloseTo(0);
    expect(run(empty, 1).state.weapons.map(w => w.charge)).toEqual(Array(4).fill(expect.closeTo(0.75)));
    const reduced = allocate(empty, 5, 0.5);
    expect(() => allocate(reduced, 5, 1)).toThrow("Take energy from another module first");
    expect(weapon(allocate(allocate(state, 2, 0.5), 5, 0.5))).toMatchObject({ allocation: 0.5 });
  });

  it("charges a weapon more slowly when it gets less", () => {
    const half = allocate(start(), 2, 0.5);
    expect(playerShots(run(half, 6).events).map((shot) => shot.step)).toEqual([60]);
  });

  it("keeps a weapon's charge while it gets none", () => {
    const charged = run(start(), 2).state;
    const off = run(allocate(charged, 2, 0), 10);
    expect(playerShots(off.events)).toEqual([]);
    expect(weapon(off.state).charge).toBeCloseTo(2);
    expect(playerShots(run(allocate(off.state, 2, 1), 1).events)).toHaveLength(1);
  });

  it("is shared out in proportion when there isn't enough", () => {
    // No fuel, and a store of 1 against two lasers asking for 0.1 each a step.
    const state = start(shipWith("fission-core", "pulse-laser", "pulse-laser"), dummy, 0);
    const low = { ...state, reactors: [{ ...reactor(state), energy: 0.1 }] };
    const after = stepBattle(allocate(low, 3, 0.5)).state;
    expect(after.weapons[0]!.charge).toBeCloseTo(0.1 * (2 / 3));
    expect(after.weapons[1]!.charge).toBeCloseTo(0.1 * (1 / 3));
    expect(reactor(after).energy).toBeCloseTo(0);
  });

  it("fires with exactly enough stored, and not with one step too few", () => {
    const state = start(laserShip(), dummy, 0);
    const holding = (energy: number) => ({ ...state, reactors: [{ ...reactor(state), energy }] });
    expect(playerShots(run(holding(3), 6).events)).toHaveLength(1);
    expect(playerShots(run(holding(2.9), 6).events)).toEqual([]);
  });
});

describe("fuel", () => {
  // A Fission core makes 3 a second and gets 15 energy from a unit of fuel.
  it("is taken a unit at a time, as the reactor starts on it", () => {
    expect(run(start(), 0.1).state.fuel).toBe(39);
  });

  it("matches the energy made", () => {
    // 20 s of one laser makes 20 energy, plus 6 to fill the store to its cap: two units.
    const after = run(start(), 20).state;
    expect(reactor(after).energy).toBeCloseTo(12);
    expect(after.fuel).toBe(38);
  });

  it("isn't burnt while the store is full and nothing draws", () => {
    const full = run(allocate(start(), 2, 0), 10).state;
    expect(run(full, 30).state.fuel).toBe(full.fuel);
  });

  it("stops the reactor when there is none, and the store is still spent", () => {
    const after = run(start(laserShip(), dummy, 0), 30);
    expect(after.state.fuel).toBe(0);
    // 6 stored energy is two shots.
    expect(playerShots(after.events)).toHaveLength(2);
    expect(reactor(after.state).energy).toBeCloseTo(0);
  });
});

describe("the port's weapons", () => {
  const firing = (ids: string[], enemy: Enemy, seconds: number, ammo = 0, change?: (ship: Ship) => void) => {
    const ship = shipWith(...ids);
    change?.(ship);
    return run(charged(start(ship, enemy, 40, ammo)), seconds);
  };

  it("spend 1 ammo a shot and no energy with a Slug cannon", () => {
    const one = firing(["fission-core", "slug-cannon"], idle, 8, 1);
    expect(playerShots(one.events)).toHaveLength(1);
    expect(one.state.ammo).toBe(0);
    expect(() => allocate(one.state, 2, 0.5)).toThrow("needs no energy");
  });

  it("hold a Slug cannon's shot with no ammo", () => {
    const none = firing(["fission-core", "slug-cannon"], idle, 8, 0);
    expect(playerShots(none.events)).toEqual([]);
    expect(none.state.ammo).toBe(0);
  });

  it("add a Slug cannon's bonus below half hull, and not at half", () => {
    const shots = playerShots(firing(["fission-core", "slug-cannon"], { ...dummy, hull: 22 }, 12, 3).events);
    // 22, then 16, then 10: the third shot lands below half.
    expect(shots.map((shot) => shot.damage)).toEqual([6, 6, 9]);
    const atHalf = playerShots(firing(["fission-core", "slug-cannon"], { ...dummy, hull: 12 }, 8, 2).events);
    expect(atHalf.map((shot) => shot.damage)).toEqual([6, 6]);
  });

  it("add a Flechette rack's bonus once the target has no shield points", () => {
    const damage = (enemy: Enemy) =>
      playerShots(firing(["fission-core", "flechette-rack"], enemy, 4.5, 1).events).map((shot) => shot.damage);
    expect(damage(dummy)).toEqual([2, 2, 2, 2]);
    // One point is enough to hold the bonus back, until a shot takes it away.
    expect(damage({ ...dummy, shields: { capacity: 1, restoreSeconds: 100 } })).toEqual([1, 2, 2, 2]);
  });

  /** One Disruptor volley: 3 damage at 3 seconds. */
  const disrupted = (points: number, seconds = 3.5) =>
    firing(["fission-core", "disruptor"], { ...idle, shields: { capacity: points, restoreSeconds: 1 } }, seconds);

  it("strip 2 shield points with 1 of a Disruptor's 3 damage, and put the other 2 on the hull", () => {
    const { state, events } = disrupted(2);
    expect([state.enemy.shieldPoints, state.enemy.hull]).toEqual([0, 98]);
    expect(playerShots(events).map(({ damage, absorbed }) => [damage, absorbed])).toEqual([[4, 2]]);
  });

  it("spend a whole point of a Disruptor's damage on a single shield point", () => {
    const { state } = disrupted(1);
    expect([state.enemy.shieldPoints, state.enemy.hull]).toEqual([0, 98]);
  });

  it("take twice a Disruptor's damage off shields that outlast it", () => {
    const { state } = disrupted(8);
    expect([state.enemy.shieldPoints, state.enemy.hull]).toEqual([2, 100]);
  });

  it("stop emptied shields restoring for 5 seconds after a Disruptor", () => {
    // Emptied at 3 s. A point takes 1 s, and none is counted until 8 s. The Disruptor is switched
    // off after its first shot, so no later one takes the point straight back off.
    const off = allocate(disrupted(2).state, 2, 0);
    expect(run(off, 5.4).state.enemy.shieldPoints).toBe(0);
    expect(run(off, 5.5).state.enemy.shieldPoints).toBe(1);
  });

  it("dodge with Drift fins for no energy, on top of Vector jets", () => {
    const fins = start(shipWith("fission-core", "pulse-laser", "drift-fins"));
    expect(evasionOf(fins)).toBe(0.1);
    expect(fins.devices).toEqual([]);
    // Powered thrusters count once the first step has paid for them.
    expect(evasionOf(run(start(shipWith("fission-core", "drift-fins", "vector-jets")), 0.1).state)).toBeCloseTo(0.35);
  });

  it("set the enemy burning with a Plasma thrower", () => {
    const { state } = firing(["fission-core", "plasma-thrower"], idle, 3);
    expect([state.enemy.hull, state.enemy.heat]).toEqual([99, 1]);
  });

  it("go through shields with a Spike driver", () => {
    const shielded = { ...idle, shields: { capacity: 5, restoreSeconds: 100 } };
    const { state } = firing(["fission-core", "spike-driver"], shielded, 4, 1);
    expect([state.enemy.shieldPoints, state.enemy.hull]).toEqual([5, 96]);
  });

  const damages = (ids: string[], enemy: Enemy, seconds: number) =>
    playerShots(firing(ids, enemy, seconds).events).map((shot) => shot.damage);

  it("add to a Ward hammer for each shield point held, up to 6", () => {
    expect(damages(["fission-core", "ward-hammer"], idle, 4)).toEqual([2]);
    expect(damages(["fission-core", "ward-hammer", "deflector-screen"], idle, 4)).toEqual([4]);
    expect(damages(["fission-core", "ward-hammer", "heavy-screen", "heavy-screen"], idle, 4)).toEqual([8]);
  });

  it("add to a Flash boiler for each Overheat stack on the enemy", () => {
    const state = start(shipWith("fission-core", "flash-boiler"), idle);
    const burning = { ...state, enemy: { ...state.enemy, heat: 7, heatWait: 10 } };
    expect(playerShots(run(burning, 5).events).map((shot) => shot.damage)).toEqual([6]);
  });

  it("add 3 damage to every third shot with a Rhythm counter", () => {
    expect(damages(["fission-core", "pulse-laser", "rhythm-counter"], idle, 18)).toEqual([3, 3, 6, 3, 3, 6]);
  });

  it("add a stack to burning weapons with a Kindling injector", () => {
    const { state } = firing(["fission-core", "plasma-thrower", "kindling-injector"], idle, 3);
    expect(state.enemy.heat).toBe(2);
  });

  it("grow shields with an amplifier, and a lattice with every other shield", () => {
    const cap = (...ids: string[]) => maxShield(start(shipWith("fission-core", ...ids)));
    expect(cap("deflector-screen", "shield-amplifier")).toBe(3);
    expect(cap("bastion-lattice")).toBe(2);
    expect(cap("bastion-lattice", "deflector-screen")).toBe(5);
  });

  it("give Micro-jets evasion for each one-cell module, at most 24%", () => {
    const evasion = (...ids: string[]) =>
      evasionOf(run(start(shipWith("fission-core", ...ids)), 0.1).state);
    expect(evasion("micro-jets")).toBeCloseTo(0.08);
    expect(evasion("micro-jets", "pip-screen", "needle-laser")).toBeCloseTo(0.24);
    expect(evasion("micro-jets", "pip-screen", "needle-laser", "drift-fins")).toBeCloseTo(0.34);
  });

  /** A battle where the enemy has already brought the hull down to `hull`. */
  const hurt = (ids: string[], hull: number, fuel = 40) => ({ ...start(shipWith(...ids), idle, fuel), hull });

  it("never restore an Ablative shell", () => {
    const state = start(shipWith("fission-core", "ablative-shell"), idle);
    expect(shieldPoints(state)).toBe(4);
    expect(shieldPoints(run(withPoints(state, 0), 60).state)).toBe(0);
  });

  it("restore an Idle-charge screen only while the store is full", () => {
    const state = start(shipWith("fission-core", "idle-charge-screen"), idle);
    const empty = withPoints(state, 0);
    const full = { ...empty, reactors: [{ ...reactor(empty), energy: reactor(empty).energyCap }] };
    expect(shieldPoints(run(full, 2).state)).toBe(1);
    const drained = { ...empty, fuel: 0, reactors: [{ ...reactor(empty), energy: 0 }] };
    expect(shieldPoints(run(drained, 30).state)).toBe(0);
  });

  it("restore a Fuel-fed barrier at 1 fuel for 2 points, and not without fuel", () => {
    const after = (fuel: number) => {
      const state = start(shipWith("fission-core", "fuel-fed-barrier"), idle, fuel);
      // Nothing else draws, so only the barrier's fuel is spent once the store is full.
      const full = { ...withPoints(state, 0), reactors: [{ ...reactor(state), energy: reactor(state).energyCap }] };
      const { state: end } = run(full, 8);
      return [shieldPoints(end), fuel - end.fuel];
    };
    expect(after(10)).toEqual([2, 1]);
    expect(after(0)).toEqual([0, 0]);
  });

  it("raise an Emergency bubble once, below half hull and not at half", () => {
    const at = (hull: number) => run(hurt(["fission-core", "emergency-bubble"], hull), 0.1).state;
    expect(shieldPoints(at(10))).toBe(0);
    expect(shieldPoints(at(9))).toBe(5);
    expect(shieldPoints(run(withPoints(at(9), 0), 5).state)).toBe(0);
  });

  it("vent at a third of the hull with 3 fuel, and not with 2", () => {
    const at = (hull: number, fuel: number) => {
      const state = hurt(["fission-core", "emergency-vent"], hull, fuel);
      const empty = { ...state, reactors: [{ ...reactor(state), energy: 0 }] };
      const { state: end } = run(empty, 0.1);
      return [end.vent === undefined, reactor(end).energy > 5];
    };
    expect(at(6, 10)).toEqual([true, true]);
    expect(at(7, 10)).toEqual([false, false]);
    expect(at(6, 2)).toEqual([false, false]);
  });

  it("dodge with an Afterburner for 8 seconds, for 1 fuel at the start", () => {
    const state = start(shipWith("fission-core", "afterburner"), idle, 10);
    expect(state.fuel).toBe(9);
    expect(evasionOf(run(state, 8).state)).toBe(0.5);
    expect(evasionOf(run(state, 8.1).state)).toBe(0);
    expect(evasionOf(start(shipWith("fission-core", "afterburner"), idle, 0))).toBe(0);
  });

  it("keep Fuel-injected thrusters going at 1 fuel every 8 seconds, while there is fuel", () => {
    const stocked = start(shipWith("fission-core", "fuel-injected-thrusters"), idle, 2);
    // A full store keeps the reactor from burning any of it.
    const state = { ...stocked, reactors: [{ ...reactor(stocked), energy: reactor(stocked).energyCap }] };
    const at = (seconds: number) => run(state, seconds).state;
    expect([at(0.1).fuel, evasionOf(at(0.1))]).toEqual([1, 0.3]);
    expect([at(8.1).fuel, evasionOf(at(8.1))]).toEqual([0, 0.3]);
    expect(evasionOf(at(16.1))).toBe(0);
  });

  it("add 2 to the next shot after Feint jets see a miss, once", () => {
    const state = start(shipWith("fission-core", "pulse-laser", "feint-jets"), idle);
    const shots = playerShots(run({ ...state, feint: 2 }, 6).events).map((shot) => shot.damage);
    expect(shots).toEqual([5, 3]);
    // Every enemy shot is a chance to miss, so over many of them one does and the feint is set.
    const dodging = start(shipWith("fission-core", "feint-jets"), { ...dummy, weapons: [gun(1, 1)] });
    const { events } = run(dodging, 15);
    const missed = events.find((event) => event.type === "shot" && event.missed);
    expect(missed && run(dodging, missed.step * stepSeconds).state.feint).toBe(2);
  });

  it("add 1 damage with a Targeting array while its upkeep is paid", () => {
    expect(damages(["fission-core", "pulse-laser", "targeting-array"], idle, 3)).toEqual([4]);
    const off = allocate(start(shipWith("fission-core", "pulse-laser", "targeting-array"), idle), 3, 0);
    expect(playerShots(run(off, 3).events).map((shot) => shot.damage)).toEqual([3]);
  });

  it("remove an extra stack each tick with Damage control", () => {
    const burnt = (...ids: string[]) => {
      const state = start(shipWith("fission-core", ...ids), idle);
      return run({ ...state, heat: 2, heatWait: 10 }, 10).state.hull;
    };
    expect(burnt()).toBe(17);
    expect(burnt("damage-control")).toBe(18);
  });

  it("restore up to 4 hull a battle with a Repair gantry", () => {
    const after = (hull: number, seconds: number) =>
      run(hurt(["fission-core", "repair-gantry"], hull), seconds).state.hull;
    expect(after(10, 8.1)).toBe(11);
    expect(after(10, 60)).toBe(14);
    expect(after(20, 30)).toBe(20);
  });

  it("can stop and restart an Ammo fabricator with the slider", () => {
    const state = start(shipWith("fission-core", "cargo-pod", "ammo-fabricator"), idle);
    const off = run(allocate(state, 3, 0), 7).state;
    expect(off.ammo).toBe(0);
    expect(run(allocate(off, 3, 0.5), 6).state.ammo).toBe(1);
  });

  it("make ammo with a fabricator until the cargo is full", () => {
    // A Cargo pod holds 45, so 40 fuel leaves room for 5 and no more.
    const ship = shipWith("fission-core", "cargo-pod", "ammo-fabricator");
    const made = (fuel: number) => run(start(ship, idle, fuel), 90).state.ammo;
    expect(made(43)).toBe(2);
    expect(made(45)).toBe(0);
  });

  it("add Tungsten slugs to ammo weapons", () => {
    const slugs = firing(["fission-core", "slug-cannon"], dummy, 4, 1, (ship) => {
      ship.items.push({ uid: 9, item: port.items.find(({ id }) => id === "tungsten-slugs")! });
    });
    expect(playerShots(slugs.events).map((shot) => shot.damage)).toEqual([7]);
  });

  it("fire a third Twin pulse shot only while the store is full", () => {
    // The store starts at 6 of 12 and isn't full until after the first volley.
    const stocked = firing(["fission-core", "twin-pulse"], dummy, 6.5);
    expect(playerShots(stocked.events).map((shot) => shot.step)).toEqual([30, 31, 60, 61, 62]);
    const starved = run(start(shipWith("fission-core", "twin-pulse"), idle, 0), 9);
    expect(playerShots(starved.events)).toHaveLength(2);
  });

  it("pay for a volley once, however many shots it has", () => {
    // No fuel and a full store of 6: one Twin pulse volley leaves 6 less its cost.
    const state = start(shipWith("fission-core", "twin-pulse"), idle, 0);
    const { energyPerShot } = weapon(state);
    const begun = run(state, 3);
    expect(reactor(begun.state).energy).toBeCloseTo(6 - energyPerShot);
    // The second shot follows a step later, for nothing more.
    const done = run(begun.state, 0.1);
    expect(playerShots([...begun.events, ...done.events])).toHaveLength(2);
  });

  it("ramp a Cascade beam to 5 damage, and start again when it loses power", () => {
    const beam = firing(["fission-core", "cascade-beam"], dummy, 18);
    expect(playerShots(beam.events).map((shot) => shot.damage)).toEqual([1, 2, 3, 4, 5, 5]);
    const cut = allocate(allocate(beam.state, 2, 0), 2, 1);
    expect(playerShots(run(cut, 3).events).map((shot) => shot.damage)).toEqual([1]);
  });
});

describe("the Scrap skiff", () => {
  it("is beaten by each starting weapon, at a cost in hull and fuel", () => {
    for (const { id } of startingModules.weapons) {
      const { state } = run(start(shipWith("fission-core", id), enemies[0]), 60);
      expect(state.outcome, id).toBe("won");
      expect(state.hull, id).toBeLessThan(20);
      expect(state.fuel, id).toBeLessThan(40);
    }
  });
});

describe("shields", () => {
  const shielded = () => shipWith("fission-core", "pulse-laser", "deflector-screen");
  const shield = (state: BattleState) => state.shields[0]!;
  const hit = (damage: number) => ({ ...dummy, weapons: [gun(damage, 1)] });
  /** A battle with a point missing and no weapon drawing, so only the shield uses energy. */
  const damaged = (stored: number, fuel: number) => {
    const state = allocate(start(shielded(), idle, fuel), 2, 0);
    return { ...withPoints(state, 1), reactors: [{ ...reactor(state), energy: stored }] };
  };

  it("start empty, with energy set aside once the weapons have theirs", () => {
    const state = start(shielded());
    expect(shieldPoints(state)).toBe(0);
    expect(weapon(state).allocation).toBe(1);
    expect(shield(state)).toMatchObject({ allocation: 1, charge: 0 });
  });

  it("fills the first point in six seconds at half power and preserves progress while off", () => {
    const half = allocate(start(shielded(), idle), 3, 0.5);
    const paused = allocate(run(half, 5.9).state, 3, 0);
    const held = run(paused, 2).state;
    expect(shieldPoints(held)).toBe(0);
    expect(shield(held).charge).toBeCloseTo(2.95);
    expect(shieldPoints(run(allocate(held, 3, 0.5), 0.1).state)).toBe(1);
  });

  it("take a hit first, and pass the rest of a larger one to the hull", () => {
    const after = run(charged(start(shielded(), hit(5))), 1);
    expect(shieldPoints(after.state)).toBe(0);
    expect(after.state.hull).toBe(17);
    expect(after.events).toContainEqual(expect.objectContaining({ by: "enemy", damage: 5, absorbed: 2 }));
  });

  it("leave the hull alone when a hit is exactly their size", () => {
    const after = run(charged(start(shielded(), hit(2))), 1).state;
    expect([shieldPoints(after), after.hull]).toEqual([0, 20]);
  });

  it("restore a point after its cooldown with exactly enough energy", () => {
    expect(shieldPoints(run(damaged(3, 0), 2.9).state)).toBe(1);
    const after = run(damaged(3, 0), 3).state;
    expect(shieldPoints(after)).toBe(2);
    expect(shield(after).charge).toBe(0);
    expect(reactor(after).energy).toBeCloseTo(0);
  });

  it("don't restore with less than a point's energy", () => {
    const after = run(damaged(2.99, 0), 60).state;
    expect(shieldPoints(after)).toBe(1);
    expect(shield(after).charge).toBeCloseTo(2.99);
  });

  it("draw nothing while full or switched off", () => {
    const full = withPoints(damaged(2, 0), 2);
    expect(reactor(run(full, 20).state).energy).toBe(2);
    const off = allocate(damaged(2, 0), 3, 0);
    expect(shieldPoints(run(off, 20).state)).toBe(1);
  });

  it("keep their own points, and only the one with points missing charges", () => {
    const state = allocate(start(shipWith("fission-core", "deflector-screen", "deflector-screen"), idle), 2, 0.5);
    expect(maxShield(state)).toBe(4);
    const oneMissing = run(withPoints(state, 3), 2).state;
    expect(oneMissing.shields.map(({ charge }) => charge > 0)).toEqual([false, true]);
    const twoMissing = run(withPoints(state, 2), 4).state;
    expect(twoMissing.shields.map(({ points }) => points)).toEqual([2, 1]);
  });

  it("pass excess damage to the next active shield in seeded order", () => {
    const after = run(charged(start(shipWith("fission-core", "deflector-screen", "deflector-screen"), hit(3))), 1).state;
    expect([after.shields.map(({ points }) => points), after.hull]).toEqual([[0, 1], 20]);
  });

  it("hold one more point when upgraded", () => {
    const ship = shielded();
    ship.installed.find(({ module }) => module.type === "shield")!.upgrades = 1;
    expect(maxShield(start(ship))).toBe(3);
  });

  it("can use stored energy for a shield even when weapons take all generation", () => {
    const state = start(shipWith("fission-core", "pulse-laser", "pulse-laser", "pulse-laser", "deflector-screen"));
    expect(state.shields[0]!.allocation).toBe(0);
    expect(allocate(state, 5, 0.5).shields[0]!.allocation).toBe(0.5);
    expect(allocate(allocate(state, 2, 0.5), 5, 0.5).shields[0]!.allocation).toBe(0.5);
  });
});

describe("thrusters", () => {
  const nimble = () => shipWith("fission-core", "pulse-laser", "vector-jets");
  const drive = (state: BattleState) => state.devices[0]!;
  const shooter = { ...dummy, weapons: [gun(1, 0.1)] };
  const enemyShots = (events: BattleEvent[]) => events.flatMap((event) => (event.type === "shot" && event.by === "enemy" ? [event] : []));
  /** Hull to spare for thousands of shots. */
  const tough = (state: BattleState) => ({ ...state, hull: 10_000 });

  it("are given their upkeep, rounded up to a setting, and drain only the upkeep", () => {
    const state = start(nimble(), idle, 0);
    expect(drive(state)).toMatchObject({ allocation: 0.5, running: false });
    const quiet = { ...allocate(state, 2, 0), reactors: [{ ...reactor(state), energy: 6 }] };
    const after = run(quiet, 10).state;
    expect(drive(after).running).toBe(true);
    expect(reactor(after).energy).toBeCloseTo(3);
  });

  it("stop when the stored energy runs out, and start again when it recovers", () => {
    const state = allocate(start(nimble(), idle, 0), 2, 0);
    const low = { ...state, reactors: [{ ...reactor(state), energy: 0.3 }] };
    expect(drive(run(low, 1).state).running).toBe(true);
    const out = run(low, 1.1).state;
    expect(drive(out).running).toBe(false);
    expect(drive(run({ ...out, fuel: 5 }, 0.1).state).running).toBe(true);
  });

  it("don't work on less than their upkeep, or switched off", () => {
    const state = allocate(start(nimble()), 3, 0);
    expect(drive(run(state, 1).state).running).toBe(false);
    expect(evasionOf(run(state, 1).state)).toBe(0);
  });

  it("make some shots miss, about as often as their evasion, the same way each time", () => {
    const battle = tough(start(nimble(), shooter, 1000));
    const { state, events } = run(battle, 200);
    const shots = enemyShots(events);
    const missed = shots.filter((shot) => shot.missed).length;
    expect(missed / shots.length).toBeGreaterThan(0.2);
    expect(missed / shots.length).toBeLessThan(0.3);
    expect(10_000 - state.hull).toBe(shots.length - missed);
    expect(run(battle, 200).state).toEqual(state);
  });

  it("never give more than 60% evasion together", () => {
    const state = run(start(shipWith("fission-core", "vector-jets", "vector-jets", "vector-jets"), idle), 0.1).state;
    expect(state.devices.every(({ running }) => running)).toBe(true);
    expect(evasionOf(state)).toBe(0.6);
  });

  it("dodge more when upgraded", () => {
    const ship = nimble();
    ship.installed.find(({ module }) => module.type === "thrusters")!.upgrades = 1;
    expect(drive(start(ship)).evasion).toBe(0.36);
  });

  it("leave battles without them off the generator", () => {
    const state = start(laserShip(), shooter);
    expect(run(state, 5).state.rngState).toBe(state.rngState);
  });
});


/** The gun fires once, at 1 s, so what follows is only what that shot left behind. */
const once = (shot: { damage: number; overheat?: number; piercing?: boolean; shots?: number }): Enemy => ({
  ...dummy,
  weapons: [{ name: "Gun", shots: 1, cooldownSeconds: 1, ...shot }],
});
/** A battle against it in which it can't fire a second time. */
function afterOneShot(state: BattleState): BattleState {
  const after = run(state, 1).state;
  return { ...after, enemy: { ...after.enemy, weapons: after.enemy.weapons.map((gun) => ({ ...gun, cooldownSteps: 100_000 })) } };
}
const burns = (events: (BattleEvent & { step: number })[]) =>
  events.flatMap((event) => (event.type === "overheat" ? [event] : []));

describe("overheat", () => {
  it("ticks each second and removes one stack after dealing damage", () => {
    const state = afterOneShot(start(laserShip(), once({ damage: 1, overheat: 3 })));
    expect(state.hull).toBe(19);
    const after = run(state, 10);
    expect(burns(after.events).map((event) => [event.step, event.damage])).toEqual([[20, 3], [30, 2], [40, 1]]);
    expect(after.state.hull).toBe(13);
    expect(after.state.heat).toBe(0);
  });

  it("adds stacks between ticks without delaying the next tick", () => {
    const state = start(laserShip(), once({ damage: 1, overheat: 2 }));
    state.heat = 2;
    state.heatWait = 5;
    const after = run(state, 1.5);
    expect(burns(after.events).map(e => [e.step, e.damage])).toEqual([[5, 2], [15, 3]]);
  });

  it("resolves lethal heat before a simultaneous shot", () => {
    const state = start(laserShip(), once({ damage: 30 }));
    Object.assign(state.enemy, { heat: 3, heatWait: 10, hull: 2 });
    const after = run(state, 1).state;
    expect([after.outcome, after.enemy.heat, after.hull]).toEqual(["won", 0, 20]);
  });

  it("shares one clock", () => {
    const state = afterOneShot(start(laserShip(), once({ damage: 1, overheat: 2 })));
    expect(burns(run(state, 2).events).map((event) => event.damage)).toEqual([2, 1]);
  });

  it("doesn't catch while the target has a shield point after the shot", () => {
    const ship = shipWith("fission-core", "pulse-laser", "deflector-screen");
    const state = afterOneShot(charged(start(ship, once({ damage: 1, overheat: 1 }))));
    expect(shieldPoints(state)).toBe(1);
    expect(state.heat).toBe(0);
  });

  it("catches from the shot that takes the last shield point, and then ignores shields", () => {
    const ship = shipWith("fission-core", "pulse-laser", "deflector-screen");
    const state = afterOneShot(charged(start(ship, once({ damage: 2, overheat: 1 }))));
    expect(state.heat).toBe(1);
    const after = run(withPoints(state, 2), 6);
    expect(shieldPoints(after.state)).toBe(2);
    expect(after.state.hull).toBe(19);
  });

  it("can finish a ship, and stops when the battle ends", () => {
    const state = afterOneShot(start(laserShip(), once({ damage: 1, overheat: 1 })));
    const after = run({ ...state, hull: 1 }, 10);
    expect(after.state.outcome).toBe("lost");
    expect(burns(after.events)).toHaveLength(1);
    expect(start(laserShip(), dummy).heat).toBe(0);
  });

  it("works on the enemy too", () => {
    const state = start(laserShip(), { ...idle, plating: 2 });
    const after = run({ ...state, weapons: [{ ...weapon(state), overheat: 1 }] }, 5);
    expect(burns(after.events).map((event) => [event.on, event.damage])).toEqual([["enemy", 1]]);
  });
});

describe("plating", () => {
  const plated = { ...idle, plating: 1 };
  const firstShot = (ship: Ship, enemy: Enemy) => playerShots(run(start(ship, enemy), 8).events)[0]!.damage;

  it("takes 1 off a big shot", () => {
    expect(firstShot(shipWith("fission-core", "rail-driver"), plated)).toBe(7);
  });

  it("never takes a shot below 1", () => {
    const state = start(laserShip(), plated);
    const small = { ...state, weapons: [{ ...weapon(state), damage: 1 }] };
    expect(playerShots(run(small, 3).events)[0]!.damage).toBe(1);
  });

  it("applies to what gets past the shields, and not to what they take", () => {
    const state = charged(start(laserShip(), { ...plated, shields: { capacity: 2, restoreSeconds: 100 } }));
    const after = run(state, 3);
    // 3 damage: 2 to the shields, and the 1 that is left can't go below 1.
    expect(after.state.enemy.hull).toBe(99);
    expect(after.state.enemy.shieldPoints).toBe(0);
  });
});

describe("piercing", () => {
  const screened = { ...idle, plating: 1, shields: { capacity: 2, restoreSeconds: 100 } };

  it("leaves shields untouched, and plating still applies", () => {
    const state = charged(start(laserShip(), screened));
    const after = run({ ...state, weapons: [{ ...weapon(state), piercing: true }] }, 3);
    expect(after.state.enemy.shieldPoints).toBe(2);
    expect(after.state.enemy.hull).toBe(98);
  });

  it("skips the player's shields", () => {
    const ship = shipWith("fission-core", "pulse-laser", "deflector-screen");
    const after = run(charged(start(ship, once({ damage: 2, piercing: true }))), 1).state;
    expect(shieldPoints(after)).toBe(2);
    expect(after.hull).toBe(18);
  });
});

describe("enemy shields and evasion", () => {
  it("restore a point after their cooldown and not a step before", () => {
    const state = start(laserShip(), { ...idle, shields: { capacity: 3, restoreSeconds: 8 } });
    const hurt = { ...state, weapons: [], enemy: { ...state.enemy, shieldPoints: 2 } };
    expect(run(hurt, 7.9).state.enemy.shieldPoints).toBe(2);
    expect(run(hurt, 8).state.enemy.shieldPoints).toBe(3);
  });

  it("make some shots miss, the same ones for the same seed", () => {
    const enemy = { ...idle, hull: 10_000, evasion: 0.2 };
    const shots = () => playerShots(run(createBattle(laserShip(), enemy, 7, { fuel: 500, ammo: 0 }), 600).events);
    const missed = shots().filter((shot) => shot.missed).length / shots().length;
    expect(missed).toBeGreaterThan(0.1);
    expect(missed).toBeLessThan(0.3);
    expect(shots()).toEqual(shots());
  });
});

describe("a reactor's balance", () => {
  const flow = (state: BattleState) => energyFlow(state, reactor(state));

  it("is what it makes less what each module draws", () => {
    const state = start(shipWith("fission-core", "pulse-laser", "vector-jets"));
    expect(flow(state)).toMatchObject({ produced: 3, net: 3 - 1 - 0.3 });
    expect(flow(state).users.map((user) => [user.name, user.rate])).toEqual([["Pulse laser", 1], ["Vector jets", 0.3]]);
  });

  it("counts a weapon at the speed it can charge, not the energy set aside", () => {
    const state = start(shipWith("fission-core", "ion-cannon"));
    expect(weapon(state).allocation).toBe(1);
    expect(flow(state).users[0]!.rate).toBeCloseTo(0.8);
  });

  it("counts a shield only while it is restoring", () => {
    const state = start(shipWith("fission-core", "pulse-laser", "deflector-screen"));
    expect(flow(withPoints(state, 2)).users[1]!.rate).toBe(0);
    expect(flow(withPoints(state, 1)).users[1]!.rate).toBeGreaterThan(0);
  });

  it("has nothing coming in with no fuel left", () => {
    expect(flow(start(laserShip(), dummy, 0))).toMatchObject({ produced: 0, net: -1 });
  });
});

describe("two reactors", () => {
  /** uid 1 and 2 are reactors, 3 and 4 lasers. The second laser is plugged into `chosen`. */
  const twin = (chosen?: number): Ship => {
    const ship = shipWith("fission-core", "lean-burner", "pulse-laser", "pulse-laser");
    return { ...ship, installed: ship.installed.map((owned) => (owned.uid === 4 ? { ...owned, reactorUid: chosen } : owned)) };
  };
  const plugs = (ship: Ship) => powerUp(ship).weapons.map((weapon) => weapon.reactorUid);

  it("share the modules out unless the player chose", () => {
    expect(plugs(twin())).toEqual([1, 2]);
    expect(plugs(twin(1))).toEqual([1, 1]);
  });

  it("ignore a choice of a reactor that isn't there", () => {
    expect(plugs(twin(9))).toEqual([1, 2]);
  });

  it("can't lend an empty one their spare energy", () => {
    const state = start(twin(), idle, 0);
    const drained = { ...state, reactors: state.reactors.map((one) => (one.uid === 2 ? { ...one, energy: 0 } : one)) };
    const after = run(drained, 2).state;
    expect(after.weapons[0]!.charge).toBeGreaterThan(0);
    expect(after.weapons[1]!.charge).toBe(0);
    expect(after.reactors[0]!.energy).toBeGreaterThan(0);
  });
});

describe("an Ammo magazine", () => {
  const firstShot = (ammo: number, ...modules: string[]) =>
    playerShots(run(start(shipWith("fission-core", "slug-cannon", ...modules), idle, 40, ammo), 6).events)[0]?.step;

  it("speeds up kinetic weapons while it holds 10 ammo, and not with one less", () => {
    expect(firstShot(10)).toBe(40);
    expect(firstShot(10, "ammo-magazine")).toBe(36);
    expect(firstShot(9, "ammo-magazine")).toBe(40);
  });
});

describe("shields with a rule of their own", () => {
  const from = (weapon: ReturnType<typeof gun> & { piercing?: boolean; breaker?: boolean }) => ({ ...dummy, weapons: [weapon] });
  const points = (state: BattleState) => state.shields.map((shield) => shield.points);
  const firstShot = (ids: string[], enemy: Enemy) => run(charged(start(shipWith("fission-core", ...ids), enemy)), 1);

  it("make a Mirror veil hurt the attacker when it stops a whole shot, past shields and plating", () => {
    const armoured = { ...from(gun(2, 1)), plating: 5, shields: { capacity: 3, restoreSeconds: 100 } };
    const { state, events } = firstShot(["mirror-veil"], armoured);
    expect([points(state), state.hull, state.enemy.hull, state.enemy.shieldPoints]).toEqual([[0], 20, 99, 3]);
    expect(events).toContainEqual(expect.objectContaining({ by: "player", name: "Mirror veil", damage: 1 }));
  });

  it("don't mirror a shot that gets through, or one another shield shared", () => {
    expect(firstShot(["mirror-veil"], from(gun(3, 1))).state.enemy.hull).toBe(100);
    expect(firstShot(["pip-screen", "mirror-veil"], from(gun(2, 1))).state.enemy.hull).toBe(100);
  });

  it("win the battle when the mirrored damage is the last", () => {
    const state = charged(start(shipWith("fission-core", "mirror-veil"), { ...from(gun(1, 1, 2)), hull: 1 }));
    const after = run(state, 1);
    expect(after.state.outcome).toBe("won");
    expect(after.events.filter((event) => event.type === "shot" && event.by === "enemy")).toHaveLength(1);
  });

  it("pay a Siphon screen's energy back for each damage it stops, up to the store", () => {
    const state = charged(start(shipWith("fission-core", "siphon-screen"), from(gun(2, 1))));
    const at = (energy: number) => run({ ...state, fuel: 0, reactors: [{ ...reactor(state), energy, fuelLeft: 0 }] }, 1).state;
    expect(reactor(at(1)).energy).toBeCloseTo(3);
    expect(reactor(at(reactor(state).energyCap - 1)).energy).toBeCloseTo(reactor(state).energyCap);
  });

  it("stop piercing shots with a Hardened screen, and take breaker shots as normal", () => {
    const pierced = firstShot(["deflector-screen", "hardened-screen"], from({ ...gun(2, 1), piercing: true })).state;
    expect([points(pierced), pierced.hull]).toEqual([[2, 1], 20]);
    const broken = firstShot(["hardened-screen"], from({ ...gun(2, 1), breaker: true })).state;
    expect([points(broken), broken.hull]).toEqual([[1], 20]);
  });
});

describe("sharing energy as a fight starts", () => {
  const core = { ...moduleById("fission-core"), energyPerSecond: 3 } as Module;
  const weapon = (name: string, perSecond: number) =>
    ({ ...moduleById("pulse-laser"), name, energyPerShot: perSecond * 2, cooldownSeconds: 2 }) as Module;
  const shield = { ...moduleById("deflector-screen"), energyPerPoint: 5, restoreSeconds: 10 } as Module;
  const given = (modules: Module[], seed = 1) => {
    const state = createBattle(buildShip(design, modules), idle, seed, { fuel: 40, ammo: 0 });
    return [...state.weapons, ...state.shields].map(({ name, allocation }) => [name, allocation]);
  };

  it("lets a single weapon exceed generation until its reactor runs dry", () => {
    const ship = buildShip(design, [core, weapon("Big", 4)]);
    const state = allocate(start(ship, idle), 2, 4);
    expect(run(state, 1).state.weapons[0]!.charge).toBeCloseTo(4);
    const empty = run(state, 6).state;
    expect(reactor(empty).energy).toBeCloseTo(0);
    expect(run(empty, 1).state.weapons[0]!.charge).toBeCloseTo(3);
    const recovering = run(allocate(empty, 2, 2), 1).state;
    expect(allocate(recovering, 2, 4).weapons[0]!.allocation).toBe(4);
  });

  it("serves the weapon that draws least first, wherever it is", () => {
    expect(given([core, weapon("Big", 2), weapon("Small", 1.5)])).toEqual([["Big", 1.5], ["Small", 1.5]]);
  });

  it("serves a weapon before a shield that draws less", () => {
    expect(given([core, shield, weapon("Big", 3)])).toEqual([["Big", 3], [shield.name, 0]]);
  });

  it("settles a tie by the seed", () => {
    const tied = (seed: number) => given([core, weapon("One", 3), weapon("Two", 3)], seed);
    const results = Array.from({ length: 30 }, (_, seed) => tied(seed));
    expect(new Set(results.map((result) => JSON.stringify(result))).size).toBe(2);
    expect(tied(7)).toEqual(tied(7));
  });
});

describe("a hit on several shields", () => {
  const two = () => shipWith("fission-core", "deflector-screen", "deflector-screen");
  const shooter: Enemy = { ...dummy, weapons: [gun(1, 1)] };
  const hitOnce = (seed: number) => run(charged(createBattle(two(), shooter, seed, { fuel: 40, ammo: 0 })), 1).state;

  it("takes its damage from one of them, picked by the seed", () => {
    const points = Array.from({ length: 30 }, (_, seed) => hitOnce(seed).shields.map((shield) => shield.points).join());
    expect(new Set(points)).toEqual(new Set(["1,2", "2,1"]));
    expect(hitOnce(7).shields).toEqual(hitOnce(7).shields);
  });

  it("draws nothing from the generator with one shield up", () => {
    const one = createBattle(shipWith("fission-core", "deflector-screen"), shooter, 5, { fuel: 40, ammo: 0 });
    expect(run(one, 1).state.rngState).toBe(one.rngState);
  });
});

describe("enemy attack patterns", () => {
  it("fires paired pulses with a shorter follow-up and drains only on hull contact", () => {
    const wisp = enemies.find(e => e.id === "static-wisp")!;
    const bare = run(start(laserShip(), wisp), 10);
    const hits = bare.events.filter(e => e.type === "shot" && e.by === "enemy");
    expect(hits.map(e => e.step)).toEqual([40, 60, 100]);
    const covered = shipWith("fission-core", "pulse-laser", "deflector-screen");
    expect(run(charged(start(covered, wisp)), 4).state.reactors[0]!.energy)
      .toBeCloseTo(run(start(laserShip(), wisp), 4).state.reactors[0]!.energy + 3);
  });

  it("exposes the core after firing, then closes it and resumes shield regeneration", () => {
    const turret = { ...dummy, shields: { capacity: 4, restoreSeconds: 1 },
      weapons: [{ ...gun(1, 2), openingSeconds: 1 }] };
    const opened = run(start(laserShip(), turret), 2).state;
    expect(opened.enemy.shieldPoints).toBe(0);
    const shot = run(opened, 1);
    expect(playerShots(shot.events)[0]!.damage).toBe(5);
    expect(shot.state.enemy.shieldPoints).toBe(0);
    expect(stepBattle(shot.state).state.enemy.opening).toBe(0);
  });
});

describe("enemy reactor", () => {
  const pair = { ...dummy, weapons: [gun(1, 1), gun(1, 1.5)] };
  it("preserves both schedules and never draws player fuel", () => {
    const { state, events } = run(start(shipWith("fission-core"), pair, 0), 3);
    expect(events.filter(e => e.type === "shot").map(e => e.step)).toEqual([10, 15, 20, 30, 30]);
    expect(state.enemy.reactor.energy).toBe(2);
  });
  it("shares the reserve evenly, then slows both guns", () => {
    const initial = start(shipWith("fission-core"), pair);
    initial.enemy.reactor.energyPerSecond = 1;
    initial.enemy.reactor.energy = 0.5;
    const { state } = run(initial, 1);
    expect(initial.enemy.reactor.energy).toBe(0.5);
    expect(state.enemy.reactor.energy).toBeCloseTo(0);
    expect(state.enemy.weapons.map(w => w.charge)).toEqual([7.5, 7.5]);
    expect(enemyShotSeconds(state.enemy, state.enemy.weapons[0]!)).toBeCloseTo(0.5);
    expect(run(state, 0.5).state.hull).toBe(19);
  });
  it("draws when neither side can fire again", () => {
    const initial = start(shipWith("fission-core"), pair);
    initial.enemy.reactor.energyPerSecond = initial.enemy.reactor.energy = 0;
    expect(stepBattle(initial).state.outcome).toBe("draw");
  });
});

describe("Brownout", () => {
  it("counts reductions separately, caps at zero and consumes no fuel while offline", () => {
    const initial = start(laserShip(), { ...dummy, weapons: [
      { ...gun(1, 0.1), brownout: { reduction: 0.5, seconds: 2 } },
      { ...gun(1, 0.1), brownout: { reduction: 4, seconds: 1 } },
    ] });
    const first = stepBattle(initial).state;
    for (const w of first.enemy.weapons) w.cooldownSteps = 500;
    const before = first.reactors[0]!;
    expect(outputRate(before)).toBe(0);
    expect(energyFlow(first, before).produced).toBe(0);
    const second = run(first, 1).state;
    const after = second.reactors[0]!;
    expect(before.brownouts).toHaveLength(2);
    expect(after.fuelLeft).toBe(before.fuelLeft);
    expect(after.energy).toBeLessThan(before.energy);
    expect(outputRate(after)).toBe(before.energyPerSecond - 0.5);
    expect(run(second, 1).state.reactors[0]!.brownouts).toBeUndefined();
  });

  it("delays the predicted enemy shot until the reserve and restored output suffice", () => {
    const initial = start(laserShip(), { ...dummy, weapons: [gun(1, 4)] });
    const weapon = initial.weapons[0]!;
    weapon.charge = weapon.energyPerShot;
    weapon.brownout = { reduction: 1, seconds: 2 };
    const first = stepBattle(initial).state;
    delete first.weapons[0]!.brownout;
    expect(enemyShotSeconds(first.enemy, first.enemy.weapons[0]!)).toBeCloseTo(4.9);
    const late = run(first, 4.8).state;
    expect(late.enemy.reactor.brownouts).toBeUndefined();
    expect(late.hull).toBe(20);
    expect(stepBattle(late).state.hull).toBe(19);
  });
});

describe("battle items", () => {
  function equip(ship: Ship, id: string) {
    ship.items.push({ uid: 20 + ship.items.length, item: betaRun.port.items.find(item => item.id === id)! });
    return ship;
  }

  it("counts successful heat applications, never hits that leave shields up", () => {
    const ship = equip(shipWith("fission-core", "plasma-thrower"), "slow-burn-gel");
    const state = start(ship, idle);
    expect(weapon(state).energyPerShot).toBe(4);
    weapon(state).shots = 3;
    weapon(state).charge = 4;
    expect(stepVolleys(state).state.enemy.heat).toBe(4);
    state.enemy.shieldPoints = 2;
    expect(stepVolleys(state).state.enemy.heat).toBe(2);
  });

  it("charges a single harmonizer penalty across multiple reactors", () => {
    const ship = shipWith("fission-core", "fission-core", "deflector-screen");
    const before = powerUp(ship);
    const after = powerUp(equip(ship, "field-harmonizer"));
    const total = (p: typeof before) => p.reactors.reduce((a, r) => a + r.energyPerSecond, 0);
    expect(total(after)).toBe(total(before) - 0.5);
    expect(after.shields[0]!.cooldownSteps).toBe(Math.round(before.shields[0]!.cooldownSteps * 2 / 3));
  });

  it("lens costs half an energy per volley and never spills bonus damage onto hull", () => {
    const state = start(equip(laserShip(), "focusing-lens"));
    expect(weapon(state).energyPerShot).toBe(3.5);
    weapon(state).charge = 3.5;
    for (const [points, shields, hull] of [[5, 1, 100], [3, 0, 100], [1, 0, 98], [0, 0, 97]] as const) {
      state.enemy.shieldPoints = points;
      expect(stepBattle(state).state.enemy).toMatchObject({ shieldPoints: shields, hull });
    }
  });

  it("micro-capacitors charge a one-cell weapon without draining storage", () => {
    const ship = equip(shipWith("fission-core", "needle-laser"), "micro-capacitors");
    const state = start(ship);
    expect(state.maxHull).toBe(17);
    weapon(state).allocation = 0;
    const next = stepBattle(state).state;
    expect(weapon(next).charge).toBeCloseTo(0.05);
    expect(reactor(next).energy).toBeGreaterThanOrEqual(reactor(state).energy);
    expect(weapon(state).charge).toBe(0);
  });

  it("extends timed debuffs by a quarter and loses two starting energy", () => {
    const ship = equip(buildShip(design, [moduleById("fission-core"), betaRun.port.modules.find(m => m.id === "painter-laser")!]), "cold-trace");
    const state = start(ship);
    expect(reactor(state).energy).toBe(4);
    weapon(state).charge = weapon(state).energyPerShot;
    expect(stepBattle(state).state.enemy.vulnerableLeft).toBe(75);
  });

  it("charts increase Vulnerable only and still cancel Weak", () => {
    const state = start(equip(laserShip(), "weak-point-charts"));
    weapon(state).damage = 4;
    weapon(state).charge = 3;
    state.enemy.vulnerableLeft = 3;
    expect(stepBattle(state).state.enemy.hull).toBe(94);
    state.weakLeft = 3;
    expect(stepBattle(state).state.enemy.hull).toBe(96);
  });

  it("reclaims one stack on the fifth second when a whole energy fits", () => {
    const state = start(equip(laserShip(), "heat-reclamator"), idle, 0);
    state.step = 49;
    state.heat = 2;
    state.heatWait = 5;
    weapon(state).allocation = 0;
    reactor(state).energy = 0;
    const next = stepBattle(state).state;
    expect([next.heat, reactor(next).energy]).toEqual([1, 1]);
    reactor(state).energy = reactor(state).energyCap;
    expect(stepBattle(state).state.heat).toBe(2);
  });

  it("ballast uses whole tens of cargo and caps the bonus at five", () => {
    const ship = equip(shipWith("fission-core", "cargo-pod", "pulse-laser"), "ballast-capacitors");
    const initial = (fuel: number) => reactor(start(ship, idle, fuel)).energy;
    // The capacitor itself is one unit of cargo.
    expect([initial(8), initial(9), initial(10), initial(60)]).toEqual([6, 7, 7, Math.min(11, reactor(start(ship)).energyCap)]);
  });

  it("Plating weave charges each jump and stops one per hit, with a one-damage floor", () => {
    const ship = equip(laserShip(), "plating-weave");
    expect(jumpCost(ship, 2)).toBe(3);
    const enemy = { ...dummy, weapons: [gun(3, 1, 2), gun(1, 1)] };
    expect(run(start(ship, enemy), 1.1).state.hull).toBe(15);
  });

  it("Bounty licences stack on the encounter without mutating its template", () => {
    const ship = equip(equip(laserShip(), "bounty-licence"), "bounty-licence");
    const { enemy } = start(ship);
    expect(enemy.hull).toBe(106);
    expect(enemy.maxHull).toBe(106);
    expect(enemy.rewards.credits).toBe(10);
    expect(dummy.hull).toBe(100);
    expect(dummy.rewards.credits).toBe(0);
  });

  it("Hair-trigger relays charge both weapon kinds, still require ammo and halve each store", () => {
    const ship = equip(shipWith("fission-core", "pulse-laser", "slug-cannon"), "hair-trigger-relays");
    const loaded = start(ship, dummy, 40, 1);
    expect(loaded.reactors[0]!.energy).toBe(3);
    const first = run(loaded, 0.1);
    expect(playerShots(first.events)).toHaveLength(2);
    expect(first.state.ammo).toBe(0);
    expect(playerShots(run(start(ship), 0.1).events)).toHaveLength(1);
    equip(ship, "hair-trigger-relays");
    expect(start(ship).reactors[0]!.energy).toBe(1);
  });
});

describe("Slow", () => {
  it("charges half as fast for the same power, then returns to full speed", () => {
    const ship = shipWith("fission-core", "pulse-laser", "slug-cannon");
    const initial = start(ship, { ...dummy, weapons: [{ ...gun(1, 0.1), slow: { seconds: 1, target: "all" } }] }, 40, 2);
    const hit = stepBattle(initial).state;
    hit.enemy.weapons[0]!.cooldownSteps = 500;
    const normal = run({ ...hit, weapons: hit.weapons.map(w => ({ ...w, slowLeft: 0 })) }, 1).state;
    const slowed = run(hit, 1).state;
    expect(slowed.reactors).toEqual(normal.reactors);
    expect(slowed.weapons[0]!.charge).toBeCloseTo(0.6);
    expect(slowed.weapons[1]!.charge).toBe(6);
    expect(slowed.weapons[0]!.slowLeft).toBeUndefined();
    expect(stepBattle(slowed).state.weapons[0]!.charge).toBeCloseTo(0.7);
  });

  it("adds time on repeat hits and ignores missing named targets", () => {
    const initial = start(laserShip(), { ...dummy, weapons: [gun(1, 8), { ...gun(1, 8), name: "Other" }] });
    Object.assign(initial.weapons[0]!, { shots: 2, charge: 3, slow: { seconds: 1, target: { name: "Other" } } });
    const first = stepVolleys(initial).state;
    // 10 steps a hit, less the one that passed between the two.
    expect(first.enemy.weapons.map(w => w.slowLeft)).toEqual([undefined, 19]);
    const later = run(first, 2).state;
    expect(later.enemy.weapons.map(w => w.charge)).toEqual([22, 12]);
    initial.weapons[0]!.slow!.target = { name: "Absent" };
    expect(stepBattle(initial).state.enemy.weapons.every(w => !w.slowLeft)).toBe(true);
  });

  it("replays the same random target and includes shield restoration", () => {
    const initial = charged(start(laserShip(), { ...dummy, shields: { capacity: 5, restoreSeconds: 1 }, weapons: [gun(1, 8)] }));
    Object.assign(initial.weapons[0]!, { charge: 3, slow: { seconds: 1, target: "random" } });
    const first = stepBattle(initial).state;
    expect(stepBattle(initial).state).toEqual(first);
    expect([first.enemy.weapons[0]!.slowLeft, first.enemy.shieldStatus!.slowLeft].filter(Boolean)).toHaveLength(1);
    initial.weapons[0]!.slow!.target = "all";
    const both = stepBattle(initial).state;
    expect(run(both, 1).state.enemy.shieldCharge).toBe(5);
    expect(run(both, 1.5).state.enemy.shieldPoints).toBe(3);
  });

  it("predicts the actual shot after overlapping Brownout and Slow", () => {
    const initial = start(laserShip(), { ...dummy, weapons: [gun(1, 3)] });
    initial.enemy.reactor.energy = 0;
    Object.assign(initial.weapons[0]!, { charge: 3, slow: { target: "all", seconds: 2 }, brownout: { reduction: 0.5, seconds: 1 } });
    const first = stepBattle(initial).state;
    // The forecast assumes no further hits interrupt the enemy.
    first.weapons[0]!.allocation = 0;
    const eta = enemyShotSeconds(first.enemy, first.enemy.weapons[0]!);
    expect(eta).toBeCloseTo(4.2);
    const before = run(first, eta - stepSeconds).state;
    expect(before.hull).toBe(20);
    expect(stepBattle(before).state.hull).toBe(19);
  });
});

describe("beta control weapons", () => {
  function armed(id: string) {
    const module = betaRun.port.modules.find(m => m.id === id)!;
    expect(defaultRun.port.modules.some(m => m.id === id)).toBe(false);
    return buildShip(design, [moduleById("fission-core"), module]);
  }

  it("Tar launcher needs one ammo to deal two damage and apply five seconds of Slow", () => {
    const ship = armed("tar-launcher");
    expect(run(start(ship, idle), 4).state.enemy.weapons[0]!.slowLeft).toBeUndefined();
    const hit = run(start(ship, idle, 40, 1), 4).state;
    expect(hit.ammo).toBe(0);
    expect(hit.enemy.hull).toBe(98);
    expect(hit.enemy.weapons[0]!.slowLeft).toBe(50);
    expect(run(hit, 5).state.enemy.weapons[0]!.slowLeft).toBeUndefined();
  });

  it("Leech beam spends twelve energy over eight seconds and limits generation for six", () => {
    const before = run(start(armed("leech-beam"), idle), 7.9).state;
    expect(before.weapons[0]!.charge).toBeCloseTo(11.85);
    expect(before.enemy.hull).toBe(100);
    const hit = stepBattle(before).state;
    expect(hit.weapons[0]!.charge).toBe(0);
    expect(hit.enemy.hull).toBe(97);
    expect(hit.enemy.reactor.brownouts).toEqual([{ reduction: 1, left: 60 }]);
    expect(run(hit, 6).state.enemy.reactor.brownouts).toBeUndefined();
  });
});

describe("Vulnerable", () => {
  it("adds time on either side, rounds each shot and expires", () => {
    const initial = start(laserShip(), { ...dummy, weapons: [{ ...gun(4, 0.1, 2), vulnerableSeconds: 1 }] });
    Object.assign(initial.weapons[0]!, { shots: 2, charge: 3, damage: 4, vulnerableSeconds: 1 });
    const first = stepVolleys(initial).state;
    expect([first.hull, first.enemy.hull]).toEqual([11, 91]);
    expect([first.vulnerableLeft, first.enemy.vulnerableLeft]).toEqual([19, 19]);
    first.enemy.weapons[0]!.cooldownSteps = 500;
    const after = run(first, 2).state;
    expect([after.vulnerableLeft, after.enemy.vulnerableLeft]).toEqual([undefined, undefined]);
  });

  it("leaves one-point hits and Overheat alone", () => {
    const initial = start(laserShip(), dummy);
    initial.enemy.vulnerableLeft = 20;
    Object.assign(initial.weapons[0]!, { charge: 3, damage: 1, overheat: 4 });
    expect(run(initial, 1.1).state.enemy.hull).toBe(95);
  });
});

it("rounds Vulnerable before shields and plating and clears it on a kill", () => {
  const initial = start(laserShip(), { ...dummy, plating: 1, shields: { capacity: 2, restoreSeconds: 10 } });
  initial.enemy.vulnerableLeft = 10;
  initial.enemy.shieldPoints = 2;
  Object.assign(initial.weapons[0]!, { charge: 3, damage: 4 });
  expect(stepBattle(initial).state.enemy.hull).toBe(98);
  initial.enemy.hull = 2;
  const won = stepBattle(initial).state;
  expect(won.outcome).toBe("won");
  expect(won.enemy.vulnerableLeft).toBeUndefined();
});

describe("D36 beta weapon budget", () => {
  function opening(rate: number, seed: number, spread = true, secondReactor = false) {
    const core = startingModules.reactors[0];
    const laser = startingModules.weapons[0];
    const ship = buildShip(design, [
      { ...core, energyPerSecond: rate },
      { ...laser, cooldownSeconds: 2, energyPerShot: 3 },
      { ...laser, cooldownSeconds: 2, energyPerShot: 4 },
      moduleById("slug-cannon"),
      ...(secondReactor ? [core] : []),
    ]);
    if (secondReactor) {
      ship.installed[1]!.reactorUid = 1;
      ship.installed[2]!.reactorUid = 5;
    }
    return createBattle(ship, idle, seed, { fuel: 40, ammo: 3 }, spread);
  }
  const allocations = (battle: BattleState) => battle.weapons.map(w => w.allocation);

  it("uses half-unit rounds only in beta and leaves spare storage under player control", () => {
    expect(allocations(opening(2, 1, false))).toEqual([1.5, 0.5, 0]);
    const battle = opening(2, 1);
    expect(allocations(battle)).toEqual([1, 1, 0]);
    expect(allocations(applyBattleAction(battle, { type: "allocate", uid: 3, energyPerSecond: 2 }))).toEqual([1, 2, 0]);
    expect(allocations(opening(3.5, 1))).toEqual([1.5, 2, 0]);
    expect(allocations(opening(1, 1, true, true))).toEqual([1, 2, 0]);
  });

  it("replays the final half unit and varies the recipient across seeds", () => {
    const first = new Set<number>();
    for (let seed = 0; seed < 20; seed++) {
      const rates = allocations(opening(2.5, seed));
      expect(rates).toEqual(allocations(opening(2.5, seed)));
      first.add(rates[0]!);
      expect(rates[0]! + rates[1]!).toBe(2.5);
    }
    expect(first.size).toBe(2);
  });
});

describe("Stun", () => {
  const stunGun = (seconds: number) => ({ ...gun(1, 0.1), stun: { seconds, target: "all" as const } });

  it("stops a weapon, which keeps its charge and draws nothing, then lets it carry on", () => {
    const initial = start(laserShip(), { ...dummy, weapons: [stunGun(2)] });
    const hit = stepBattle(initial).state;
    hit.enemy.weapons[0]!.cooldownSteps = 500;
    const stunned = run(hit, 2);
    expect(stunned.state.weapons[0]!.charge).toBeCloseTo(hit.weapons[0]!.charge);
    expect(stunned.state.reactors[0]!.energy).toBeGreaterThanOrEqual(hit.reactors[0]!.energy);
    expect(playerShots(stunned.events)).toEqual([]);
    expect(stunned.state.weapons[0]!.stunLeft).toBeUndefined();
    expect(run(stunned.state, 1).state.weapons[0]!.charge).toBeGreaterThan(hit.weapons[0]!.charge);
  });

  it("adds time, and lets shots through a stunned shield", () => {
    const initial = start(shipWith("fission-core", "deflector-screen"), { ...dummy, weapons: [stunGun(1)] });
    const first = stepBattle(initial).state;
    first.enemy.weapons[0]!.charge = first.enemy.weapons[0]!.cooldownSteps;
    const points = first.shields[0]!.points;
    const second = stepBattle(first).state;
    expect(second.shields[0]!.stunLeft).toBe(19);
    expect(second.shields[0]!.points).toBe(points);
    expect(second.hull).toBe(first.hull - 1);
  });

  it("stops an enemy gun and counts the wait in its warning", () => {
    const initial = start(laserShip(), { ...dummy, weapons: [gun(1, 5)] });
    initial.enemy.weapons[0]!.stunLeft = 10;
    const before = enemyShotSeconds(initial.enemy, initial.enemy.weapons[0]!);
    expect(before).toBeCloseTo(6);
    const after = run(initial, 1).state;
    expect(after.enemy.weapons[0]!.charge).toBe(0);
    expect(after.enemy.weapons[0]!.stunLeft).toBeUndefined();
  });
});

describe("Weak", () => {
  const shot = (extra: object = {}) => ({ ...dummy, weapons: [{ ...gun(4, 1), ...extra }] });
  const taken = (state: BattleState) => state.hull - run(state, 1).state.hull;

  it("cuts a shot by a quarter, rounded, and runs out", () => {
    const state = start(laserShip(), shot());
    expect(taken(state)).toBe(4);
    state.enemy.weakLeft = 100;
    expect(taken(state)).toBe(3);
    state.enemy.weakLeft = 1;
    const after = stepBattle(state).state;
    expect(after.enemy.weakLeft).toBeUndefined();
    expect(taken(after)).toBe(4);
  });

  it("cancels Vulnerable, and adds time without adding strength", () => {
    const state = start(laserShip(), shot({ weakSeconds: 3 }));
    state.enemy.weakLeft = state.vulnerableLeft = 100;
    expect(taken(state)).toBe(4);
    const twice = run(state, 2).state;
    expect(twice.weakLeft).toBe(30 + 30 - 10);
    expect(twice.enemy.weakLeft).toBe(80);
  });
});

describe("beta status modules", () => {
  const sold = (id: string) => betaRun.port.modules.find((module) => module.id === id)!;
  const ship = (...ids: string[]) =>
    buildShip(design, ["fission-core", ...ids].map((id) => (everyModule.find((m) => m.id === id) ?? sold(id))));
  const idle = { ...dummy, weapons: [gun(1, 60)] };
  const fire = (state: BattleState) => {
    for (const weapon of state.weapons) weapon.charge = weapon.energyPerShot || weapon.cooldownSteps;
    return stepBattle(state).state;
  };

  it("are stocked in beta only", () => {
    for (const id of ["arc-net", "painter-laser", "damper-screen", "opportunist-targeter"]) {
      expect(sold(id)).toBeDefined();
      expect(portModules.some((module) => module.id === id)).toBe(false);
    }
  });

  it("apply Stun from the Arc net and Vulnerable from the Painter laser", () => {
    expect(fire(start(ship("arc-net"), idle)).enemy.weapons[0]!.stunLeft).toBe(20);
    expect(fire(start(ship("painter-laser"), idle)).enemy.vulnerableLeft).toBe(60);
  });

  it("make the attacker Weak when the Damper screen absorbs", () => {
    const state = charged(start(ship("damper-screen"), { ...dummy, weapons: [gun(1, 0.1)] }));
    expect(stepBattle(state).state.enemy.weakLeft).toBe(20);
  });

  it("add targeter damage once, however many effects the enemy has", () => {
    const state = start(ship("pulse-laser", "opportunist-targeter"), idle);
    const damage = (s: BattleState) => s.enemy.hull - fire(structuredClone(s)).enemy.hull;
    const plain = damage(state);
    state.enemy.weapons[0]!.slowLeft = 10;
    state.enemy.weapons[0]!.stunLeft = 10;
    state.enemy.reactor.brownouts = [{ reduction: 1, left: 10 }];
    expect(damage(state)).toBe(plain + 2);
  });
});

describe("overclock", () => {
  const lattice = betaRun.port.modules.find((module) => module.id === "surge-lattice")!;
  const ship = buildShip(design, [moduleById("fission-core"), lattice]);
  const idle = { ...dummy, weapons: [gun(1, 60)] };
  const toggle = (state: BattleState, on: boolean) => applyBattleAction(state, { type: "overclock", uid: 2, on });
  const emptied = () => {
    const state = start(ship, idle);
    state.shields[0]!.points = 0;
    return state;
  };

  it("restores twice as fast for twice the energy, and every third point costs 1 hull", () => {
    const fast = toggle(emptied(), true);
    expect(fast.shields[0]).toMatchObject({ cooldownSteps: 20, energyPerShot: 4, allocation: 2 });
    const two = run(fast, 4).state;
    expect([two.shields[0]!.points, two.hull]).toEqual([2, fast.hull]);
    const three = run(two, 2).state;
    expect([three.shields[0]!.points, three.hull]).toEqual([3, fast.hull - 1]);
  });

  it("switches at the next charge cycle and keeps the count", () => {
    const charging = run(emptied(), 2).state;
    const waiting = toggle(charging, true);
    expect(waiting.shields[0]).toMatchObject({ cooldownSteps: 40, overclock: { on: false, pending: true } });
    expect(toggle(waiting, false).shields[0]!.overclock!.pending).toBeUndefined();
    const switched = run(waiting, 2).state;
    expect(switched.shields[0]).toMatchObject({ points: 1, cooldownSteps: 20, overclock: { on: true, points: 0 } });
    const counted = run(switched, 2).state;
    expect(toggle(toggle(counted, false), true).shields[0]!.overclock!.points).toBe(1);
  });

  it("can cost the last of the hull", () => {
    const state = toggle(emptied(), true);
    state.hull = 1;
    state.shields[0]!.overclock!.points = 2;
    expect(run(state, 2).state.outcome).toBe("lost");
  });

  it("is refused on a module without it", () => {
    expect(() => toggle(start(shipWith("fission-core", "deflector-screen")), true)).toThrow("no overclock");
  });
});

describe("cold starts on both sides (T203)", () => {
  it("only starts disposable protection full and leaves the emergency trigger armed", () => {
    for (const module of betaRun.port.modules) {
      if (module.type !== "shield") continue;
      const b = start(buildShip(design, [startingModules.reactors[0], module]), idle);
      expect(b.shields[0], module.name).toMatchObject({
        points: module.id === "ablative-shell" ? module.capacity : 0, charge: 0,
      });
    }
  });

  it("splits limited enemy power between gun and shield and stops spending on a full shield", () => {
    const b = start(laserShip(), { ...idle, shields: { capacity: 1, restoreSeconds: 2 } });
    expect(b.enemy.shieldPoints).toBe(0);
    b.enemy.reactor.energy = 0;
    b.enemy.reactor.energyPerSecond = 1;
    b.enemy.weapons[0]!.cooldownSteps = 30;
    expect(enemyShotSeconds(b.enemy, b.enemy.weapons[0]!)).toBe(5);
    const half = run(b, 2).state;
    expect(half.enemy.shieldCharge).toBeCloseTo(10);
    expect(half.enemy.weapons[0]!.charge).toBeCloseTo(10);
    const full = run(half, 2).state;
    expect(full.enemy.shieldPoints).toBe(1);
    expect(run(full, 1).events).toContainEqual(expect.objectContaining({ type: "shot", by: "enemy", step: 50 }));
  });
});

describe("Overdrive core and Flywheel barrier", () => {
  const part = (id: string) => betaRun.port.modules.find(m => m.id === id)!;
  const core = part("overdrive-core");
  const barrier = part("flywheel-barrier");
  const ion = moduleById("ion-cannon");
  if (ion.type !== "weapon") throw Error("Ion cannon missing");

  it("counts generation time, not stored energy, and charges direct hull damage each interval", () => {
    const ship = buildShip(design, [core, ion, barrier]);
    const initial = start(ship, idle);
    const before = run(initial, 14.9).state;
    expect(before.hull).toBe(20);
    expect(before.reactors[0]!.wear?.remaining).toBe(1);
    expect(initial.reactors[0]!.wear?.remaining).toBe(150);
    const after = stepBattle(before).state;
    expect(after.hull).toBe(19);
    expect(after.shields[0]!.points).toBeGreaterThan(0);
    expect(run(after, 15).state.hull).toBe(18);
    expect(stepBattle({ ...before, hull: 1 }).state).toMatchObject({ hull: 0, outcome: "lost" });
    expect(run(start(ship, idle, 0), 30).state.hull).toBe(20);
  });

  it("pauses while capped, resumes its partial interval and keeps reactors independent", () => {
    const ship = buildShip(design, [core, core, ion]);
    const initial = start(ship, idle);
    const paused = applyBattleAction(initial, { type: "allocate", uid: 3, energyPerSecond: 0 });
    const full = run(paused, 30).state;
    expect(full.reactors.map(r => r.wear?.remaining)).toEqual([138, 138]);
    const resumed = applyBattleAction(full, { type: "allocate", uid: 3, energyPerSecond: 0.5 });
    expect(run(resumed, 13.7).state.hull).toBe(20);
    expect(run(resumed, 13.8).state.hull).toBe(19);
  });

  it("grants points per actual volley, drains on the battle clock and skips dry guns", () => {
    const gun = { ...ion, energyPerShot: 0, ammoPerShot: 1, shots: 3, damage: 1 };
    const ship = buildShip(design, [core, gun, barrier]);
    const initial = start(ship, idle, 40, 1);
    expect(initial.shields[0]).toMatchObject({ points: 0, allocation: 0 });
    expect(() => applyBattleAction(initial, { type: "allocate", uid: 3, energyPerSecond: 0.5 })).toThrow(/no energy/);
    // The points arrive with the last of the three shots.
    expect(shieldPoints(run(initial, 5.1).state)).toBe(0);
    const fired = run(initial, 5.2).state;
    expect(shieldPoints(fired)).toBe(2);
    expect(shieldPoints(run(fired, 0.7).state)).toBe(2);
    expect(shieldPoints(run(fired, 0.8).state)).toBe(1);
    expect(shieldPoints(run(fired, 5).state)).toBe(0);
    expect(shieldPoints(run(start(ship, idle, 40, 0), 5).state)).toBe(0);
  });

  it("rewards a missed volley, but skips a stunned barrier without shifting its decay clock", () => {
    const ship = buildShip(design, [core, ion, barrier]);
    const initial = start(ship, { ...idle, evasion: 1 });
    const before = run(initial, 4.9).state;
    const miss = stepBattle(before);
    expect(miss.events).toContainEqual(expect.objectContaining({ missed: true }));
    expect(shieldPoints(miss.state)).toBe(2);
    const stunned = { ...before, shields: before.shields.map(s => ({ ...s, points: 1, stunLeft: 20 })) };
    expect(shieldPoints(stepBattle(stunned).state)).toBe(1);
    expect(shieldPoints(run(stunned, 1.1).state)).toBe(0);
  });

  it("uses base cooldown before mods, caps each copy and protects against same-step hits", () => {
    const quick = { ...ion, cooldownSeconds: 4.9, energyPerShot: 0, ammoPerShot: 1 };
    expect(shieldPoints(run(start(buildShip(design, [core, quick, barrier]), idle, 40, 5), 5).state)).toBe(0);
    const accelerated = { ...buildShip(design, [core, ion, barrier]),
      items: [{ uid: 4, item: port.items.find(i => i.id === "overclocked-coils")! }] };
    const fast = start(accelerated, idle);
    expect(fast.weapons[0]!.cooldownSteps).toBe(40);
    expect(shieldPoints(run(fast, 4).state)).toBe(2);
    const slow = { ...quick, cooldownSeconds: 6 };
    const fleet = buildShip(design, [core, slow, slow, slow, barrier, barrier]);
    const full = run(start(fleet, { ...idle, weapons: [gun(1, 6)] }, 40, 6), 6).state;
    expect(full.shields.map(s => s.points).sort()).toEqual([3, 4]);
    expect(full.hull).toBe(20);
  });
});

describe("defensive power timing", () => {
  function waiting(seconds: number) {
    const initial = start(shipWith("fission-core", "pulse-laser", "deflector-screen", "vector-jets"), idle);
    return run(allocate(allocate(initial, 3, 0), 4, 0), seconds).state;
  }
  const both = (state: BattleState) => allocate(allocate(state, 3, 1), 4, 0.5);

  it("requires two full seconds at zero and ignores paused slider changes", () => {
    const early = both(waiting(1.9));
    const tapped = both(allocate(allocate(early, 3, 0), 4, 0));
    const after = run(tapped, 1).state;
    expect(after.shields[0]!.charge).toBeCloseTo(1);
    expect(evasionOf(after)).toBeCloseTo(0.25);
    expect(run(early, 1).state).toEqual(after);
  });

  it("triples paid charge and caps evasion for exactly twenty steps, then expires", () => {
    const ready = waiting(2);
    const first = run(both(ready), 1).state;
    expect(shieldPoints(first)).toBe(1);
    expect(evasionOf(first)).toBe(0.6);
    const last = run(first, 1).state;
    expect(shieldPoints(last)).toBe(2);
    expect(evasionOf(last)).toBe(0.6);
    expect(evasionOf(stepBattle(last).state)).toBe(0.25);
    expect(run(both(JSON.parse(JSON.stringify(ready))), 2).state).toEqual(last);
    expect(ready.shields[0]!.restSteps).toBe(20);
  });

  it("finishes a point on the impact step and leaves passive shields alone", () => {
    const ship = shipWith("fission-core", "pulse-laser", "deflector-screen", "idle-charge-screen");
    const initial = start(ship, { ...dummy, weapons: [gun(1, 3)] });
    const primed = run(allocate(initial, 3, 0), 2).state;
    expect(primed.shields[1]).not.toHaveProperty("restSteps");
    const impact = run(allocate(primed, 3, 1), 1);
    expect(impact.state.hull).toBe(initial.hull);
    expect(impact.events).toContainEqual(expect.objectContaining({ by: "enemy", absorbed: 1 }));
    expect(impact.state.shields[0]!.charge).toBe(0);
  });

  it("cannot dodge or recharge without supply, or resume a burst after cutting power", () => {
    const ready = both(waiting(2));
    const dry = { ...ready, fuel: 0, reactors: ready.reactors.map(r => ({ ...r, energy: 0, fuelLeft: 0 })) };
    const after = stepBattle(dry).state;
    expect(after.shields[0]!.charge).toBe(0);
    expect(evasionOf(after)).toBe(0);
    const active = stepBattle(ready).state;
    const cut = stepBattle(allocate(allocate(active, 3, 0), 4, 0)).state;
    const back = stepBattle(both(cut)).state;
    expect(back.shields[0]!.charge).toBeCloseTo(0.4);
    expect(evasionOf(back)).toBe(0.25);
  });
});
