import { describe, expect, it } from "vitest";
import { perks } from "../content/perks";
import { betaRun } from "../content/run";
import { createBattle, evasionOf, stepBattle, type BattleState, type Enemy, type EnemyWeapon } from "./battle";
import { dockAfterBoss } from "./port";
import { eventTerms } from "./encounters";
import { whyNot } from "./event";
import { attachPerk, attachReward } from "./refit";
import { Rng } from "./rng";
import { applyAction, createRun, type RunState } from "./run";
import { cellsOf, effectsOf, maxHull, moduleOnShip, type Perk, type Ship } from "./ship";

const perk = (id: string): Perk => perks.find(p => p.id === id)!;
const with_ = (ship: Ship, ...ids: string[]) => ids.reduce((s, id) => attachPerk(s, perk(id)), ship);

/** A beta ship as it leaves the yard. */
function starter(seed = 2): Ship {
  const run = createRun(betaRun, seed);
  if (run.stage.name !== "pickShip") throw new Error();
  const docked = applyAction(betaRun, run, { type: "pickShip", designId: run.stage.offers[0]!.design.id });
  if (docked.stage.name !== "bonus") throw new Error();
  return { ...docked.stage.ship, items: [] };
}

const claw: EnemyWeapon = { name: "Claw", damage: 4, shots: 1, cooldownSeconds: 100 };
const dummy: Enemy = { id: "d", name: "Dummy", hull: 100, challenge: 1, drawing: ["#"], weapons: [claw], rewards: { credits: 0, fuel: 0 } };
const fight = (ship: Ship, enemy: Enemy = dummy) => createBattle(ship, enemy, 1, { fuel: 20, ammo: 20, goods: [] });
/** Makes the enemy's guns due on the next step. */
function primed(state: BattleState): BattleState {
  for (const gun of state.enemy.weapons) gun.charge = gun.cooldownSteps;
  return state;
}

/** The act reward a run is offered after its first station. */
function offer(seed: number, ship = starter()) {
  const stage = dockAfterBoss(betaRun.port, ship, new Rng(seed), 0);
  if (stage.name !== "bonus") throw new Error();
  return stage.bonuses.map(b => b.kind === "perk" ? b.perk.id : b.kind === "module" ? b.module.id : b.kind);
}

describe("station rewards", () => {
  it("offer three of the modules and upgrades, the same for the same draw", () => {
    const seen = new Set<string>();
    for (let seed = 0; seed < 200; seed++) {
      const three = offer(seed);
      expect(new Set(three).size).toBe(3);
      expect(offer(seed)).toEqual(three);
      for (const id of three) seen.add(id);
    }
    expect([...seen].sort()).toEqual([...betaRun.port.stationModules.map(m => m.id), ...perks.map(p => p.id)].sort());
  });

  it("never offer a part the ship already has, and still offer others of its type", () => {
    const held = ["trim-fins", "exhaust-feed", "long-barrels"];
    const ship = with_(starter(), ...held);
    const seen = new Set<string>();
    for (let seed = 0; seed < 200; seed++) for (const id of offer(seed, ship)) seen.add(id);
    expect([...seen].sort()).toEqual([...betaRun.port.stationModules.map(m => m.id), ...perks.map(p => p.id)]
      .filter(id => !held.includes(id)).sort());
    expect(() => attachPerk(ship, perk("trim-fins"))).toThrow(/upgrade/);
  });

  it("grow a component with no deck cells, and keep the upgrade when a station module is sold", () => {
    const ship = starter();
    const after = attachPerk(ship, perk("trim-fins"));
    expect(cellsOf(after.design.grid)).toHaveLength(cellsOf(ship.design.grid).length);
    expect(after.installed).toEqual(ship.installed);
    expect(after.design.parts).toEqual([expect.objectContaining({ kind: "wing", fixed: true })]);

    const both = attachReward(after, betaRun.port.stationModules[1]!);
    const sold = { ...both, installed: both.installed.filter(m => m.module.id !== "keel-bunker") };
    expect(effectsOf(sold)).toContainEqual({ kind: "evasion", amount: 0.06 });
  });

  it("are taken through the run's bonus action", () => {
    const run = createRun(betaRun, 2);
    const stage = dockAfterBoss(betaRun.port, starter(), new Rng(1), 0);
    if (stage.name !== "bonus") throw new Error();
    const index = stage.bonuses.findIndex(b => b.kind === "perk");
    const bonus = stage.bonuses[index]!;
    const after = applyAction(betaRun, { ...run, act: 2, stage }, { type: "takeBonus", index }).stage;
    if (after.name !== "port" || bonus.kind !== "perk") throw new Error();
    expect(after.ship.perks).toEqual([bonus.perk]);
  });
});

describe("Trim fins", () => {
  it("add 6% evasion with nothing to power", () => {
    expect(evasionOf(fight(starter()))).toBe(0);
    expect(evasionOf(fight(with_(starter(), "trim-fins")))).toBeCloseTo(0.06);
  });
});

describe("Long barrels", () => {
  /** Fires the first gun `volleys` times at the dummy and counts the crits. */
  function fire(ship: Ship, volleys: number) {
    let state = fight(ship, { ...dummy, hull: 100000, weapons: [] });
    const found = { crits: 0, shots: 0, plain: 0, doubled: 0 };
    for (let i = 0; i < volleys; i++) {
      const gun = state.weapons[0]!;
      gun.charge = gun.energyPerShot || gun.cooldownSteps;
      const step = stepBattle(state);
      for (const event of step.events) {
        if (event.type !== "shot" || event.by !== "player" || event.nth) continue;
        found.shots++;
        if (event.crit) { found.crits++; found.doubled = event.damage; }
        else found.plain = event.damage;
      }
      state = step.state;
      delete state.weapons[0]!.volley;
    }
    return found;
  }

  it("double about one shot in seven, the same way each time, and nothing without them", () => {
    const found = fire(with_(starter(), "long-barrels"), 400);
    expect(found.doubled).toBe(found.plain * 2);
    expect(found.crits / found.shots).toBeGreaterThan(0.1);
    expect(found.crits / found.shots).toBeLessThan(0.2);
    expect(fire(with_(starter(), "long-barrels"), 400)).toEqual(found);
    expect(fire(starter(), 100).crits).toBe(0);
  });
});

describe("Exhaust feed", () => {
  it("put 1 Overheat on the enemy for each fuel burnt, and none while none is", () => {
    let state = fight(with_(starter(), "exhaust-feed"), { ...dummy, weapons: [] });
    state.reactors[0]!.energy = 0;
    state = stepBattle(state).state;
    expect([state.fuel, state.enemy.heat]).toEqual([19, 1]);
    // The same unit keeps the reactor going for a while yet.
    expect(stepBattle(state).state.enemy.heat).toBe(1);

    let without = fight(starter(), { ...dummy, weapons: [] });
    without.reactors[0]!.energy = 0;
    expect(stepBattle(without).state.enemy.heat).toBe(0);
  });
});

describe("Salvage welder", () => {
  /** Sells a ship mod for `price` halved, at a shop. */
  function selling(state: RunState, price: number): RunState {
    if (state.stage.name !== "port") throw new Error();
    const ship = state.stage.ship;
    const items = [{ uid: 99, item: { id: "x", name: "X", price, effects: [] } }];
    return applyAction(betaRun, { ...state, stage: { ...state.stage, ship: { ...ship, items } } }, { type: "sellItem", uid: 99 });
  }
  function docked(hull: number, ...ids: string[]): RunState {
    const run = createRun(betaRun, 2);
    const ship = with_(starter(), ...ids);
    return { ...run, stage: { name: "port", ship: { ...ship, hull }, shop: { modules: [], items: [], goods: [] }, freeUpgrades: 0, freeCells: 0, bought: {} } };
  }
  const hull = (state: RunState) => state.stage.name === "port" ? state.stage.ship.hull : -1;

  it("repairs 1 hull for every 25 credits gained, keeping the change", () => {
    let state = selling(docked(10, "salvage-welder"), 48);
    expect([hull(state), state.repairCredit]).toEqual([10, 24]);
    state = selling(state, 2);
    expect([hull(state), state.repairCredit]).toEqual([11, 0]);
    state = selling(state, 120);
    expect([hull(state), state.repairCredit]).toEqual([13, 10]);
  });

  it("stops at a full hull, and does nothing without the upgrade", () => {
    const full = maxHull(starter());
    expect(hull(selling(docked(full - 1, "salvage-welder"), 200))).toBe(full);
    expect(hull(selling(docked(10), 200))).toBe(10);
  });
});

describe("Auxiliary coil", () => {
  it("gives the first reactor 4 more starting energy and 1 more a second, and no other", () => {
    const ship = starter();
    const reactor = ship.installed.find(m => m.module.type === "reactor")!;
    const two = { ...ship, installed: [...ship.installed, { ...reactor, uid: 50 }] };
    const before = moduleOnShip(two, reactor);
    const after = with_(two, "auxiliary-coil");
    const [first, second] = after.installed.filter(m => m.module.type === "reactor").map(m => moduleOnShip(after, m));
    if (before.type !== "reactor" || first?.type !== "reactor" || second?.type !== "reactor") throw new Error();
    expect(first.energyPerSecond).toBe(before.energyPerSecond + 1);
    expect(first.startingEnergy).toBe(Math.min(before.energyCap, before.startingEnergy + 4));
    expect(first.secondsPerFuel).toBe(before.secondsPerFuel);
    expect([second.energyPerSecond, second.startingEnergy]).toEqual([before.energyPerSecond, before.startingEnergy]);
  });
});

describe("Reactive plating", () => {
  const ship = () => with_(starter(), "reactive-plating");

  it("gains a shield point from each shot that reaches the hull, up to 3, with no shield module", () => {
    let state = fight(ship());
    expect(state.shields).toHaveLength(0);
    state = stepBattle(primed(state)).state;
    expect([state.maxHull - state.hull, state.reactive!.points]).toEqual([4, 1]);
    // The point takes 1 of the next 4, and another takes its place.
    state = stepBattle(primed(state)).state;
    expect([state.maxHull - state.hull, state.reactive!.points]).toEqual([7, 1]);
    state.reactive!.points = 3;
    state.hull = state.maxHull;
    state = stepBattle(primed(state)).state;
    expect([state.maxHull - state.hull, state.reactive!.points]).toEqual([1, 1]);
  });

  it("gains nothing from a miss, and piercing shots pass it", () => {
    const missed = primed(fight(ship()));
    missed.chaff = 1;
    expect(stepBattle(missed).state.reactive!.points).toBe(0);
    const state = primed(fight(ship(), { ...dummy, weapons: [{ ...claw, piercing: true }] }));
    state.reactive!.points = 2;
    const after = stepBattle(state).state;
    expect([after.maxHull - after.hull, after.reactive!.points]).toEqual([4, 3]);
    // At the cap it gains no more.
    expect(stepBattle(primed(after)).state.reactive!.points).toBe(3);
  });
});

describe("Moonlighting welder (T285)", () => {
  const welder = betaRun.events.find(e => e.id === "moonlighting-welder")!;
  const meet = (ship = starter(), over: Partial<RunState> = {}): RunState => {
    const state: RunState = { ...createRun(betaRun, 1), fuel: 20, credits: 45, ...over, stage: { name: "travel", ship } };
    return { ...state, stage: { name: "event", ship, eventId: welder.id, terms: eventTerms(betaRun, state, ship, welder.id) } };
  };
  const choose = (state: RunState, index: number) => applyAction(betaRun, state, { type: "choose", index });
  const after = (state: RunState) => {
    if (state.stage.name !== "event" || !state.stage.result) throw new Error("expected a result");
    return { ...state.stage, credits: state.credits, result: state.stage.result };
  };
  const offered = (state: RunState) => (state.stage.name === "event" ? state.stage.terms?.perk : undefined);
  const held = (ship: Ship) => (ship.perks ?? []).map(p => p.id);

  it("shows an upgrade the ship doesn't have, the same one each time", () => {
    for (let seed = 1; seed <= 40; seed++) {
      const ship = with_(starter(), "trim-fins", "long-barrels");
      const state = meet(ship, { rngState: seed });
      expect(offered(state)).toBeDefined();
      expect(held(ship)).not.toContain(offered(state)!.id);
      expect(offered(meet(ship, { rngState: seed }))).toEqual(offered(state));
    }
  });

  it("fits it for exactly 45 credits, not 44, and grows it on the hull", () => {
    const state = meet();
    const perk = offered(state)!;
    const done = after(choose(state, 0));
    expect(done.credits).toBe(0);
    expect(held(done.ship)).toEqual([perk.id]);
    expect(done.ship.design.parts?.some(part => part.fixed && part.kind === perk.fitting)).toBe(true);
    expect(done.result.gained).toBe(`${perk.name} fitted`);
    expect(() => choose(meet(starter(), { credits: 44 }), 0)).toThrow("Needs 45 credits");
  });

  it("can be had for free by holding the torch, or costs 6 hull and nothing is fitted", () => {
    const seen = new Map<boolean, ReturnType<typeof after>>();
    const ship = starter();
    for (let seed = 1; seed <= 60; seed++) {
      const done = after(choose(meet(ship, { rngState: seed, credits: 0 }), 1));
      seen.set(held(done.ship).length > 0, done);
    }
    expect(seen.get(true)!.ship.hull).toBe(ship.hull);
    expect(seen.get(true)!.result.hullLost).toBe(0);
    expect(seen.get(false)!.ship.hull).toBe(ship.hull - 6);
    expect(seen.get(false)!.credits).toBe(0);
  });

  it("can destroy a ship with 6 hull, and leaves one with 7 alive", () => {
    for (const hull of [6, 7]) {
      let burned: ReturnType<typeof after> | undefined;
      for (let seed = 1; seed <= 60 && !burned; seed++) {
        const done = after(choose(meet({ ...starter(), hull }, { rngState: seed }), 1));
        if (!held(done.ship).length) burned = done;
      }
      expect(burned!.ship.hull).toBe(hull - 6);
    }
  });

  it("can be walked away from at no cost", () => {
    const state = meet();
    const done = after(choose(state, 2));
    expect(done.credits).toBe(45);
    expect(done.ship).toEqual(state.stage.name === "event" && state.stage.ship);
  });

  it("has nothing for a ship with every upgrade, which can only move along", () => {
    const ship = with_(starter(), ...perks.map(p => p.id));
    const state = meet(ship);
    expect(offered(state)).toBeUndefined();
    for (const index of [0, 1]) {
      expect(whyNot(state, ship, welder.choices[index]!, {})).toBe("You have every upgrade");
      expect(() => choose(state, index)).toThrow("You have every upgrade");
    }
    expect(after(choose(state, 2)).result.gained).toBeUndefined();
  });
});
