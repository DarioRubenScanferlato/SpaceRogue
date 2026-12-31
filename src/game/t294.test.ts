import { describe, expect, it } from "vitest";
import { cowardsCore } from "../content/modules/reactors";
import { bounceScreen } from "../content/modules/shields";
import { jumperCables } from "../content/modules/utilities";
import { bloodLance } from "../content/modules/weapons";
import { betaRun, scarceModules } from "../content/run";
import { createBattle, powerUp, stepBattle, type BattleState, type Enemy, type EnemyWeapon } from "./battle";
import { buildShip, type InstalledModule, type Module, type Ship, type Weapon } from "./ship";

const hull = { id: "t", name: "T", description: "", maxHull: 30, grid: Array<string>(6).fill("##########") };
const reactor = { ...betaRun.startingModules.reactors[0]!, shape: ["#"], startingEnergy: 10, energyCap: 10 };
const pulse: Weapon = { ...betaRun.startingModules.weapons[0]!, shape: ["#"], trait: undefined };
const rail: Weapon = { ...pulse, id: "t-rail", energyPerShot: 0, ammoPerShot: 1, cooldownSeconds: 4 };
const claw: EnemyWeapon = { name: "Claw", damage: 4, shots: 1, cooldownSeconds: 100 };
const dummy: Enemy = { id: "d", name: "Dummy", hull: 100, challenge: 1, drawing: ["#"], weapons: [], rewards: { credits: 0, fuel: 0 } };

function fit(...entries: [Module, number, number][]): Ship {
  const ship = buildShip(hull, []);
  for (const [module, x, y] of entries) {
    ship.installed.push({ module, x, y, rotation: 0, uid: ship.nextUid++, upgrades: 0 } as InstalledModule);
  }
  return ship;
}
const fight = (ship: Ship, enemy: Enemy = dummy, ammo = 0) => createBattle(ship, enemy, 1, { fuel: 20, ammo, goods: [] });
const step = (state: BattleState, count = 1) => {
  for (let i = 0; i < count; i++) state = stepBattle(state).state;
  return state;
};
/** Makes the enemy's guns due on the next step. */
function primed(state: BattleState): BattleState {
  for (const gun of state.enemy.weapons) gun.charge = gun.cooldownSteps;
  return state;
}

it("sells all four at beta ports, with the Rare ones held scarce", () => {
  const sold = betaRun.port.modules;
  expect(sold).toEqual(expect.arrayContaining([cowardsCore, bounceScreen, jumperCables, bloodLance]));
  expect([cowardsCore.price, bounceScreen.price, jumperCables.price, bloodLance.price]).toEqual([34, 26, 24, 42]);
  expect(scarceModules).toEqual(expect.arrayContaining(["cowards-core", "blood-lance"]));
  expect(scarceModules).not.toContain("bounce-screen");
});

describe("Coward’s core", () => {
  const rate = (ship: Ship) => powerUp(ship).reactors[0]!.energyPerSecond;

  it("makes 3 energy a second only while the hull is below half", () => {
    const ship = fit([cowardsCore, 0, 0]);
    expect(rate(ship)).toBe(1);
    expect(rate({ ...ship, hull: 15 })).toBe(1);
    expect(rate({ ...ship, hull: 14 })).toBe(3);
  });

  it("rises and falls with the hull during a fight, and burns fuel faster while raised", () => {
    // A fight nobody can win ends at once, so the dummy needs a gun.
    let battle = fight(fit([cowardsCore, 0, 0]), { ...dummy, weapons: [claw] });
    expect(battle.reactors[0]).toMatchObject({ energyPerSecond: 1, energyPerFuel: 33 });
    battle.hull = 14;
    battle = step(battle);
    expect(battle.reactors[0]).toMatchObject({ energyPerSecond: 3, energyPerFuel: 33 });
    expect(step(battle).reactors[0]!.energyPerSecond).toBe(3);
    battle.hull = 15;
    expect(step(battle).reactors[0]!.energyPerSecond).toBe(1);
  });
});

describe("Bounce screen", () => {
  const shielded = (enemy: Partial<Enemy> = {}) => {
    const battle = fight(fit([reactor, 0, 0], [bounceScreen, 2, 0]), { ...dummy, weapons: [claw], ...enemy });
    battle.shields[0]!.points = 3;
    return primed(battle);
  };

  it("costs the attacker 1 hull for a shot it stops any of", () => {
    const after = step(shielded());
    expect(after.shields[0]!.points).toBe(0);
    expect(after.hull).toBe(29);
    expect(after.enemy.hull).toBe(99);
  });

  it("does nothing to a shot it holds no points against", () => {
    const empty = shielded();
    empty.shields[0]!.points = 0;
    expect(step(empty).enemy.hull).toBe(100);
    expect(step(shielded({ weapons: [{ ...claw, piercing: true }] })).enemy.hull).toBe(100);
  });

  it("can finish a ship off", () => {
    expect(step(shielded({ hull: 1 })).outcome).toBe("won");
  });
});

describe("Jumper cables", () => {
  // The cable sits between the guns at (1,0), with a third gun out of reach.
  const wired = () => fit(
    [reactor, 9, 5], [pulse, 0, 0], [jumperCables, 1, 0], [pulse, 2, 0], [rail, 1, 1], [pulse, 5, 0]);
  const charges = (state: BattleState) => state.weapons.map((gun) => gun.charge);
  const firing = () => {
    const battle = fight(wired(), dummy, 10);
    for (const gun of battle.weapons) gun.allocation = 0;
    battle.weapons[0]!.charge = pulse.energyPerShot;
    return battle;
  };

  it("gives every other gun beside it a second of charge when one of them fires", () => {
    const after = step(firing());
    // A pulse laser takes 2.5 energy a second at full power. The rail gun charges by time.
    expect(charges(after)[0]).toBe(0);
    expect(charges(after)[1]).toBeCloseTo(2.5);
    expect(after.weapons[2]!.charge).toBe(10 + 1);
    expect(charges(after)[3]).toBe(0);
  });

  it("never overfills a gun, and passes a stunned one by", () => {
    const nearly = firing();
    nearly.weapons[1]!.charge = pulse.energyPerShot - 1;
    nearly.weapons[2]!.stunLeft = 100;
    const before = nearly.weapons[2]!.charge;
    const after = step(nearly);
    expect(after.weapons[2]!.charge).toBe(before);
    // Filled to the top, so it fired in the same step.
    expect(after.weapons[1]!.fired).toBe(1);
  });

  it("does nothing with a single gun beside it", () => {
    const lone = fit([reactor, 9, 5], [pulse, 0, 0], [jumperCables, 1, 0]);
    expect(fight(lone).weapons[0]).not.toHaveProperty("jumps");
  });

  it("leaves the guns alone while the cable is in cargo", () => {
    const ship = wired();
    ship.installed = ship.installed.filter((owned) => owned.module !== jumperCables);
    ship.stowed.push({ uid: 20, module: jumperCables, upgrades: 0 });
    expect(fight(ship).weapons.every((gun) => !gun.jumps)).toBe(true);
  });
});

describe("Blood lance", () => {
  const due = (enemy: Partial<Enemy> = {}, hull = 10) => {
    const battle = fight({ ...fit([reactor, 0, 0], [bloodLance, 2, 0]), hull }, { ...dummy, weapons: [claw], ...enemy });
    battle.weapons[0]!.charge = bloodLance.energyPerShot;
    return battle;
  };

  it("repairs 1 hull for a shot that damages the enemy hull", () => {
    const after = step(due());
    expect(after.enemy.hull).toBe(96);
    expect(after.hull).toBe(11);
  });

  it("repairs nothing for a shot a shield holds whole, and never past the maximum", () => {
    const held = due();
    held.enemy.shieldPoints = 4;
    held.enemy.shields = { capacity: 4, restoreSeconds: 100 };
    expect(step(held).enemy.hull).toBe(100);
    expect(step(held).hull).toBe(10);
    expect(step(due({}, 30)).hull).toBe(30);
  });

  it("repairs nothing for a miss", () => {
    expect(step(due({ evasion: 1 })).hull).toBe(10);
  });
});
