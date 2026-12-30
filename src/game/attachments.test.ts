import { expect, it } from "vitest";
import { stationModules } from "../content/modules/station";
import { betaRun } from "../content/run";
import { applyAction, createRun } from "./run";
import { attachReward, attachments, cellsOf, coveredCells, type Ship } from "./ship";

function offer(seed: number) {
  const { stage } = createRun(betaRun, seed);
  if (stage.name !== "pickShip") throw Error();
  return stage.offers;
}

it("all three rewards fit generated decks without bridging detached weapon bays", () => {
  for (let seed = 1; seed <= 100; seed++) for (const ship of offer(seed)) {
    const deck = ship.design.deck!;
    for (const module of stationModules) {
      const places = ([0, 1, 2, 3] as const).flatMap(turn => attachments(ship, module, turn));
      expect(places.length).toBeGreaterThan(0);
      for (const p of places) {
        const cells = coveredCells({ ...p, module, uid: 0, upgrades: 0 });
        if (cells.some(c => deck.y + c.y * deck.pitch < 12 || deck.y + (c.y + 1) * deck.pitch > 36))
          throw Error("Outside main deck");
      }
    }
  }
});

it("adds just the footprint above a full deck, keeps the old modules and rejects bad anchors", () => {
  const base = offer(1)[0]!;
  const module = stationModules[0]!;
  const ship: Ship = { ...base, design: { ...base.design, deck: undefined, reserved: [], grid: ["##"] },
    installed: [{ module, upgrades: 0, uid: 1, x: 0, y: 0, rotation: 0 }] };
  const above = { x: 0, y: -1, rotation: 0 } as const;
  const after = attachReward(ship, module, above);
  expect(after.design.grid).toEqual(["##", "##"]);
  expect(after.installed.map(m => m.y)).toEqual([1, 0]);
  expect(ship.design.grid).toEqual(["##"]);
  for (const [x, y] of [[2, -1], [1, 0], [0, -2]] as const)
    expect(() => attachReward(ship, module, { x, y, rotation: 0 })).toThrow();
  expect(cellsOf(attachReward(ship, stationModules[2]!, { ...above, y: -2 }).design.grid)).toHaveLength(5);
});

it("previews without mutation, requires confirmation, and retains cells through moves, packing and sale", () => {
  const start = createRun(betaRun, 2);
  const ship = offer(2)[0]!;
  const picked = applyAction(betaRun, start, { type: "pickShip", designId: ship.design.id });
  if (picked.stage.name !== "bonus") throw Error();
  const module = stationModules[0]!;
  const state = { ...picked, act: 2, stage: { ...picked.stage, bonuses: [{ kind: "module" as const, module, edge: true }] } };
  const before = JSON.stringify(state);
  const at = attachments(ship, module, 0)[0]!;
  expect(JSON.stringify(state)).toBe(before);
  expect(() => applyAction(betaRun, state, { type: "takeBonus", index: 0 })).toThrow(/Confirm/);
  const action = { type: "takeBonus", index: 0, at } as const;
  const result = applyAction(betaRun, state, action);
  expect(result).toEqual(applyAction(betaRun, JSON.parse(before), action));
  if (result.stage.name !== "port") throw Error();
  const installed = result.stage.ship.installed.at(-1)!;
  const uid = installed.uid;
  const grid = result.stage.ship.design.grid;
  const packed = applyAction(betaRun, result, { type: "stowModule", uid });
  const back = applyAction(betaRun, packed, { type: "placeModule", uid, x: installed.x, y: installed.y, rotation: 2 });
  const sold = applyAction(betaRun, back, { type: "sellModule", uid });
  for (const step of [packed, back, sold]) expect(step.stage).toMatchObject({ ship: { design: { grid } } });
  expect(sold.credits).toBeGreaterThan(result.credits);
});

it("can mount another L on the two short decks that need additional support", () => {
  const vane = stationModules[2]!;
  for (const seed of [66, 71]) for (const ship of offer(seed)) {
    const spots = (s: Ship) => ([0, 1, 2, 3] as const).flatMap(turn => attachments(s, vane, turn));
    const grown = attachReward(ship, vane, spots(ship)[0]!);
    expect(spots(grown).length).toBeGreaterThan(0);
  }
});
