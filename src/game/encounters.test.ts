import { describe, expect, it } from "vitest";
import { betaRun, scarceModules } from "../content/run";
import { scrap } from "../content/tradeGoods";
import { eventById, whyNot, type EventStage } from "./event";
import { canCarry, reaches } from "./encounters";
import { applyAction, battleReport, createRun, type RunState } from "./run";
import { cargoRoom } from "./ship";

const config = betaRun;

/** A run that has left the space port, with an empty hold. */
function departed(seed = 7): RunState {
  let run = createRun(config, seed);
  if (run.stage.name !== "pickShip") throw new Error("no offers");
  run = applyAction(config, run, { type: "pickShip", designId: run.stage.offers[0]!.design.id });
  // A ship mod on offer may not fit the hold, so take the first bonus that can be taken.
  let docked: RunState | undefined;
  for (let index = 0; !docked && index < 3; index++) {
    try { docked = applyAction(config, run, { type: "takeBonus", index }); } catch { /* try the next */ }
  }
  run = docked!;
  // Whatever the bonus was, the port lets the ship go: a module packed past the hold stays behind.
  if (run.stage.name !== "port") throw new Error("not in port");
  const stage = { ...run.stage, freeUpgrades: 0, freeCells: 0, ship: { ...run.stage.ship, stowed: [] } };
  run = applyAction(config, { ...run, stage, fuel: 20, goods: [] }, { type: "undock" });
  return { ...run, credits: 100 };
}

/** The next node is made into the event, so it is met the way a run meets it. */
function meet(eventId: string, run = departed()): RunState & { stage: EventStage } {
  const to = run.map[run.currentNodeId]!.connections[0]!.to;
  const map = { ...run.map, [to]: { ...run.map[to]!, kind: "event" as const, encounter: eventId } };
  return applyAction(config, { ...run, map }, { type: "travel", to }) as RunState & { stage: EventStage };
}

const reason = (run: RunState & { stage: EventStage }, index: number) =>
  whyNot(run, run.stage.ship, eventById(config, run.stage.eventId).choices[index]!, run.stage.terms);

const choose = (run: RunState, index: number, uid?: number) =>
  applyAction(config, run, { type: "choose", index, ...(uid !== undefined && { uid }) }) as RunState & { stage: EventStage };

/** Jumps to `to` as if it were one connection away, with the node turned into a `kind`. */
function jump(run: RunState, to: string, kind: "shop" | "rest"): RunState {
  const here = run.map[run.currentNodeId]!;
  const map = { ...run.map, [here.id]: { ...here, connections: [{ to, fuelCost: 1 }] }, [to]: { ...run.map[to]!, kind } };
  return applyAction(config, { ...run, map }, { type: "travel", to });
}

describe("passenger", () => {
  it("marks a shop or rest stop two to four layers ahead", () => {
    for (let seed = 1; seed < 40; seed++) {
      const run = meet("passenger", departed(seed));
      const to = run.stage.terms!.destination;
      if (!to) continue;
      expect(["shop", "rest"]).toContain(run.map[to]!.kind);
      const ahead = run.map[to]!.layer - run.map[run.currentNodeId]!.layer;
      expect(ahead).toBeGreaterThanOrEqual(2);
      expect(ahead).toBeLessThanOrEqual(4);
      expect(reaches(run.map, run.currentNodeId, to)).toBe(true);
    }
  });

  it("pays and leaves a ship mod on arrival, freeing the cargo", () => {
    const met = meet("passenger");
    const before = cargoRoom(met.stage.ship, met, "other");
    let run: RunState = choose(met, 0);
    if (run.stage.name !== "event") throw new Error();
    expect(cargoRoom(run.stage.ship, run, "other")).toBe(before - 6);
    run = applyAction(config, run, { type: "leaveEvent" });
    const arrived = jump(run, met.stage.terms!.destination!, "rest");
    if (arrived.stage.name !== "rest") throw new Error();
    expect(arrived.credits).toBe(130);
    expect(arrived.stage.ship.passenger).toBeUndefined();
    expect(arrived.stage.ship.items.length).toBe(met.stage.ship.items.length + 1);
    expect(arrived.news).toContain("30 credits");
  });

  it("pays half now and half later without a ship mod", () => {
    const met = meet("passenger");
    let run: RunState = choose(met, 1);
    expect(run.credits).toBe(110);
    run = jump(applyAction(config, run, { type: "leaveEvent" }), met.stage.terms!.destination!, "shop");
    if (run.stage.name !== "port") throw new Error();
    expect(run.credits).toBe(120);
    expect(run.stage.ship.items.length).toBe(met.stage.ship.items.length);
  });

  it("gets off unpaid at a shop once the stop is out of reach", () => {
    const met = meet("passenger");
    let run: RunState = applyAction(config, choose(met, 0), { type: "leaveEvent" });
    // A shop with no way on to the marked stop.
    const to = run.map[run.currentNodeId]!.connections[0]!.to;
    run = { ...run, map: { ...run.map, [to]: { ...run.map[to]!, connections: [] } } };
    const dropped = jump(run, to, "shop");
    if (dropped.stage.name !== "port") throw new Error();
    expect(dropped.stage.ship.passenger).toBeUndefined();
    expect(dropped.credits).toBe(100);
  });

  it("needs six free cargo", () => {
    const run = departed();
    if (run.stage.name !== "travel") throw new Error();
    const room = cargoRoom(run.stage.ship, run, "other");
    expect(reason(meet("passenger", { ...run, ammo: 0, fuel: run.fuel + room - 6 + 1 }), 0)).toBeUndefined();
    expect(reason(meet("passenger", { ...run, fuel: run.fuel + room - 4 }), 0)).toBe("Needs 6 free cargo");
  });
});

describe("drift trader", () => {
  it("sells the module already upgraded, at its list price and no less", () => {
    const met = meet("drift-trader");
    const module = met.stage.terms!.module!;
    const bought = choose({ ...met, credits: module.price }, 0);
    expect(bought.credits).toBe(0);
    const { installed, stowed } = bought.stage.ship;
    expect([...installed, ...stowed].find(entry => entry.uid === met.stage.ship.nextUid)).toMatchObject({ module, upgrades: 1 });
    expect(reason({ ...met, credits: module.price - 1 }, 0)).toBe(`Needs ${module.price} credits`);
  });

  it("sells two different ship mods as a bundle", () => {
    const met = meet("drift-trader");
    const mods = met.stage.terms!.mods!;
    expect(new Set(mods.map(mod => mod.id)).size).toBe(2);
    const price = mods[0]!.price + mods[1]!.price;
    const bought = choose({ ...met, credits: price }, 1);
    expect(bought.credits).toBe(0);
    expect(bought.stage.ship.items.map(owned => owned.item)).toEqual(expect.arrayContaining(mods));
    expect(reason({ ...met, credits: price - 1 }, 1)).toBe(`Needs ${price} credits`);
  });
});

describe("derelict tender", () => {
  it("cuts out a module that is no rarer than uncommon", () => {
    for (let seed = 1; seed < 40; seed++) {
      const run = choose(meet("derelict-tender", departed(seed)), 0);
      expect(scarceModules).not.toContain(run.stage.result!.offer!.id);
      expect([0, 4]).toContain(run.stage.result!.hullLost);
    }
  });

  it("upgrades a chosen module for four scrap", () => {
    const stocked = { ...departed(), goods: [{ good: scrap, units: 4 }] };
    const met = meet("derelict-tender", stocked);
    const uid = met.stage.terms!.refit![0]!;
    const run = choose(met, 1, uid);
    expect([...run.stage.ship.installed, ...run.stage.ship.stowed].find(entry => entry.uid === uid)!.upgrades).toBe(1);
    expect(run.goods.find(entry => entry.good.id === "scrap")?.units ?? 0).toBe(0);
    expect(reason(meet("derelict-tender", { ...stocked, goods: [{ good: scrap, units: 3 }] }), 1)).toBe("Needs 4 scrap");
    expect(() => choose(met, 1, 999)).toThrow();
  });

  it("gives a ship mod from the cabins, or after winning the fight for it", () => {
    let calm = false, guarded = false;
    for (let seed = 1; seed < 60 && !(calm && guarded); seed++) {
      const met = meet("derelict-tender", departed(seed));
      const mod = met.stage.terms!.mods![0]!;
      let run: RunState = choose(met, 2);
      if (run.stage.name !== "event") throw new Error();
      if (!run.stage.result!.battle) {
        calm = true;
        expect(run.stage.ship.items.map(owned => owned.item)).toContainEqual(mod);
        continue;
      }
      guarded = true;
      run = applyAction(config, run, { type: "leaveEvent" });
      if (run.stage.name !== "battle") throw new Error();
      expect(run.stage.battle.enemy.challenge).toBe(2);
      run = { ...run, stage: { ...run.stage, battle: { ...run.stage.battle, outcome: "won" } } };
      expect(battleReport(run).stake).toEqual({ item: mod, taken: true });
      const after = applyAction(config, run, { type: "leaveBattle" });
      if (after.stage.name !== "travel") throw new Error();
      expect(after.stage.ship.items.map(owned => owned.item)).toContainEqual(mod);
    }
    expect({ calm, guarded }).toEqual({ calm: true, guarded: true });
  });
});

it("treats exactly the modules catalogued as rare as scarce", () => {
  const files = import.meta.glob<string>("../../docs/content/modules/*.md", { query: "?raw", import: "default", eager: true });
  const entries = Object.values(files).join("\n").split(/\n### /);
  const rarity = new Map(entries.map(entry => [entry.split("\n")[0]!.trim().toLowerCase(), entry.match(/- Rarity: (\w+)/)?.[1]]));
  const rare = config.port.modules.filter(module => !["Common", "Uncommon"].includes(rarity.get(module.name.toLowerCase())!));
  expect(rare.map(module => module.id).sort()).toEqual([...scarceModules].sort());
});

it("refuses a ship mod whose cargo cost would overfill the hold", () => {
  const run = departed();
  if (run.stage.name !== "travel") throw new Error();
  const { ship } = run.stage;
  // A mod that takes five cargo, with one to spare.
  const bulky = { ...config.port.items[0]!, id: "bulky", effects: [{ kind: "cargo" as const, amount: -5 }] };
  const full = { ...run, fuel: run.fuel + cargoRoom(ship, run, "other") - 1 };
  expect(canCarry(ship, full, [bulky])).toBe(false);
  expect(canCarry(ship, run, [])).toBe(true);
});
