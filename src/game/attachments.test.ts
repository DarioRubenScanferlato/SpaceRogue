/** T258. Station rewards and port refits: the hull grows the component, and the cells come with it. */
import { expect, it } from "vitest";
import { stationModules } from "../content/modules/station";
import { betaRun } from "../content/run";
import { MID } from "./hull";
import { dock } from "./port";
import { attachPods, attachReward, podFit, stationFit } from "./refit";
import { Rng } from "./rng";
import { applyAction, createRun, type RunState } from "./run";
import { cellsOf, extendGrid, extensionSpots, type Module, type Ship } from "./ship";

const [battery, bunker, vane] = stationModules as [Module, Module, Module];

function offers(seed: number) {
  const { stage } = createRun(betaRun, seed);
  if (stage.name !== "pickShip") throw Error();
  return stage.offers;
}

/** A cell's place on the hull, which stays put when the grid grows left or up. */
const pixels = (ship: Ship, cells: readonly { x: number; y: number }[]) => {
  const { x, y, pitch } = ship.design.deck!;
  return cells.map(c => `${x + c.x * pitch},${y + c.y * pitch}`);
};
const hullCells = (ship: Ship) => pixels(ship, cellsOf(ship.design.grid));
const equipment = (ship: Ship) => ship.installed.map(m => pixels(ship, [m])[0]);

/** Every component added exactly its cells beside the old ones, and moved nothing. */
function grew(before: Ship, after: Ship, cells: number) {
  const old = hullCells(before);
  const added = hullCells(after).filter(cell => !old.includes(cell));
  expect(added).toHaveLength(cells);
  expect(hullCells(after)).toEqual(expect.arrayContaining(old));
  const part = after.design.parts!.at(-1)!;
  expect(part.cells.map(c => `${c.x},${c.y}`).sort()).toEqual(added.sort());
  expect(equipment(after).slice(0, before.installed.length)).toEqual(equipment(before));
}

it("finds room for any two station rewards, after three refits, on every starter", () => {
  let mirrored = 0, twins = 0;
  for (let seed = 1; seed <= 60; seed++) for (const ship of offers(seed)) {
    let ported = ship;
    for (let visit = 0; visit < 3; visit++) if (podFit(ported, 2)) {
      const next = attachPods(ported, 2);
      grew(ported, next, 2);
      ported = next;
    }
    for (const start of [ship, ported]) for (const first of stationModules) for (const second of stationModules) {
      const one = attachReward(start, first);
      grew(start, one, cellsOf(first.shape).length);
      const two = attachReward(one, second);
      grew(one, two, cellsOf(second.shape).length);
      expect(two.installed.at(-1)!.module).toBe(second);
      expect(two.design.parts!.slice(-2).map(p => p.kind)).toEqual([first.fitting, second.fitting]);
      if (start === ship && first === second) {
        twins++;
        const [a, b] = two.design.parts!.map(p => p.cells.map(c => `${c.x},${c.y}`).sort().join(" "));
        const across = two.design.parts![0]!.cells.map(c => `${c.x},${2 * MID - c.y - two.design.deck!.pitch}`).sort().join(" ");
        expect(a).not.toBe(b);
        if (across === b) mirrored++;
      }
    }
  }
  // A repeat usually develops the other flank. A hull that can't takes the next best place.
  expect(mirrored / twins).toBeGreaterThan(0.9);
});

it("keeps components off the gap between a weapon bay and the main deck", () => {
  let checked = 0;
  for (let seed = 1; seed <= 300; seed++) for (const ship of offers(seed)) {
    if (!ship.design.deck!.bays) continue;
    checked++;
    for (const module of stationModules) {
      const grown = attachReward(ship, module);
      for (const { y } of grown.design.parts![0]!.cells) {
        expect(y).toBeGreaterThanOrEqual(12);
        expect(y + grown.design.deck!.pitch).toBeLessThanOrEqual(36);
      }
    }
  }
  expect(checked).toBeGreaterThan(0);
});

it("still fits both rewards on a deck widened by bought cells", () => {
  const rng = new Rng(258);
  for (let seed = 1; seed <= 100; seed++) for (const ship of offers(seed)) {
    let bought = ship;
    for (let i = 0; i < 6; i++) {
      const spots = extensionSpots(bought);
      if (!spots.length) break;
      const { x, y } = spots[rng.int(0, spots.length - 1)]!;
      bought = extendGrid(bought, x, y);
    }
    for (const module of stationModules) {
      const one = attachReward(bought, module);
      expect(stationFit(one, vane)).toBeDefined();
    }
  }
});

it("places the same component in the same spot, and refuses a hull with no room left", () => {
  const ship = offers(1)[0]!;
  const before = JSON.stringify(ship);
  expect(attachReward(ship, battery)).toEqual(attachReward(JSON.parse(before), battery));
  expect(JSON.stringify(ship)).toBe(before);
  const full: Ship = { ...ship, design: { ...ship.design, grid: Array(10).fill("#".repeat(14)),
    deck: { ...ship.design.deck!, x: 9, y: 4, pitch: 4, bays: undefined } } };
  expect(stationFit(full, bunker)).toBeUndefined();
  expect(() => attachReward(full, bunker)).toThrow(/no room/);
  expect(podFit(full, 2)).toBeUndefined();
  expect(() => attachPods(full, 2)).toThrow(/no room/);
  expect(podFit(ship, 3)).toBeUndefined();
});

it("takes a reward only when asked, and keeps the cells through moves, packing and sale", () => {
  const start = createRun(betaRun, 2);
  const ship = offers(2)[0]!;
  const picked = applyAction(betaRun, start, { type: "pickShip", designId: ship.design.id });
  if (picked.stage.name !== "bonus") throw Error();
  const state: RunState = { ...picked, act: 2,
    stage: { ...picked.stage, bonuses: [{ kind: "module", module: battery, edge: true }] } };
  const before = JSON.stringify(state);
  const action = { type: "takeBonus", index: 0 } as const;
  const result = applyAction(betaRun, state, action);
  expect(JSON.stringify(state)).toBe(before);
  expect(result).toEqual(applyAction(betaRun, JSON.parse(before), action));
  if (result.stage.name !== "port") throw Error();
  expect(result.stage.freeCells).toBe(0);
  const installed = result.stage.ship.installed.at(-1)!;
  const { uid, x, y, rotation } = installed;
  const { grid, parts } = result.stage.ship.design;
  expect(parts).toMatchObject([{ kind: "mount" }]);
  const packed = applyAction(betaRun, result, { type: "stowModule", uid });
  const back = applyAction(betaRun, packed, { type: "placeModule", uid, x, y, rotation });
  const sold = applyAction(betaRun, back, { type: "sellModule", uid });
  for (const step of [packed, back, sold]) expect(step.stage).toMatchObject({ ship: { design: { grid, parts } } });
  expect(sold.credits).toBeGreaterThan(result.credits);
  const skipped = applyAction(betaRun, state, { type: "skipActReward" });
  if (skipped.stage.name !== "port") throw Error();
  expect(skipped.stage.ship.design).toEqual(picked.stage.ship.design);
});

it("sometimes offers the port's extra cells as a refit the ship places itself", () => {
  const ship = offers(2)[0]!;
  let extensions = 0, refits = 0;
  for (let seed = 0; seed < 600; seed++) {
    const stage = dock(betaRun.port, ship, new Rng(seed), [{ id: "x", name: "X" }]);
    if (stage.name !== "bonus") throw Error();
    const bonus = stage.bonuses.find(b => b.kind === "gridExtension");
    if (!bonus || bonus.kind !== "gridExtension") continue;
    extensions++;
    if (bonus.refit) refits++;
  }
  expect(refits / extensions).toBeGreaterThan(0.35);
  expect(refits / extensions).toBeLessThan(0.65);

  const picked = applyAction(betaRun, createRun(betaRun, 2), { type: "pickShip", designId: ship.design.id });
  if (picked.stage.name !== "bonus") throw Error();
  const offer = (refit: boolean): RunState => ({ ...picked, stage: { ...(picked.stage as typeof picked.stage & { name: "bonus" }),
    bonuses: [{ kind: "gridExtension", cells: 2, ...(refit && { refit }) }] } });
  const byHand = applyAction(betaRun, offer(false), { type: "takeBonus", index: 0 });
  expect(byHand.stage).toMatchObject({ name: "port", freeCells: 2, ship: { design: picked.stage.ship.design } });
  const grown = applyAction(betaRun, offer(true), { type: "takeBonus", index: 0 });
  if (grown.stage.name !== "port") throw Error();
  expect(grown.stage.freeCells).toBe(0);
  expect(grown.credits).toBe(picked.credits);
  grew(picked.stage.ship, grown.stage.ship, 2);
  const [a, b] = grown.stage.ship.design.parts![0]!.cells;
  expect([b!.x, b!.y]).toEqual([a!.x, 2 * MID - a!.y - grown.stage.ship.design.deck!.pitch]);
});
