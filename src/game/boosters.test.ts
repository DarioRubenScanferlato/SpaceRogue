import { describe, expect, it } from "vitest";
import { betaRun } from "../content/run";
import { boosters } from "../content/modules/boosters";
import { createBattle, evasionOf, powerUp, stepBattle, volleyCost, type Enemy } from "./battle";
import { placeModule } from "./port";
import { baseModule, boostsFor, buildShip, canUpgrade, moduleOnShip, type Module, type Rotation, type Ship, type Shield, type Thrusters, type Weapon } from "./ship";
import { stepVolleys } from "./volleys.testing";

const hull = { id: "fixture", name: "Fixture", description: "", maxHull: 20, grid: Array(6).fill("##########") };
const reactor = { ...betaRun.startingModules.reactors[0], shape: ["#"] };
const gun: Weapon = { ...betaRun.startingModules.weapons[0], shape: ["#"], damage: 5, shots: 2, cooldownSeconds: 5, energyPerShot: 10 };
const ammo = { ...gun, energyPerShot: 0, ammoPerShot: 2 };
const idle: Enemy = { id: "dummy", name: "Dummy", hull: 100, challenge: 1, drawing: ["#"], rewards: { credits: 0, fuel: 0 }, weapons: [] };
const mod = (id: string) => boosters.find(m => m.id === id)!;
const die = mod("punch-die"), governor = mod("long-cycle-governor"), breech = mod("salvage-breech"), siege = mod("siege-cradle");

function fit(...entries: [Module, number, number, Rotation?][]): Ship {
  const ship = buildShip(hull, []);
  for (const [module, x, y, rotation = 0] of entries) {
    ship.installed.push({ module, x, y, rotation, uid: ship.nextUid++, upgrades: 0 });
  }
  return ship;
}
const stats = (ship: Ship, index: number) => moduleOnShip(ship, ship.installed[index]!);
const start = (ship: Ship, rounds = 0) => createBattle(ship, idle, 1, { ammo: rounds, fuel: 20 });

describe("weapon booster links", () => {
  it("fits Siege cradle in two cells in either orientation and pairs across both ends", () => {
    expect(siege.shape).toEqual(["##"]);
    for (const ship of [
      fit([gun, 0, 0], [siege, 1, 0], [reactor, 3, 0]),
      fit([gun, 0, 0], [siege, 0, 1, 1], [reactor, 0, 3]),
    ]) {
      expect(stats(ship, 0)).toMatchObject({ firstHit: 2, energyPerShot: 8 });
      expect(powerUp(ship).weapons[0]).toMatchObject({ firstHit: 2, energyPerShot: 8 });
    }
  });

  it("boosts guns on both sides, skips diagonals and never stacks copies", () => {
    const ship = fit([gun, 1, 1], [die, 2, 1], [gun, 3, 1], [gun, 3, 2], [die, 1, 0]);
    for (const index of [0, 2]) expect(stats(ship, index)).toMatchObject({ firstHit: 1 });
    expect(stats(ship, 3)).not.toHaveProperty("firstHit");
    expect(boostsFor(ship, ship.installed[1]!)).toEqual([]);
    expect(canUpgrade(die)).toBe(false);
  });

  it("rotating and packing change links, and a multi-cell contact counts once", () => {
    const ship = fit([{ ...gun, shape: ["##"] }, 0, 0], [governor, 0, 1]);
    expect(stats(ship, 0)).toMatchObject({ cooldownSeconds: 4 });
    const moved = placeModule(ship, { uid: 2, x: 2, y: 1, rotation: 1 });
    expect(stats(moved, 0)).toMatchObject({ cooldownSeconds: 5 });
    const turned = placeModule(moved, { uid: 2, x: 2, y: 0, rotation: 1 });
    expect(stats(turned, 0)).toMatchObject({ cooldownSeconds: 4 });
    expect(stats({ ...ship, stowed: ship.installed.slice(1), installed: ship.installed.slice(0, 1) }, 0)).toMatchObject({ cooldownSeconds: 5 });
  });

  it("uses the paid upgrade as the eligibility baseline and combines all different effects", () => {
    const ship = fit([{ ...gun, id: "ion-cannon" }, 1, 1], [siege, 1, 2], [reactor, 1, 3], [die, 0, 1], [governor, 1, 0]);
    ship.installed[0]!.upgrades = 1;
    expect(baseModule(ship.installed[0]!)).toMatchObject({ damage: 6 });
    expect(stats(ship, 0)).toMatchObject({ firstHit: 3, damage: 6, cooldownSeconds: 4, energyPerShot: 8 });
    const battle = start(ship);
    battle.weapons[0]!.charge = 8;
    expect(stepVolleys(battle).events.flatMap(e => e.type === "shot" ? [e.damage] : [])).toEqual([9, 6]);
  });

  it("pairs the cradle only with the reactor supplying the gun, including automatic plugs", () => {
    const ship = fit([gun, 1, 1], [siege, 1, 2], [reactor, 1, 3], [reactor, 6, 3]);
    expect(powerUp(ship).weapons[0]).toMatchObject({ reactorUid: 3, energyPerShot: 8 });
    ship.installed[0]!.reactorUid = 4;
    expect(start(ship).weapons[0]).toMatchObject({ firstHit: 2, reactorUid: 4, energyPerShot: 10 });
    ship.installed[0]!.reactorUid = 3;
    ship.installed[0]!.module = { ...gun, energyPerShot: 1 };
    expect(start(ship).weapons[0]!.energyPerShot).toBe(0.5);
    ship.installed[0]!.module = ammo;
    expect(start(ship).weapons[0]).toMatchObject({ firstHit: 2, ammoPerShot: 2, energyPerShot: 0 });
  });

  it("precharges faster guns in their own units and leaves the cycle intact", () => {
    const ship = fit([{ ...gun, cooldownSeconds: 4 }, 0, 0], [governor, 0, 1], [{ ...ammo, cooldownSeconds: 3 }, 1, 0], [reactor, 3, 3]);
    expect(start(ship).weapons).toMatchObject([{ cooldownSteps: 40, charge: 1 }, { cooldownSteps: 30, charge: 3 }]);
  });

  it("gives each ammo weapon a free third volley even with an empty hold, then resets", () => {
    const ship = fit([ammo, 0, 0], [breech, 0, 1], [ammo, 1, 0], [reactor, 3, 3]);
    let b = start(ship, 4);
    for (let shot = 0; shot < 3; shot++) {
      b.weapons[0]!.charge = 50;
      b = stepVolleys(b).state;
    }
    expect(b.ammo).toBe(0);
    expect(b.enemy.hull).toBe(70);
    expect(b.weapons.map(w => w.volleys)).toEqual([3, 0]);
    expect(volleyCost(b, b.weapons[0]!)).toBe(2);
    expect(start(ship).weapons[0]!.volleys).toBe(0);
  });
});

it("a first projectile miss spends Punch die, and the next hit only deals base damage", () => {
  const b = start(fit([gun, 0, 0], [die, 0, 1], [reactor, 4, 3]));
  b.enemy.evasion = 0.5;
  b.rngState = 8;
  b.weapons[0]!.charge = 10;
  const shots = stepVolleys(b).events.filter(e => e.type === "shot");
  expect(shots).toMatchObject([{ damage: 6, missed: true }, { damage: 5 }]);
  expect(shots[1]).not.toHaveProperty("missed");
});

it("applies the flat governor before item percentages and rounds the final cycle to tenths", () => {
  const ship = fit([{ ...gun, cooldownSeconds: 5.2 }, 0, 0], [governor, 0, 1], [reactor, 4, 3]);
  ship.buffs = [{ kind: "energyWeapons", cooldownFactor: 0.8, energyPerShot: 1 }];
  expect(stats(ship, 0)).toMatchObject({ cooldownSeconds: 3.4 });
  expect(start(ship).weapons[0]!.cooldownSteps).toBe(34);
});

describe("defence and support links", () => {
  const screen: Shield = { type: "shield", id: "s", name: "Screen", price: 12, shape: ["#"],
    capacity: 1, restoreSeconds: 4, energyPerPoint: 4 };
  const drive: Thrusters = { type: "thrusters", id: "d", name: "Jets", price: 8, shape: ["#"],
    effects: [], evasion: 0.1, upkeep: 1 };
  const attack = { ...idle, weapons: [{ name: "Burst", cooldownSeconds: 0.1, shots: 2, damage: 1 }] };
  const spacer = mod("field-spacer"), fuse = mod("fast-fuse"), braid = mod("copper-braid");
  const vanes = mod("vector-vanes"), coil = mod("slipstream-coil");

  it("adds empty capacity once, fills normally and ignores zero-capacity emergency shields", () => {
    const ship = fit([screen, 1, 0], [spacer, 0, 0], [spacer, 2, 0], [{ ...screen, capacity: 0 }, 3, 0], [reactor, 4, 0], [gun, 5, 0]);
    let b = start(ship);
    expect(b.shields).toMatchObject([{ capacity: 3, points: 0 }, { capacity: 0, points: 0 }]);
    b.shields[0]!.allocation = 1;
    for (let i = 0; i < 120; i++) b = stepBattle(b).state;
    expect(b.shields[0]!.points).toBe(3);
  });

  it("advances each shield once at its first break, capped at a full point", () => {
    const ship = fit([screen, 0, 0], [screen, 1, 0], [fuse, 0, 1], [reactor, 4, 0]);
    const b = createBattle(ship, attack, 1, { ammo: 0, fuel: 20 });
    for (const shield of b.shields) shield.points = shield.capacity;
    b.shields[1]!.charge = 3;
    const hit = stepVolleys(b).state;
    // The first screen charges on through the step between the two shots.
    expect(hit.shields.map(s => s.charge)).toEqual([2.1, 4]);
    expect(b.shields[0]!.fuse).toBe(0.5);
    expect(stepBattle(hit).state.shields[1]).toMatchObject({ points: 0, charge: 0 });
    expect(stats(fit([{ ...screen, restores: "never", restoreSeconds: 0 }, 0, 0], [fuse, 0, 1]), 0)).not.toHaveProperty("fuse");
  });

  it("counts active fuel, free and powered drives, caps vane bonuses and respects 60% evasion", () => {
    const passive = { ...drive, upkeep: undefined };
    const ship = fit([vanes, 1, 1], [drive, 1, 0], [passive, 0, 1],
      [{ ...passive, onFuel: { repeats: false, seconds: 1 } }, 3, 1], [reactor, 4, 0]);
    const b = start(ship);
    expect(evasionOf(b)).toBeCloseTo(0.3);
    const on = stepBattle(b).state;
    expect(evasionOf(on)).toBeCloseTo(0.4);
    on.boosters![0]!.on = false;
    expect(evasionOf(on)).toBeCloseTo(0.3);
    on.devices[0]!.running = false;
    expect(evasionOf(on)).toBeCloseTo(0.15);
    expect(evasionOf({ ...on, passiveEvasion: 0.59 })).toBe(0.6);
  });

  it("reduces both costs without changing cooldowns, starting free ammo costs or crossing the floor", () => {
    const ship = fit([braid, 1, 1], [gun, 1, 0], [screen, 2, 0], [ammo, 0, 1],
      [{ ...gun, energyPerShot: 1 }, 3, 1], [{ ...screen, energyPerPoint: 0.5 }, 1, 2]);
    expect(stats(ship, 1)).toMatchObject({ energyPerShot: 9, cooldownSeconds: 5 });
    expect(stats(ship, 2)).toMatchObject({ energyPerPoint: 3.5, restoreSeconds: 4 });
    expect(stats(ship, 3)).toMatchObject({ energyPerShot: 0 });
    expect(stats(ship, 4)).toMatchObject({ energyPerShot: 0.5 });
    expect(stats(ship, 5)).toMatchObject({ energyPerPoint: 0.5 });
  });

  it("requires the linked drive to run and gives one dodge bonus per second across rapid volleys", () => {
    const ship = fit([coil, 0, 0], [screen, 0, 1], [drive, 2, 1], [reactor, 4, 0]);
    let b = createBattle(ship, attack, 1, { ammo: 0, fuel: 20 });
    b.chaff = 40;
    b.shields[0]!.points = 0;
    b.shields[0]!.allocation = 0;
    const jet = b.devices[0]!;
    expect(jet.upkeep).toBe(0.5);
    jet.allocation = 0;
    expect(stepBattle(b).state.shields[0]!.charge).toBe(0);
    jet.allocation = 0.5;
    for (let i = 0; i < 10; i++) b = stepBattle(b).state;
    expect(b.shields[0]!.charge).toBe(1);
    expect(stepBattle(b).state.shields[0]!.charge).toBe(2);
  });
});
