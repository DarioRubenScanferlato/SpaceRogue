import { describe, expect, it } from "vitest";
import { perks } from "../content/perks";
import { betaRun } from "../content/run";
import { heldPart, planPart, takePart, typeOf, type PartOffer } from "./parts";
import { dockAfterBoss } from "./port";
import { Rng } from "./rng";
import { applyAction, createRun } from "./run";
import { cellsOf, coveredCells, emptyCells, maxHull, type Hold, type InstalledModule, type Module, type Perk, type Ship } from "./ship";

const stations = betaRun.port.stationModules;
const perk = (id: string): Perk => perks.find(p => p.id === id)!;
const station = (id: string): Module => stations.find(m => m.id === id)!;
const bunker = { module: station("keel-bunker") };
const fins = { perk: perk("trim-fins") };
const empty: Hold = { fuel: 0, ammo: 0, goods: [] };
/** More fuel than any hold takes, so nothing else can be packed. */
const full: Hold = { fuel: 999, ammo: 0, goods: [] };

function starter(seed = 2): Ship {
  const run = createRun(betaRun, seed);
  if (run.stage.name !== "pickShip") throw new Error();
  const docked = applyAction(betaRun, run, { type: "pickShip", designId: run.stage.offers[0]!.design.id });
  if (docked.stage.name !== "bonus") throw new Error();
  return { ...docked.stage.ship, items: [] };
}

const take = (ship: Ship, offer: PartOffer, hold = empty) => takePart(ship, offer, hold, stations);
const held = (ship: Ship, offer: PartOffer) => heldPart(ship, typeOf(offer), stations)?.id;
const size = (ship: Ship) => cellsOf(ship.design.grid).length;
const has = (ship: Ship, id: string) => [...ship.installed, ...ship.stowed].some(m => m.module.id === id);

/** Where a ship's parts stand, in grid cells. */
function partCells(ship: Ship) {
  const { deck, parts = [] } = ship.design;
  return parts.flatMap(p => p.cells).map(c => ({ x: (c.x - deck!.x) / deck!.pitch, y: (c.y - deck!.y) / deck!.pitch }));
}

const filler: Module = { type: "cargoBay", id: "filler", name: "Filler", shape: ["#"], price: 0, capacity: 0 };
const fill = (ship: Ship, spots: { x: number; y: number }[]): Ship => ({
  ...ship,
  installed: [...ship.installed, ...spots.map((spot, i): InstalledModule =>
    ({ uid: ship.nextUid + i, module: filler, upgrades: 0, ...spot, rotation: 0 }))],
  nextUid: ship.nextUid + spots.length,
});

/** A ship with the bunker's part, its own module sold, and a filler standing on one of its cells. */
function filled(seed = 2) {
  const fitted = take(starter(seed), bunker);
  const cell = partCells(fitted)[0]!;
  const sold = { ...fitted, installed: fitted.installed.filter(m => m.module.id !== "keel-bunker") };
  return fill(sold, [cell]);
}

describe("taking a part (T303)", () => {
  it("adds a module part's cells and module, and no cells for an upgrade", () => {
    const ship = starter();
    const wide = take(ship, bunker);
    expect(size(wide)).toBe(size(ship) + 3);
    expect(held(wide, bunker)).toBe("keel-bunker");
    const flat = take(ship, fins);
    expect(size(flat)).toBe(size(ship));
    expect(flat.design.parts).toEqual([expect.objectContaining({ kind: "wing", from: "trim-fins", fixed: true })]);
    expect(held(flat, bunker)).toBe("trim-fins");
  });

  it("replaces one of the same type, and its cells and bonus leave with it", () => {
    const ship = starter();
    const wide = take(ship, bunker);
    const plan = planPart(wide, fins, empty, stations);
    expect(plan).toMatchObject({ replaced: { id: "keel-bunker" }, cells: 3, lost: "Keel bunker", moved: [], packed: [] });
    expect(size(plan.ship)).toBe(size(ship));
    expect(has(plan.ship, "keel-bunker")).toBe(false);
    expect(maxHull(plan.ship)).toBe(maxHull(ship));
    expect(plan.ship.perks).toEqual([fins.perk]);
    expect(plan.ship.design.parts?.map(p => p.from)).toEqual(["trim-fins"]);

    const back = take(plan.ship, bunker);
    expect(back.perks).toEqual([]);
    expect(size(back)).toBe(size(ship) + 3);
    expect(back.design.parts?.map(p => p.from)).toEqual(["keel-bunker"]);
  });

  it("keeps a part of another type", () => {
    const both = take(take(starter(), bunker), { perk: perk("exhaust-feed") });
    const after = take(both, fins);
    expect(after.design.parts?.map(p => p.from).sort()).toEqual(["exhaust-feed", "trim-fins"]);
    expect(after.perks?.map(p => p.id).sort()).toEqual(["exhaust-feed", "trim-fins"]);
  });

  it("is offered at most once, and three types at a time", () => {
    const ship = take(take(starter(), bunker), { perk: perk("long-barrels") });
    for (let seed = 0; seed < 100; seed++) {
      const stage = dockAfterBoss(betaRun.port, ship, new Rng(seed), 0);
      if (stage.name !== "bonus") throw new Error();
      const offers = stage.bonuses.map(b => b as PartOffer);
      expect(new Set(offers.map(typeOf)).size).toBe(3);
      expect(offers.map(o => ("perk" in o ? o.perk.id : o.module.id)))
        .not.toEqual(expect.arrayContaining([expect.stringMatching(/^(keel-bunker|long-barrels)$/)]));
    }
  });

  it("moves a module off a replaced cell when there is room", () => {
    const ship = filled();
    const plan = planPart(ship, fins, empty, stations);
    expect(plan).toMatchObject({ moved: ["Filler"], packed: [] });
    expect(plan.refusal).toBeUndefined();
    const moved = plan.ship.installed.find(m => m.module.id === "filler")!;
    const taken = plan.ship.installed.filter(m => m !== moved).flatMap(coveredCells);
    expect(taken).not.toContainEqual(coveredCells(moved)[0]);
    expect(cellsOf(plan.ship.design.grid)).toContainEqual(coveredCells(moved)[0]);
  });

  it("packs it when the deck is full, and refuses when the cargo is too", () => {
    const one = filled();
    const onPart = new Set(partCells(one).map(c => `${c.x},${c.y}`));
    const ship = fill(one, emptyCells(one).filter(c => !onPart.has(`${c.x},${c.y}`)));
    const plan = planPart(ship, fins, empty, stations);
    expect(plan).toMatchObject({ moved: [], packed: ["Filler"] });
    expect(plan.ship.stowed.map(m => m.module.id)).toContain("filler");

    const stuck = planPart(ship, fins, full, stations);
    expect(stuck.refusal).toBe("No room on the deck or in cargo for Filler");
    expect(() => take(ship, fins, full)).toThrow(/No room/);
  });

  it("won't take the only reactor with it", () => {
    const vane = take(starter(), { module: station("vane-reactor") });
    const alone = { ...vane, installed: vane.installed.filter(m => m.module.type !== "reactor" || m.module.id === "vane-reactor") };
    expect(planPart(alone, { perk: perk("exhaust-feed") }, empty, stations).refusal).toBe("The Vane reactor is your only reactor");
    expect(planPart(vane, { perk: perk("exhaust-feed") }, empty, stations).refusal).toBeUndefined();
  });

  it("is replaced through the run's bonus action, and a refusal changes nothing", () => {
    const run = createRun(betaRun, 2);
    const ship = take(starter(), bunker);
    const stage = dockAfterBoss(betaRun.port, ship, new Rng(1), 0);
    if (stage.name !== "bonus") throw new Error();
    const at = { ...run, act: 2, stage: { ...stage, bonuses: [{ kind: "perk" as const, perk: fins.perk }] } };
    const after = applyAction(betaRun, at, { type: "takeBonus", index: 0 }).stage;
    if (after.name !== "port") throw new Error();
    expect(heldPart(after.ship, "wing", stations)?.id).toBe("trim-fins");
    expect(after.ship.hull).toBe(ship.hull - 4);

    const one = filled();
    const crowded = fill(one, emptyCells(one));
    const stuck = { ...at, fuel: 999, stage: { ...at.stage, ship: crowded } };
    const before = JSON.stringify(stuck);
    expect(() => applyAction(betaRun, stuck, { type: "takeBonus", index: 0 })).toThrow(/No room/);
    expect(JSON.stringify(stuck)).toBe(before);
  });
});
