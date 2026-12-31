import { powerUp } from "./battle";
import { describe, expect, it } from "vitest";
import { events } from "../content/events";
import { betaRun, defaultRun } from "../content/run";
import { ore } from "../content/tradeGoods";
import { whyNot } from "./event";
import { applyAction, createRun, type RunAction, type RunState } from "./run";
import { buildShip, maxHull, moduleOnShip, cargoRoom, type Module, type Ship } from "./ship";

const { reactors, weapons, cargoBays } = defaultRun.startingModules;
const design = { id: "test", name: "Test", description: "", maxHull: 20, grid: ["#####", "#####", "#####"] };

/** A reactor, a weapon and a Cargo pod holding 45. */
function testShip(hull = 20): Ship {
  const modules: Module[] = [reactors[0], weapons[0], cargoBays[0]];
  return { ...buildShip(design, modules), hull };
}

function at(eventId: string, overrides: Partial<RunState> = {}, ship = testShip()): RunState {
  return { ...createRun(defaultRun, 1), fuel: 20, ammo: 0, credits: 40, stage: { name: "event", ship, eventId }, ...overrides };
}

const act = (state: RunState, ...actions: RunAction[]) =>
  actions.reduce((current, action) => applyAction(defaultRun, current, action), state);
const choose = (state: RunState, index: number) => act(state, { type: "choose", index });
const resultOf = (state: RunState) => {
  if (state.stage.name !== "event" || !state.stage.result) throw new Error("expected a result");
  return state.stage.result;
};
const hullOf = (state: RunState) => (state.stage.name === "event" ? state.stage.ship.hull : Number.NaN);
/** The same choice over many seeds, one state for each different thing that happened. */
function everyOutcome(eventId: string, index: number): Map<string, RunState> {
  const seen = new Map<string, RunState>();
  for (let seed = 1; seed <= 100; seed++) {
    const state = choose(at(eventId, { rngState: seed }), index);
    seen.set(resultOf(state).text, state);
  }
  return seen;
}

describe("event nodes", () => {
  it("open one of the events on arrival", () => {
    const state: RunState = {
      ...createRun(defaultRun, 1),
      currentNodeId: "a",
      stage: { name: "travel", ship: testShip() },
      map: {
        a: { id: "a", kind: "start", layer: 0, connections: [{ to: "b", fuelCost: 2 }] },
        b: { id: "b", kind: "event", encounter: "ion-squall", layer: 1, connections: [] },
      },
    };
    const arrived = act(state, { type: "travel", to: "b" });
    expect(arrived.stage.name).toBe("event");
    if (arrived.stage.name !== "event") return;
    expect(events.map(({ id }) => id)).toContain(arrived.stage.eventId);
  });

  it("wait for a choice, take only one, and go back to the map", () => {
    const start = at("ion-squall");
    expect(() => act(start, { type: "leaveEvent" })).toThrow("choice first");
    const chosen = choose(start, 1);
    expect(() => choose(chosen, 1)).toThrow("already chosen");
    expect(act(chosen, { type: "leaveEvent" }).stage.name).toBe("travel");
  });

  it("give the same outcome for the same seed", () => {
    expect(choose(at("ion-squall", { rngState: 5 }), 0)).toEqual(choose(at("ion-squall", { rngState: 5 }), 0));
  });
});

describe("the silent freighter", () => {
  it("pays or springs a fight with a Scrap skiff when boarded", () => {
    const seen = everyOutcome("silent-freighter", 0);
    expect([...seen.keys()].sort()).toEqual(["It's a trap: a Scrap skiff was waiting.", "The holds are yours."]);
    expect(seen.get("The holds are yours.")).toMatchObject({ credits: 52, fuel: 25 });
    const fight = act(seen.get("It's a trap: a Scrap skiff was waiting.")!, { type: "leaveEvent" });
    expect(fight.stage.name === "battle" && fight.stage.battle.enemy.id).toBe("scrap-skiff");
  });

  it("can be stripped with exactly 2 fuel, not 1", () => {
    expect(choose(at("silent-freighter", { fuel: 2 }), 1)).toMatchObject({ fuel: 0, credits: 48 });
    expect(() => choose(at("silent-freighter", { fuel: 1 }), 1)).toThrow("Needs 2 fuel");
  });
});

describe("the ion squall", () => {
  it("costs 4 hull, fills the next battle's reactors, or does nothing", () => {
    const seen = everyOutcome("ion-squall", 0);
    expect(seen.size).toBe(3);
    expect(hullOf(seen.get("The storm batters the ship.")!)).toBe(16);
    const charged = seen.get("The reactor soaks up the charge.")!;
    expect(charged.charged).toBe(true);
    expect(hullOf(seen.get("You come out the other side.")!)).toBe(20);
  });

  it("charges one battle only", () => {
    const state: RunState = {
      ...at("ion-squall", { charged: true }),
      currentNodeId: "a",
      stage: { name: "travel", ship: testShip() },
      map: {
        a: { id: "a", kind: "start", layer: 0, connections: [{ to: "b", fuelCost: 2 }] },
        b: { id: "b", kind: "battle", encounter: "scrap-skiff", layer: 1, connections: [] },
      },
    };
    const fight = act(state, { type: "travel", to: "b" });
    expect(fight.charged).toBeUndefined();
    if (fight.stage.name !== "battle") throw new Error("expected a battle");
    expect(fight.stage.battle.reactors[0]!.energy).toBe(fight.stage.battle.reactors[0]!.energyCap);
  });

  it("ends the run when it takes the last of the hull", () => {
    for (let seed = 1; seed <= 100; seed++) {
      const state = choose(at("ion-squall", { rngState: seed }, testShip(4)), 0);
      if (resultOf(state).hullLost === 0) continue;
      expect(() => act(state, { type: "leaveEvent" })).toThrow("destroyed");
      return;
    }
    throw new Error("The storm never hit");
  });
});

describe("the fuel peddler", () => {
  it("sells 2 fuel a credit, up to 15, rounding the price up", () => {
    expect(choose(at("fuel-peddler"), 0)).toMatchObject({ fuel: 35, credits: 32 });
  });

  it("sells only what fits or can be paid for", () => {
    expect(choose(at("fuel-peddler", { fuel: 42 }), 0)).toMatchObject({ fuel: 45, credits: 38 });
    expect(choose(at("fuel-peddler", { credits: 2 }), 0)).toMatchObject({ fuel: 24, credits: 0 });
    expect(() => choose(at("fuel-peddler", { fuel: 45 }), 0)).toThrow("No cargo room");
    expect(() => choose(at("fuel-peddler", { credits: 0 }), 0)).toThrow("Needs a credit");
  });

  it("sells 3 a credit or leaves when haggled with", () => {
    const seen = everyOutcome("fuel-peddler", 1);
    expect(seen.get("The pilot shrugs and takes your price.")).toMatchObject({ fuel: 35, credits: 35 });
    expect(seen.get("The pilot takes offence and leaves.")).toMatchObject({ fuel: 20, credits: 40 });
  });

  it("swaps only the ammo whose fuel has somewhere to go", () => {
    const magazine = defaultRun.port.modules.find((module) => module.id === "ammo-magazine")!;
    const ship = buildShip(design, [reactors[0], cargoBays[0], magazine]);
    // The pod is full of fuel and all the ammo sits in the magazine, so there is nowhere to put more fuel.
    expect(choose(at("fuel-peddler", { fuel: 45, ammo: 10 }, ship), 2)).toMatchObject({ fuel: 45, ammo: 10 });
    expect(choose(at("fuel-peddler", { fuel: 42, ammo: 10 }, ship), 2)).toMatchObject({ fuel: 45, ammo: 7 });
  });

  it("swaps ammo for fuel, one for one", () => {
    expect(choose(at("fuel-peddler", { ammo: 4 }), 2)).toMatchObject({ fuel: 24, ammo: 0 });
    expect(choose(at("fuel-peddler", { ammo: 20 }), 2)).toMatchObject({ fuel: 35, ammo: 5 });
    expect(() => choose(at("fuel-peddler"), 2)).toThrow("Needs ammo");
  });
});

describe("the ore-rich asteroid", () => {
  it("gives 8 ore for fuel, and hull too when mined fast", () => {
    const fast = choose(at("ore-rich-asteroid"), 0);
    expect(fast).toMatchObject({ fuel: 17, goods: [{ good: ore, units: 8 }] });
    expect(hullOf(fast)).toBe(17);
    const careful = choose(at("ore-rich-asteroid"), 1);
    expect(careful).toMatchObject({ fuel: 15, goods: [{ good: ore, units: 8 }] });
    expect(hullOf(careful)).toBe(20);
  });

  it("leaves behind the ore there is no room for", () => {
    // Paying 5 fuel leaves 2 units of room in the 45.
    const state = choose(at("ore-rich-asteroid", { fuel: 48 }), 1);
    expect(resultOf(state)).toMatchObject({ goods: [{ good: ore, units: 2 }], leftBehind: { goods: [{ good: ore, units: 6 }] } });
  });

  it("says why a choice can't be made", () => {
    const state = at("ore-rich-asteroid", { fuel: 4 });
    const [fast, careful] = events[3]!.choices;
    expect(whyNot(state, testShip(), fast!)).toBeUndefined();
    expect(whyNot(state, testShip(), careful!)).toBe("Needs 5 fuel");
  });
});

describe("seeded event deck", () => {
  it.each([2, 11])("avoids repeats on every branch for %i layers before recycling", (size) => {
    const pool = size === 2 ? [events[0], events[1]!] as const : events;
    const config = { ...defaultRun, events: pool, map: { ...defaultRun.map, encounterKinds: ["event"] as const } };
    const run = createRun(config, 27);
    expect(createRun(config, 27).map).toEqual(run.map);
    const used = new Set<string>();
    for (let layer = 1; layer <= Math.min(size, pool.length); layer++) {
      const ids = Object.values(run.map).filter(n => n.layer === layer).map(n => n.encounter!);
      for (const id of ids) {
        expect(pool.some(event => event.id === id)).toBe(true);
        expect(used.has(id)).toBe(false);
      }
      ids.forEach(id => used.add(id));
    }
  });
});

describe("Act 1 choices", () => {
  it("can resolve every offer and leave or fight", () => {
    expect(new Set(events.map(e => e.id)).size).toBe(24);
    for (const event of events) event.choices.forEach((_, i) => {
      const start = at(event.id, { ammo: 6 }, testShip(12));
      const after = choose(start, i);
      expect(choose(start, i)).toEqual(after);
      expect(["battle", "travel"]).toContain(act(after, { type: "leaveEvent" }).stage.name);
    });
  });
  it("checks prices before spending and never overrepairs", () => {
    expect(() => choose(at("glass-forge", { credits: 9 }, testShip(19)), 0)).toThrow("10 credits");
    const patch = choose(at("glass-forge", { credits: 10 }, testShip(19)), 0);
    expect([patch.credits, hullOf(patch)]).toEqual([0, 20]);
    expect(() => choose(at("mine-choir", { ammo: 3 }), 0)).toThrow("4 ammo");
    expect(choose(at("mine-choir", { ammo: 4 }), 0).ammo).toBe(0);
  });
});

describe("courier and wreck encounters", () => {
  const play = (state: RunState, ...actions: RunAction[]) =>
    actions.reduce((before, action) => applyAction(betaRun, before, action), state);
  const choice = (index: number) => ({ type: "choose", index } as const);
  const leave = { type: "leaveEvent" } as const;

  it("draws the new encounters from seeded beta maps", () => {
    const ids = new Set<string>();
    for (let seed = 1; seed <= 40; seed++) {
      for (const n of Object.values(createRun(betaRun, seed).map)) if (n.kind === "event") ids.add(n.encounter!);
    }
    for (const id of ["sealed-crates", "wired-weapon-rack", "stranded-pilot", "research-outpost"]) expect(ids.has(id), id).toBe(true);
  });

  it("transfers the full outpost modification when the first reactor is packed", () => {
    const ship = buildShip(design, [reactors[0], reactors[1]!, weapons[0], cargoBays[0]]);
    const seen = new Set<number>();
    for (let seed = 1; seed <= 40; seed++) {
      const result = play(at("research-outpost", { rngState: seed }, ship), choice(0));
      const tuning = resultOf(result).tuning!;
      if (seen.has(tuning.output)) continue;
      seen.add(tuning.output);
      const travel = play(JSON.parse(JSON.stringify(result)), leave);
      if (travel.stage.name !== "travel") throw Error();
      const tuned = travel.stage.ship;
      const success = tuning.output > 0;
      const delta = success ? 0 : -2;
      expect(travel.credits).toBe(success ? 40 : 50);
      expect(powerUp(tuned).reactors).toMatchObject([
        { energyPerSecond: success ? 3.5 : 3, energyCap: 12 + delta },
        { energyPerSecond: 3, energyCap: 8 },
      ]);
      for (const [i, seconds] of [11, 17].entries()) {
        const part = moduleOnShip(tuned, tuned.installed[i]!);
        expect(part.type === "reactor" && part.secondsPerFuel).toBeCloseTo(seconds * (success ? 0.8 : 1));
      }
      const rest: RunState = { ...travel, stage: { name: "rest", ship: tuned } };
      const packed = play(rest, { type: "stowModule", uid: 1 });
      if (packed.stage.name !== "rest") throw Error();
      expect(powerUp(packed.stage.ship).reactors).toMatchObject([
        { energyPerSecond: success ? 3.5 : 3, energyCap: 8 + delta },
      ]);
      expect(ship.buffs).toEqual([]);
    }
    expect(seen).toEqual(new Set([0, 0.5]));
  });

  it("requires two fuel for sensor logs and lets the pilot decline without tuning", () => {
    const visit = (fuel: number) => at("research-outpost", { fuel });
    expect(() => play(visit(1), choice(1))).toThrow("Needs 2 fuel");
    expect(play(visit(2), choice(1))).toMatchObject({ credits: 50, fuel: 0, stage: { ship: { buffs: [] } } });
    expect(play(visit(1), choice(2))).toMatchObject({ credits: 40, fuel: 1, stage: { ship: { buffs: [] } } });
  });

  it("locks eight cargo through a rest and delivers exactly once, even after reloading", () => {
    const run = at("sealed-crates", { fuel: 37, currentNodeId: "a", map: {
      a: { id: "a", layer: 0, kind: "event", connections: [{ to: "b", fuelCost: 1 }] },
      b: { id: "b", layer: 1, kind: "rest", connections: [{ to: "c", fuelCost: 1 }] },
      c: { id: "c", layer: 2, kind: "shop", connections: [{ to: "d", fuelCost: 1 }] },
      d: { id: "d", layer: 3, kind: "shop", connections: [] },
    } });
    const loaded = play(run, choice(0), leave);
    if (loaded.stage.name !== "travel") throw Error();
    expect(cargoRoom(loaded.stage.ship, loaded, "other")).toBe(0);
    const rest = play(loaded, { type: "travel", to: "b" });
    expect(rest).toMatchObject({ credits: 40, stage: { ship: { delivery: { space: 8 } } } });
    const shop = play(JSON.parse(JSON.stringify(rest)), { type: "undock" }, { type: "travel", to: "c" });
    expect(shop).toMatchObject({ credits: 64, stage: { deliveryPaid: 24 } });
    expect(shop.stage).not.toHaveProperty("ship.delivery");
    expect(play(shop, { type: "undock" }, { type: "travel", to: "d" }).credits).toBe(64);
  });

  it("refuses either crate choice with seven spaces and only keeps ammunition that fits", () => {
    for (const i of [0, 1]) expect(() => play(at("sealed-crates", { fuel: 38 }), choice(i))).toThrow("8 free cargo");
    expect(play(at("sealed-crates", { fuel: 38 }), choice(2))).toMatchObject({ credits: 40, ammo: 0 });
    expect(play(at("sealed-crates", { fuel: 37 }), choice(1))).toMatchObject({
      ammo: 8, credits: 46, stage: { result: { leftBehind: { ammo: 2 } } },
    });
    const opened = play(at("sealed-crates", { fuel: 35 }), choice(1), leave);
    expect(opened).toMatchObject({ ammo: 10, credits: 46 });
    expect(opened.stage).not.toHaveProperty("ship.delivery");
  });

  it("charges fuel before rolling and draws only later gear of the promised type", () => {
    expect(play(at("stranded-pilot", { fuel: 6 }), choice(1))).toMatchObject({ fuel: 0, credits: 50 });
    for (const [id, index, fuel, outcomes] of [
      ["stranded-pilot", 0, 6, 3], ["wired-weapon-rack", 0, 0, 2], ["wired-weapon-rack", 1, 4, 2],
    ] as const) {
      if (fuel) expect(() => play(at(id, { fuel: fuel - 1 }), choice(index))).toThrow("fuel");
      expect(play(at(id), choice(2), leave)).toMatchObject({ fuel: 20, credits: 40 });
      const seen = new Set<string>();
      for (let seed = 1; seed <= 80; seed++) {
        const run = at(id, { fuel, rngState: seed });
        const won = play(run, choice(index));
        expect(won.fuel).toBe(0);
        const result = resultOf(won);
        seen.add(result.text);
        if (!result.offer) {
          if (id === "stranded-pilot") expect([0, 16]).toContain(result.credits);
          else expect(result.hullLost).toBe(index ? 3 : 6);
          continue;
        }
        expect(resultOf(play(run, choice(index))).offer).toEqual(result.offer);
        expect(betaRun.port.modules).toContain(result.offer);
        expect(id === "stranded-pilot" ? ["thrusters", "shield", "utility"] : ["weapon"]).toContain(result.offer.type);
        const accepted = play(won, { ...leave, take: true });
        if (accepted.stage.name !== "travel") throw Error();
        const { installed, stowed } = accepted.stage.ship;
        expect([...installed, ...stowed].map(m => m.module)).toContain(result.offer);
        expect(play(won, leave).stage).toMatchObject({ ship: testShip() });
      }
      expect(seen.size).toBe(outcomes);
    }
  });

  it.each([[17, "hull-bracing", 20], [70, "keel-frame", 13]] as const)(
    "preserves missing hull when fitting a pilot reward (seed %i, %s)",
    (rngState, id, hull) => {
      const won = play(at("stranded-pilot", { rngState }, testShip(hull)), choice(0));
      expect(resultOf(won).offer?.id).toBe(id);
      const { stage } = play(won, { ...leave, take: true });
      if (stage.name !== "travel") throw Error();
      expect(maxHull(stage.ship)).toBeGreaterThan(20);
      expect(maxHull(stage.ship) - stage.ship.hull).toBe(20 - hull);
      expect(play(won, leave).stage).toMatchObject({ ship: testShip(hull) });
    },
  );

  it("grants no hull for bracing packed into cargo", () => {
    const ship = buildShip({ ...design, grid: ["#", "#"] }, [cargoBays[0]]);
    const won = play(at("stranded-pilot", { rngState: 17 }, ship), choice(0));
    const { stage } = play(won, { ...leave, take: true });
    if (stage.name !== "travel") throw Error();
    expect(stage.ship.stowed[0]?.module.id).toBe("hull-bracing");
    expect(stage.ship.hull).toBe(maxHull(ship));
  });

  it("allows packing or declining a module when the grid is full", () => {
    const ship = buildShip({ ...design, grid: ["#", "#"] }, [cargoBays[0]]);
    const won = Array.from({ length: 10 }, (_, rngState) =>
      play(at("wired-weapon-rack", { rngState }, ship), choice(0))).find(r => resultOf(r).offer)!;
    expect(play(won, { ...leave, take: true }).stage).toMatchObject({ ship: { stowed: [{ module: resultOf(won).offer }] } });
    expect(() => play({ ...won, fuel: 45 }, { ...leave, take: true })).toThrow("No space");
    expect(play({ ...won, fuel: 45 }, leave).stage).toMatchObject({ ship });
  });
});
