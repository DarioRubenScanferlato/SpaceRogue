import { describe, expect, it } from "vitest";
import { factions } from "../content/factions";
import { betaRun } from "../content/run";
import { createBattle, enemyShotSeconds, stepBattle, type BattleState, type Enemy } from "./battle";
import { startBattle } from "./event";
import { joinFaction } from "./factions";
import { advanceBattle, applyAction, battleReport, createRun, type RunState } from "./run";
import { supportFleet } from "./support";
import { encounterFleet, generateEnemy, splitFleet } from "./variants";

const run = createRun(betaRun, 3);
if (run.stage.name !== "pickShip") throw new Error("Expected offers");
const offer = run.stage.offers[0]!;
/** A ship with no ship mod that outlasts any of these fights, so that the enemy's guns can be watched. */
const ship = { ...offer, hull: 999, items: [] };
const supplies = { fuel: 500, ammo: 0, credits: 40 };

const template = (id: string) => betaRun.enemies.find((enemy) => enemy.id === id)!;
const join = (enemy: Enemy) => joinFaction(factions, [enemy] as const)[0]!;

/** With every module off and no evasion, only the enemy does anything. */
function helpless(enemy: Enemy, seed = 7): BattleState {
  const battle = createBattle(ship, enemy, seed, supplies);
  return {
    ...battle,
    weapons: battle.weapons.map((gun) => ({ ...gun, allocation: 0 })),
    shields: [], devices: [], passiveEvasion: 0, passiveVanes: 0,
  };
}

/** Steps until the battle reaches `seconds`, keeping the step of every enemy shot. */
function watch(start: BattleState, seconds: number) {
  let battle = start;
  const shots: number[] = [];
  while (!battle.outcome && battle.step < seconds * 10) {
    const after = stepBattle(battle);
    battle = after.state;
    if (after.events.some((event) => event.type === "shot" && event.by === "enemy")) shots.push(battle.step);
  }
  return { battle, shots };
}

const gaps = (shots: number[]) => shots.slice(1).map((at, i) => at - shots[i]!);

describe("membership", () => {
  it("gives each approved enemy its faction and leaves the others alone", () => {
    const member = (id: string) => join(template(id) ?? betaRun.laterActs![0]!.enemies.find((e) => e.id === id)!).faction?.id;
    expect(["scrap-skiff", "ore-crawler", "bastion-picket", "lancer-interceptor", "static-wisp", "corsair-cutter", "cinder-moth"]
      .map(member)).toEqual(["armrest", "armrest", "dominion", "dominion", "omnigrasp", "omnigrasp", "long-table"]);
    expect(["scrapper-tender", "pyre-carrier", "wooden-frigate", "corsair-support"].map(member)).toEqual([undefined, undefined, undefined, undefined]);
  });

  it("keeps the faction on every wing, but not on a support ship", () => {
    const lead = generateEnemy(template("scrap-skiff"), 3);
    expect(joinFaction(factions, splitFleet(lead, 3)).map((wing) => wing.faction?.id)).toEqual(["armrest", "armrest", "armrest"]);
    expect(joinFaction(factions, supportFleet(lead, "repair")).map((one) => one.faction?.id)).toEqual(["armrest", undefined]);
  });

  /** The replay in docs/content/factions.md: seed 1, the first connection at every jump. */
  it("flies factions on map encounters only", () => {
    let state: RunState = createRun(betaRun, 1);
    if (state.stage.name !== "pickShip") throw new Error("Expected offers");
    const picked = state.stage.offers[0]!;
    const path = [state.currentNodeId];
    while (state.map[path.at(-1)!]!.connections.length) path.push(state.map[path.at(-1)!]!.connections[0]!.to);
    const at = (id: string): RunState => ({ ...state, currentNodeId: id, stage: { name: "travel", ship: picked } });
    const fought = ["1-0", "2-0", "5-0", "11-0"].map((id) => {
      expect(path).toContain(id);
      const enemy = template(state.map[id]!.encounter!);
      const opened = startBattle(betaRun, at(id), picked, enemy);
      if (opened.stage.name !== "battle") throw new Error("Expected a battle");
      return [enemy.id, opened.stage.battle.enemy.faction?.id];
    });
    expect(fought).toEqual([["ore-crawler", "armrest"], ["cinder-moth", "long-table"], ["static-wisp", "omnigrasp"], ["bastion-picket", "dominion"]]);
    // A guard or an event fight against the same template keeps its own rules.
    const elsewhere = Object.values(state.map).find((node) => node.kind === "event")!;
    const ambush = startBattle(betaRun, at(elsewhere.id), picked, template("static-wisp"));
    expect(ambush.stage.name === "battle" && ambush.stage.battle.enemy.faction).toBeFalsy();
    expect(ambush.stage.name === "battle" && ambush.stage.battle.bill).toBeFalsy();
  });
});

describe("Armrest momentum", () => {
  const skiff = template("scrap-skiff");

  it("shortens the reload every ten seconds, up to 40%", () => {
    expect(new Set(gaps(watch(helpless(skiff), 100).shots))).toEqual(new Set([80]));
    const { shots } = watch(helpless(join(skiff)), 100);
    // The first volley is still 8 seconds away, so a quick kill meets no bonus at all.
    expect(shots[0]).toBe(80);
    // Each change lands partway through a reload.
    expect(gaps(shots).slice(0, 4)).toEqual([75, 71, 67, 63]);
    // 8 / 1.4 seconds, in whole steps.
    expect(new Set(gaps(shots).slice(5))).toEqual(new Set([58]));
  });

  it("counts down to the step each shot leaves on", () => {
    let battle = helpless(join(skiff));
    let due: number | undefined;
    let fired = 0;
    while (fired < 6) {
      due ??= battle.step + Math.round(enemyShotSeconds(battle.enemy, battle.enemy.weapons[0]!) * 10);
      const after = stepBattle(battle);
      battle = after.state;
      if (!after.events.some((event) => event.type === "shot" && event.by === "enemy")) continue;
      expect(battle.step).toBe(due);
      due = undefined;
      fired++;
    }
  });

  it("is offset by slowing the gun", () => {
    const slowed = helpless(join(skiff));
    slowed.enemy.weapons[0]!.slowLeft = 1000;
    expect(watch(slowed, 30).shots[0]).toBeGreaterThan(watch(helpless(skiff), 30).shots[0]!);
  });
});

describe("Dominion parade armour", () => {
  const lancer = template("lancer-interceptor");

  it("adds 1 plating until half hull, then speeds up the guns", () => {
    let battle = helpless(join(lancer));
    expect(battle.enemy.plating).toBe(1);
    battle.enemy.hull = 10;
    battle = stepBattle(battle).state;
    expect(battle.enemy.plating).toBe(1);
    // Exactly half of 18.
    battle.enemy.hull = 9;
    battle = stepBattle(battle).state;
    expect(battle.enemy.plating).toBe(0);
    expect(battle.enemy.unarmoured).toBe(true);
    // A 9 second reload, a quarter faster.
    expect(gaps(watch(battle, 60).shots)).toEqual(expect.arrayContaining([72]));
  });

  it("adds to plating the ship already has, and gives only its own back", () => {
    const plated = join({ ...lancer, plating: 2 });
    let battle = helpless(plated);
    expect(battle.enemy.plating).toBe(3);
    battle.enemy.hull = 1;
    battle = stepBattle(battle).state;
    expect(battle.enemy.plating).toBe(2);
  });

  it("barely touches a big shot", () => {
    const hurt = (damage: number) => {
      const battle = createBattle(ship, join({ ...lancer, evasion: 0 }), 7, supplies);
      const gun = battle.weapons[0]!;
      battle.weapons = [{ ...gun, damage, shots: 1, charge: gun.energyPerShot || gun.cooldownSteps, ammoPerShot: 0, trait: undefined, release: undefined }];
      return lancer.hull - stepBattle(battle).state.enemy.hull;
    };
    expect([hurt(1), hurt(2), hurt(6)]).toEqual([1, 1, 5]);
  });
});

describe("Omnigrasp itemised damage", () => {
  const wisp = template("static-wisp");

  it("bills 2 credits for each shot that reaches the hull, up to 14", () => {
    const once = watch(helpless(join(wisp)), 4.1).battle;
    expect(once.bill).toEqual({ left: 12, charged: 2 });
    expect(watch(helpless(join(wisp)), 120).battle.bill).toEqual({ left: 0, charged: 14 });
    expect(watch(helpless(wisp), 120).battle.bill).toBeUndefined();
  });

  it("takes only what the player has", () => {
    const poor = createBattle(ship, join(wisp), 7, { ...supplies, credits: 3 });
    expect(watch({ ...poor, shields: [], devices: [] }, 120).battle.bill).toEqual({ left: 0, charged: 3 });
    const broke = createBattle(ship, join(wisp), 7, { ...supplies, credits: 0 });
    expect(watch({ ...broke, shields: [], devices: [] }, 120).battle.bill).toEqual({ left: 0, charged: 0 });
  });

  it("costs nothing when a shield or a dodge stops the shot", () => {
    const blocked = helpless(join(wisp));
    blocked.chaff = 100;
    expect(watch(blocked, 60).battle.bill!.charged).toBe(0);
    const shielded = createBattle(ship, join(wisp), 7, supplies);
    const screen = { uid: 99, name: "Screen", reactorUid: -1, allocation: 0, cooldownSteps: 10, energyPerShot: 1, charge: 0, capacity: 100, points: 100 };
    expect(watch({ ...shielded, shields: [screen], devices: [], passiveEvasion: 0 }, 60).battle.bill!.charged).toBe(0);
  });

  it("comes out of the credits when the fight ends, won or escaped", () => {
    const state: RunState = createRun(betaRun, 1);
    if (state.stage.name !== "pickShip") throw new Error("Expected offers");
    const picked = state.stage.offers[0]!;
    const node = Object.values(state.map).find((candidate) => candidate.encounter === "static-wisp")!;
    let fight = startBattle(betaRun, { ...state, credits: 40, currentNodeId: node.id, stage: { name: "travel", ship: picked } }, picked, template("static-wisp"));
    if (fight.stage.name !== "battle") throw new Error("Expected a battle");
    const battle = { ...fight.stage.battle, shields: [], devices: [], passiveEvasion: 0, passiveVanes: 0 };
    battle.weapons = battle.weapons.map((gun) => ({ ...gun, allocation: 0 }));
    fight = advanceBattle({ ...fight, stage: { ...fight.stage, battle } }, 41).state;
    if (fight.stage.name !== "battle") throw new Error("Expected a battle");
    const billed = fight.stage.battle.bill!.charged;
    expect(billed).toBeGreaterThan(0);

    const won: RunState = { ...fight, stage: { ...fight.stage, battle: { ...fight.stage.battle, outcome: "won" } } };
    expect(battleReport(won).billed).toBe(billed);
    expect(applyAction(betaRun, won, { type: "leaveBattle" }).credits).toBe(40 - billed + battleReport(won).credits);

    const burner = { uid: 99, name: "Escape burner", reactorUid: -1, allocation: 0, upkeep: 0, evasion: 0, running: true, escapeStepsLeft: 0 };
    const ready: RunState = { ...fight, stage: { ...fight.stage, battle: { ...fight.stage.battle, devices: [burner] } } };
    expect(applyAction(betaRun, ready, { type: "escape" }).credits).toBe(40 - billed);
  });
});

describe("Long Table low and slow", () => {
  const moth = template("cinder-moth");
  const cleaver = { ...moth, weapons: [{ name: "Cleaver", damage: 3, shots: 1, cooldownSeconds: 4 }] };
  const first = (enemy: Enemy, points = 0) => {
    const battle = helpless(enemy);
    if (points) battle.shields = [{ uid: 99, name: "Screen", reactorUid: -1, allocation: 0, cooldownSteps: 10, energyPerShot: 1, charge: 0, capacity: points, points }];
    const after = watch(battle, 4).battle;
    return { hull: 999 - after.hull, heat: after.heat, points: after.shields[0]?.points };
  };

  it("adds a stack and takes a point off each shot that reaches the hull", () => {
    expect(first(cleaver)).toMatchObject({ hull: 3, heat: 0 });
    expect(first(join(cleaver))).toMatchObject({ hull: 2, heat: 1 });
    // On top of the Ember spitter's own two, whose single damage can't go lower.
    const lit = watch(helpless(join(moth)), 9).battle;
    expect([999 - lit.hull, lit.heat]).toEqual([1, 3]);
  });

  it("lands nothing while a shield point stays up", () => {
    expect(first(join(cleaver), 4)).toEqual({ hull: 0, heat: 0, points: 1 });
    // The shot that takes the last point gets nothing past it.
    expect(first(join(cleaver), 3)).toEqual({ hull: 0, heat: 0, points: 0 });
    expect(first(join(cleaver), 1)).toMatchObject({ hull: 1, heat: 1 });
  });
});

describe("the generated fleet", () => {
  it("is the same ship in its faction as outside it", () => {
    const base = template("scrap-skiff");
    const node = { enemySeed: 41, layer: 1 };
    const [plain] = encounterFleet(base, node);
    const [flagged] = joinFaction(factions, encounterFleet(base, node));
    expect({ ...flagged, faction: undefined }).toEqual({ ...plain, faction: undefined });
  });
});
