import { describe, expect, it } from "vitest";
import { betaRun } from "../content/run";
import { feedHopper } from "../content/modules/cargoBays";
import { weldingPlant } from "../content/modules/reactors";
import { betaWeapons, heirloomGun } from "../content/modules/weapons";
import { scrap } from "../content/tradeGoods";
import { applyBattleAction, createBattle, stepBattle, volleyCost, type BattleState, type Enemy, type EnemyWeapon } from "./battle";
import { applyAction, advanceBattle, createRun, type RunState } from "./run";
import {
  buildShip, canUpgrade, cellsOf, maxHull, moduleOnShip, moveCell, moveSpots, canLift,
  type InstalledModule, type Item, type Module, type Rotation, type Ship, type Weapon,
} from "./ship";
import { stepVolleys } from "./volleys.testing";

const item = (id: string) => betaRun.port.items.find(i => i.id === id)!;
const part = (id: string) => betaRun.port.modules.find(m => m.id === id)!;
const hull = { id: "t", name: "T", description: "", maxHull: 30, grid: Array<string>(6).fill("##########") };
const reactor = { ...betaRun.startingModules.reactors[0]!, shape: ["#"], startingEnergy: 0, energyCap: 10 };
const pulse: Weapon = { ...betaRun.startingModules.weapons[0]!, shape: ["#"], trait: undefined };
const jets = { ...part("vector-jets"), shape: ["#"] } as Module;
const claw: EnemyWeapon = { name: "Claw", damage: 4, shots: 1, cooldownSeconds: 100 };
const dummy: Enemy = { id: "d", name: "Dummy", hull: 100, challenge: 1, drawing: ["#"], weapons: [], rewards: { credits: 0, fuel: 0 } };

function fit(items: Item[], ...entries: [Module, number, number, Rotation?][]): Ship {
  const ship = buildShip(hull, []);
  for (const [module, x, y, rotation = 0] of entries) {
    ship.installed.push({ module, x, y, rotation, uid: ship.nextUid++, upgrades: 0 } as InstalledModule);
  }
  for (const it of items) ship.items.push({ uid: ship.nextUid++, item: it });
  return ship;
}
const stats = (ship: Ship, index: number) => moduleOnShip(ship, ship.installed[index]!);
const fight = (ship: Ship, enemy: Enemy = dummy, ammo = 0, goods: { good: typeof scrap; units: number }[] = []) =>
  createBattle(ship, enemy, 1, { fuel: 20, ammo, goods });
/** Makes the enemy's guns due on the next step. */
function primed(state: BattleState): BattleState {
  for (const gun of state.enemy.weapons) gun.charge = gun.cooldownSteps;
  return state;
}

describe("Last gun", () => {
  const last = part("last-gun");

  it("doubles its damage only while it is the one weapon on the deck", () => {
    expect(stats(fit([], [last, 0, 0]), 0)).toMatchObject({ damage: 16 });
    expect(stats(fit([], [last, 0, 0], [pulse, 4, 0]), 0)).toMatchObject({ damage: 8 });
    // A packed gun is not on the deck.
    const packed = fit([], [last, 0, 0]);
    packed.stowed.push({ uid: 9, module: pulse, upgrades: 0 });
    expect(stats(packed, 0)).toMatchObject({ damage: 16 });
  });
});

describe("Backdraft", () => {
  const backdraft = part("backdraft");

  it("adds 4 Overheat only while it touches a thruster", () => {
    expect(stats(fit([], [backdraft, 0, 0], [jets, 3, 0]), 0)).toMatchObject({ overheat: 4 });
    expect(stats(fit([], [backdraft, 0, 0], [jets, 3, 1]), 0)).not.toHaveProperty("overheat");
  });
});

describe("Welding plant", () => {
  it("makes 1 more energy a second for each weapon it touches", () => {
    // The plant fills (0,0), (1,0) and (0,1).
    expect(stats(fit([], [weldingPlant, 0, 0]), 0)).toMatchObject({ energyPerSecond: 3 });
    const two = fit([], [weldingPlant, 0, 0], [pulse, 2, 0], [pulse, 0, 2], [pulse, 5, 5]);
    expect(stats(two, 0)).toMatchObject({ energyPerSecond: 5 });
    expect(fight(two).reactors[0]!.energyPerSecond).toBe(5);
  });
});

describe("Feed hopper", () => {
  const ammoGun: Weapon = { ...pulse, energyPerShot: 0, ammoPerShot: 2, cooldownSeconds: 1, damage: 1 };

  it("makes every fourth ammo volley free, even from an empty hold, and counts from nothing each fight", () => {
    const ship = fit([], [ammoGun, 0, 0], [{ ...feedHopper, shape: ["#"] }, 1, 0], [reactor, 3, 0]);
    let state = fight(ship, dummy, 6);
    for (let volley = 0; volley < 4; volley++) {
      state.weapons[0]!.charge = state.weapons[0]!.cooldownSteps;
      state = stepVolleys(state).state;
    }
    expect([state.ammo, state.enemy.hull]).toEqual([0, 96]);
    expect(fight(ship, dummy, 6).hopper).toEqual({ every: 4, volleys: 0 });
    expect(volleyCost(state, state.weapons[0]!)).toBe(2);
  });

  it("holds ammo only", () => {
    expect(feedHopper).toMatchObject({ holds: "ammo", capacity: 20 });
    expect(canUpgrade(feedHopper)).toBe(false);
  });
});

describe("Evasion dynamo", () => {
  it("puts 2 energy into the emptiest reactor on a dodge, and no more than fits", () => {
    const ship = fit([item("evasion-dynamo")], [reactor, 0, 0], [reactor, 2, 0]);
    const state = primed(fight(ship, { ...dummy, weapons: [claw] }));
    state.chaff = 1;
    state.reactors[0]!.energy = 9;
    state.reactors[1]!.energy = 3;
    state.fuel = 0;
    const after = stepBattle(state).state;
    expect(after.reactors.map(r => r.energy)).toEqual([9, 5]);
    expect(after.hull).toBe(30);

    const full = primed(fight(fit([item("evasion-dynamo")], [reactor, 0, 0]), { ...dummy, weapons: [claw] }));
    full.chaff = 1;
    full.reactors[0]!.energy = 9;
    expect(stepBattle(full).state.reactors[0]!.energy).toBe(10);
  });
});

describe("Counterclaim", () => {
  const ship = () => fit([item("counterclaim")], [reactor, 0, 0]);

  it("costs the enemy the hull you lose to its shots, and nothing for a miss", () => {
    const state = primed(fight(ship(), { ...dummy, weapons: [claw] }));
    const after = stepBattle(state).state;
    expect([after.hull, after.enemy.hull]).toEqual([26, 96]);
    state.chaff = 1;
    expect(stepBattle(state).state.enemy.hull).toBe(100);
  });

  it("can win the fight, but not for a ship that has been destroyed", () => {
    const enemy = { ...dummy, hull: 4, weapons: [claw] };
    expect(stepBattle(primed(fight(ship(), enemy))).state.outcome).toBe("won");
    const dying = primed(fight(ship(), enemy));
    dying.hull = 4;
    expect(stepBattle(dying).state.outcome).toBe("lost");
  });

  it("is never sold, given at a port or carried at the start", () => {
    for (let seed = 0; seed < 300; seed++) {
      const run = createRun(betaRun, seed);
      if (run.stage.name !== "pickShip") throw new Error();
      for (const ship of run.stage.offers) expect(ship.items.map(i => i.item.id)).not.toContain("counterclaim");
      const docked = applyAction(betaRun, run, { type: "pickShip", designId: run.stage.offers[0]!.design.id });
      if (docked.stage.name !== "bonus") throw new Error();
      expect(docked.stage.shop.items.map(o => o.goods.id)).not.toContain("counterclaim");
      for (const bonus of docked.stage.bonuses) if (bonus.kind === "item") expect(bonus.item.id).not.toBe("counterclaim");
    }
  });
});

describe("Crash pads", () => {
  const ship = () => fit([item("crash-pads")], [reactor, 0, 0]);
  const enemy = { ...dummy, weapons: [{ ...claw, shots: 2 }] };

  it("blocks up to 3 of the first shot to reach the hull, once, and only with Scrap aboard", () => {
    const state = primed(fight(ship(), enemy, 0, [{ good: scrap, units: 2 }]));
    const after = stepVolleys(state).state;
    // 4 less 3, then the whole 4.
    expect([after.hull, after.padsSpent]).toEqual([25, true]);
    expect(stepVolleys(primed(fight(ship(), enemy))).state.hull).toBe(22);
  });

  it("takes the unit of Scrap from the hold as it is used, and no more", () => {
    const run = createRun(betaRun, 3);
    const battle = primed(fight(ship(), enemy, 0, [{ good: scrap, units: 2 }]));
    const inFight: RunState = { ...run, goods: [{ good: scrap, units: 2 }], stage: { name: "battle", ship: ship(), battle } };
    const after = advanceBattle(inFight, 5).state;
    expect(after.goods).toEqual([{ good: scrap, units: 1 }]);
    expect(advanceBattle(after, 5).state.goods).toEqual([{ good: scrap, units: 1 }]);
  });
});

describe("Heirloom gun", () => {
  it("grows by 1 damage and 1 second for each ship it kills, at the same draw", () => {
    const ship = fit([], [heirloomGun, 0, 0], [reactor, 3, 0]);
    let state = fight(ship, { ...dummy, hull: 1 });
    state.weapons[0]!.charge = state.weapons[0]!.energyPerShot;
    state = stepBattle(state).state;
    expect(state.outcome).toBe("won");
    expect(state.weapons[0]!).toMatchObject({ kills: 1, damage: 2, cooldownSteps: 60, energyPerShot: 3 });
    ship.installed[0]!.kills = 3;
    expect(stats(ship, 0)).toMatchObject({ damage: 4, cooldownSeconds: 8, energyPerShot: 4 });
  });

  it("keeps the kills on the gun after the fight, and counts no drone", () => {
    const base = createRun(betaRun, 3);
    const ship = fit([], [heirloomGun, 0, 0], [reactor, 3, 0]);
    const battle = fight(ship, { ...dummy, hull: 1 });
    battle.weapons[0]!.charge = battle.weapons[0]!.energyPerShot;
    const node = Object.values(base.map).find(n => n.kind === "battle")!;
    const won = advanceBattle({ ...base, currentNodeId: node.id, stage: { name: "battle", ship, battle } }, 1).state;
    const left = applyAction(betaRun, won, { type: "leaveBattle" });
    if (left.stage.name !== "travel") throw new Error();
    expect(left.stage.ship.installed[0]!.kills).toBe(1);

    const tow = fight(ship, { ...dummy, weapons: [{ name: "Tow", damage: 1, shots: 1, cooldownSeconds: 100, launch: { units: 1, seconds: 100, deployed: true } }] });
    tow.enemy.weapons[0]!.droneHull = 1;
    const aimed = applyBattleAction(tow, { type: "target", uid: tow.weapons[0]!.uid, aim: "drone" });
    aimed.weapons[0]!.charge = aimed.weapons[0]!.energyPerShot;
    expect(stepBattle(aimed).state.weapons[0]!.kills).toBe(0);
  });

  it("comes only as a starting bonus", () => {
    expect(betaRun.port.modules.map(m => m.id)).not.toContain("heirloom-gun");
  });
});

/** A beta run at the space port whose bonuses include one of the given kind. */
function offering(kind: "glassGunner" | "heirloom") {
  for (let seed = 1; seed < 500; seed++) {
    const run = createRun(betaRun, seed);
    if (run.stage.name !== "pickShip") throw new Error();
    const docked = applyAction(betaRun, run, { type: "pickShip", designId: run.stage.offers[0]!.design.id });
    if (docked.stage.name !== "bonus") throw new Error();
    const index = docked.stage.bonuses.findIndex(b => kind === "glassGunner" ? b.kind === kind
      : b.kind === "module" && b.module.id === "heirloom-gun");
    if (index >= 0) return { run: docked, index, ship: docked.stage.ship };
  }
  throw new Error(`No seed offers ${kind}`);
}

describe("Glass gunner", () => {
  it("doubles the starting gun and cuts maximum hull by a third", () => {
    const { run, index, ship } = offering("glassGunner");
    const gun = ship.installed.find(m => m.module.type === "weapon")!;
    const before = moduleOnShip(ship, gun) as Weapon;
    const after = applyAction(betaRun, run, { type: "takeBonus", index });
    if (after.stage.name !== "port") throw new Error();
    const next = after.stage.ship;
    expect((moduleOnShip(next, next.installed.find(m => m.uid === gun.uid)!) as Weapon).damage).toBe(before.damage * 2);
    expect(maxHull(next)).toBe(maxHull(ship) - Math.floor(maxHull(ship) / 3));
    expect(next.hull).toBe(maxHull(next));
  });

  it("and the Heirloom gun share one slot, so no port offers both", () => {
    const { run, index } = offering("heirloom");
    if (run.stage.name !== "bonus") throw new Error();
    expect(index).toBe(run.stage.bonuses.length - 1);
    expect(run.stage.bonuses.some(b => b.kind === "glassGunner")).toBe(false);
  });
});

describe("Recut hull", () => {
  const ship = () => buildShip({ ...hull, grid: ["###.", "###.", "...."] }, []);

  it("moves an empty cell to the edge, and refuses cells that would tear the deck or hold a module", () => {
    const moved = moveCell(ship(), { x: 0, y: 1 }, { x: 3, y: 0 });
    expect(moved.design.grid).toEqual(["####", ".##.", "...."]);
    expect(cellsOf(moved.design.grid)).toHaveLength(6);
    const line = buildShip({ ...hull, grid: ["###"] }, []);
    expect(canLift(line, { x: 1, y: 0 })).toBe(false);
    expect(canLift(line, { x: 0, y: 0 })).toBe(true);
    expect(canLift(fit([], [reactor, 0, 0]), { x: 0, y: 0 })).toBe(false);
    expect(moveSpots(ship(), { x: 0, y: 1 })).not.toContainEqual({ x: 0, y: 1 });
    expect(() => moveCell(ship(), { x: 0, y: 1 }, { x: 8, y: 8 })).toThrow(/edge/);
  });

  it("costs 20 credits for up to three moves", () => {
    const base = createRun(betaRun, 2);
    if (base.stage.name !== "pickShip") throw new Error();
    const stage = { name: "event" as const, eventId: "recut-hull", ship: ship() };
    expect(() => applyAction(betaRun, { ...base, credits: 19, stage }, { type: "choose", index: 0 })).toThrow(/credits/i);
    let run = applyAction(betaRun, { ...base, credits: 20, stage }, { type: "choose", index: 0 });
    expect(run.credits).toBe(0);
    for (let move = 0; move < 3; move++) {
      if (run.stage.name !== "event") throw new Error();
      const deck = run.stage.ship;
      const from = cellsOf(deck.design.grid).find(c => moveSpots(deck, c).length)!;
      run = applyAction(betaRun, run, { type: "recutCell", from, to: moveSpots(deck, from)[0]! });
    }
    if (run.stage.name !== "event") throw new Error();
    expect(cellsOf(run.stage.ship.design.grid)).toHaveLength(6);
    expect(() => applyAction(betaRun, run, { type: "recutCell", from: { x: 0, y: 0 }, to: { x: 4, y: 4 } })).toThrow(/no cells/);
    expect(applyAction(betaRun, run, { type: "leaveEvent" }).stage.name).toBe("travel");
  });
});

it("builds all ten entries into beta", () => {
  expect(betaWeapons.map(w => w.id)).toEqual(expect.arrayContaining(["backdraft", "last-gun"]));
  expect(["welding-plant", "feed-hopper"].every(id => part(id))).toBe(true);
  expect(["evasion-dynamo", "counterclaim", "crash-pads"].every(id => item(id))).toBe(true);
  expect(betaRun.events.some(e => e.id === "recut-hull")).toBe(true);
  expect(betaRun.port.bonus.special?.heirloom.id).toBe("heirloom-gun");
});
