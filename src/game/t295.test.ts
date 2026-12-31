import { describe, expect, it } from "vitest";
import { betaRun } from "../content/run";
import { createBattle, stepBattle, type BattleState, type Enemy, type EnemyWeapon } from "./battle";
import { alreadyOwned } from "./port";
import { advanceBattle, applyAction, battleReport, createRun, type RunState } from "./run";
import { buildShip, maxHull, type InstalledModule, type Item, type Module, type Ship, type Weapon } from "./ship";

const item = (id: string) => betaRun.port.items.find((entry) => entry.id === id)!;
const hull = { id: "t", name: "T", description: "", maxHull: 30, grid: Array<string>(6).fill("##########") };
const reactor = { ...betaRun.startingModules.reactors[0]!, shape: ["#"], startingEnergy: 12, energyCap: 12 };
const pulse: Weapon = { ...betaRun.startingModules.weapons[0]!, shape: ["#"], trait: undefined };
const rail: Weapon = { ...pulse, id: "t-rail", energyPerShot: 0, ammoPerShot: 0, cooldownSeconds: 4 };
const claw: EnemyWeapon = { name: "Claw", damage: 4, shots: 1, cooldownSeconds: 100 };
const dummy: Enemy = { id: "d", name: "Dummy", hull: 100, challenge: 1, drawing: ["#"], weapons: [claw], rewards: { credits: 0, fuel: 0 } };

function fit(items: Item[], modules: Module[] = [reactor, pulse, rail]): Ship {
  const ship = buildShip(hull, []);
  modules.forEach((module, x) => ship.installed.push({ module, x: x * 2, y: 0, rotation: 0, uid: ship.nextUid++, upgrades: 0 } as InstalledModule));
  for (const it of items) ship.items.push({ uid: ship.nextUid++, item: it });
  return ship;
}
const fight = (ship: Ship, enemy: Enemy = dummy, fuel = 20, escorts: Enemy[] = []) =>
  createBattle(ship, enemy, 1, { fuel, ammo: 10, goods: [] }, false, escorts);
const step = (state: BattleState, count = 1) => {
  for (let i = 0; i < count; i++) state = stepBattle(state).state;
  return state;
};
/** Makes the enemy's guns due on the next step, with the player's guns empty. */
function primed(state: BattleState): BattleState {
  for (const gun of state.enemy.weapons) gun.charge = gun.cooldownSteps;
  for (const gun of state.weapons) {
    gun.charge = 0;
    gun.allocation = 0;
  }
  return state;
}

it("sells the four at beta ports, one a ship", () => {
  const sold = ["dead-mans-switch", "overflow-coil", "chain-reaction", "scar-tissue"].map(item);
  expect(sold.map(({ price }) => price)).toEqual([38, 27, 36, 34]);
  expect(sold.every(({ unique }) => unique)).toBe(true);
});

describe("Dead man’s switch", () => {
  const dying = (items = [item("dead-mans-switch")]) => primed(fight({ ...fit(items), hull: 3 }));

  it("leaves 1 hull and loaded guns once, and the next killing hit counts", () => {
    const saved = step(dying());
    expect(saved).toMatchObject({ hull: 1, switched: true });
    expect(saved.outcome).toBeUndefined();
    expect(saved.weapons.map((gun) => gun.charge)).toEqual([pulse.energyPerShot, expect.any(Number)]);
    expect(saved.weapons[1]!.charge).toBe(saved.weapons[1]!.cooldownSteps);
    for (const gun of saved.enemy.weapons) gun.charge = gun.cooldownSteps;
    saved.weapons.forEach((gun) => (gun.charge = 0));
    expect(step(saved).outcome).toBe("lost");
  });

  it("stops the rest of the volley that set it off", () => {
    const rivets = primed(fight({ ...fit([item("dead-mans-switch")]), hull: 1 }, { ...dummy, weapons: [{ ...claw, damage: 1, shots: 3 }] }));
    const after = step(rivets, 5);
    expect(after).toMatchObject({ hull: 1, switched: true });
    expect(after.outcome).toBeUndefined();
  });

  it("does nothing without the mod", () => {
    expect(step(dying([])).outcome).toBe("lost");
  });

  it("also catches a last tick of Overheat", () => {
    const burning = primed(fight({ ...fit([item("dead-mans-switch")]), hull: 2 }, { ...dummy }));
    burning.heat = 5;
    burning.enemy.weapons[0]!.charge = 0;
    expect(step(burning)).toMatchObject({ hull: 1, switched: true });
  });
});

describe("Scar tissue", () => {
  const scarred = (hullNow: number) => primed(fight({ ...fit([item("scar-tissue")]), hull: hullNow }));

  it("grows 4 maximum hull and repairs 4 when a hit takes the hull below half", () => {
    // 15 of 30 is not below half yet.
    const after = step(scarred(18));
    expect(after).toMatchObject({ hull: 18, maxHull: 34, scarred: 4 });
  });

  it("waits while the hull stays at half or more, and ignores a fight begun below it", () => {
    expect(step(scarred(19))).toMatchObject({ hull: 15, maxHull: 30 });
    expect(step(scarred(14))).toMatchObject({ hull: 10, maxHull: 30 });
  });

  it("fires once a fight", () => {
    const once = step(scarred(18));
    once.hull = 17;
    for (const gun of once.enemy.weapons) gun.charge = gun.cooldownSteps;
    expect(step(once)).toMatchObject({ hull: 13, maxHull: 34 });
  });
});

describe("Overflow coil", () => {
  const idle = (enemy: Enemy = dummy, fuel = 20) => {
    const battle = fight(fit([item("overflow-coil")], [reactor]), enemy, fuel);
    return battle;
  };

  it("burns fuel with the store full and deals 1 damage for every 4 spare energy", () => {
    // A Fission core makes 3 a second, so 4 seconds spare 12 energy.
    const after = step(idle(), 40);
    expect(after.enemy.hull).toBe(97);
    expect(after.fuel).toBeLessThan(20);
    expect(step(fight(fit([], [reactor]), dummy), 40).fuel).toBe(20);
  });

  it("is stopped by shields first, and stops with the fuel", () => {
    const screened = idle();
    screened.enemy.shieldPoints = 2;
    screened.enemy.shields = { capacity: 2, restoreSeconds: 1000 };
    expect(step(screened, 40)).toMatchObject({ enemy: { hull: 99, shieldPoints: 0 } });
    expect(step(idle(dummy, 0), 40).enemy.hull).toBe(100);
  });
});

describe("Chain reaction", () => {
  const second: Enemy = { ...dummy, id: "e", name: "Other" };
  const killing = (items = [item("chain-reaction")]) => {
    const battle = fight(fit(items), { ...dummy, hull: 1 }, 20, [second]);
    for (const gun of battle.weapons) gun.allocation = 0;
    battle.weapons[0]!.charge = pulse.energyPerShot;
    return battle;
  };

  it("adds half a charge to every weapon for a destroyed ship", () => {
    const after = step(killing());
    expect(after.enemy.hull).toBeLessThanOrEqual(0);
    // The pulse laser had fired. The rail gun had one step of its own.
    expect(after.weapons[0]!.charge).toBe(pulse.energyPerShot / 2);
    expect(after.weapons[1]!.charge).toBe(1 + after.weapons[1]!.cooldownSteps / 2);
    expect(step(killing([])).weapons[0]!.charge).toBe(0);
  });
});

describe("what a fight leaves on the ship", () => {
  const afterFight = (patch: Partial<BattleState>): RunState => {
    let run = createRun(betaRun, 3);
    if (run.stage.name !== "pickShip") throw new Error();
    run = applyAction(betaRun, run, { type: "pickShip", designId: run.stage.offers[0]!.design.id });
    run = applyAction(betaRun, run, { type: "takeBonus", index: 0 });
    if (run.stage.name !== "port") throw new Error();
    const ship = { ...run.stage.ship };
    ship.items = [...ship.items, { uid: 900, item: item("dead-mans-switch") }, { uid: 901, item: item("scar-tissue") }];
    run = applyAction(betaRun, { ...run, stage: { ...run.stage, ship } }, { type: "undock" });
    run = applyAction(betaRun, run, { type: "travel", to: "1-0" });
    while (run.stage.name === "battle" && !run.stage.battle.outcome) run = advanceBattle(run, 1).state;
    if (run.stage.name !== "battle") throw new Error("Expected a battle");
    return { ...run, stage: { ...run.stage, battle: { ...run.stage.battle, outcome: "won", ...patch } } };
  };

  it("keeps the grown hull and drops the spent switch, which shops then withhold", () => {
    const run = afterFight({ switched: true, scarred: 4, maxHull: 100, hull: 5 });
    if (run.stage.name !== "battle") throw new Error();
    const before = maxHull(run.stage.ship);
    expect(battleReport(run)).toMatchObject({ switched: true, scarred: 4 });
    const left = applyAction(betaRun, run, { type: "leaveBattle" });
    if (left.stage.name !== "travel") throw new Error();
    const ship = left.stage.ship;
    expect(maxHull(ship)).toBe(before + 4);
    expect(ship.items.map(({ item: held }) => held.id)).not.toContain("dead-mans-switch");
    expect(ship.items.map(({ item: held }) => held.id)).toContain("scar-tissue");
    expect(alreadyOwned(ship, item("dead-mans-switch"))).toBe(true);
  });
});
