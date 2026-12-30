import { expect, it } from "vitest";
import { stationModules } from "../../content/modules/station";
import { betaRun, defaultRun } from "../../content/run";
import { paintCount } from "../../game/hull";
import { attachPods, attachPerk, attachReward, podFit } from "../../game/refit";
import { Rng } from "../../game/rng";
import { createRun } from "../../game/run";
import { cellsOf, extendGrid, extensionSpots, type Cell, type Module, type Ship } from "../../game/ship";
import { type Finish, finishes, finishOf, generatedSprite, playerNozzles, playerSprite, primer, rewardPlaces } from "./generatedShip";
import { PALETTES } from "./shipPalettes";
import { perks } from "../../content/perks";
import { rewardShapes } from "./rewardShapes";

const [battery, bunker, vane] = stationModules as [Module, Module, Module];
const finishNames = Object.keys(finishes) as Finish[];
const outlines = new Set(PALETTES.flatMap(p => [p, ...finishNames.map(f => primer(p, f))].map(of => of.c.outline.slice(1))));

function offers(seed: number, config = betaRun) {
  const { stage } = createRun(config, seed);
  if (stage.name !== "pickShip") throw Error();
  return stage.offers;
}

/** The cells whose pixels aren't all on the drawn hull: empty space or its outline shows under them. */
function offHull(ship: Ship, cells: readonly Cell[] = cellsOf(ship.design.grid)): Cell[] {
  const deck = ship.design.deck!;
  const { data, width } = playerSprite(ship);
  return cells.filter(cell => {
    for (let row = 0; row < deck.pitch; row++) {
      const start = (deck.y + cell.y * deck.pitch + row) * width + deck.x + cell.x * deck.pitch;
      for (const pixel of data.slice(start, start + deck.pitch)) if (!pixel || outlines.has(pixel)) return true;
    }
    return false;
  });
}

it("draws every starting deck cell, and every cell that can be bought, on filled hull", () => {
  expect(PALETTES).toHaveLength(paintCount);
  for (const config of [defaultRun, betaRun]) {
    for (let seed = 0; seed < 100; seed++) for (const ship of offers(seed, config)) {
      expect({ seed, ship: ship.design.id, off: offHull(ship) }).toMatchObject({ off: [] });
      expect(offHull(ship, extensionSpots(ship))).toEqual([]);
    }
  }
}, 20_000);

it("keeps the deck on the drawing however the ship has grown", () => {
  const rng = new Rng(258);
  for (let seed = 1; seed <= 40; seed++) for (let ship of offers(seed)) {
    for (let i = 0; i < 8; i++) {
      const spots = extensionSpots(ship);
      if (!spots.length) break;
      const { x, y } = spots[rng.int(0, spots.length - 1)]!;
      ship = extendGrid(ship, x, y);
    }
    expect(offHull(ship)).toEqual([]);
    if (podFit(ship, 2)) ship = attachPods(ship, 2);
    for (const module of [stationModules[seed % 3]!, stationModules[(seed >> 2) % 3]!]) ship = attachReward(ship, module);
    expect(offHull(ship)).toEqual([]);
    expect(offHull(ship, extensionSpots(ship))).toEqual([]);
  }
}, 20_000);

it("replays the same pixels, and gives each upgrade path its own shape", () => {
  expect(generatedSprite(42)).toEqual(generatedSprite(42));
  expect(generatedSprite(42)).not.toEqual(generatedSprite(43));
  const ship = offers(3)[1]!;
  const paths = [[], [battery], [bunker], [vane], [battery, battery], [bunker, vane]]
    .map(path => path.reduce(attachReward, ship));
  for (const grown of paths) {
    const copy: Ship = JSON.parse(JSON.stringify(grown));
    expect(playerSprite(copy)).toEqual(playerSprite(grown));
    expect(playerNozzles(copy)).toEqual(playerNozzles(grown));
  }
  const silhouettes = paths.map(grown => playerSprite(grown).data.map(pixel => pixel ? 1 : 0).join(""));
  expect(new Set(silhouettes).size).toBe(paths.length);
});

/** How many of these pixels, on either side of the hull, fall under a deck cell. */
function covered(ship: Ship, pixels: readonly string[]): number {
  const deck = ship.design.deck!;
  const cells = new Set(cellsOf(ship.design.grid).map(cell => `${cell.x},${cell.y}`));
  return pixels.filter(pixel => {
    const [x, d] = pixel.split(",").map(Number) as [number, number];
    return [23 - d, 24 + d].some(y => cells.has(`${Math.floor((x - deck.x) / deck.pitch)},${Math.floor((y - deck.y) / deck.pitch)}`));
  }).length;
}

it("gives each station reward its own shape, alone and beside any other (T288)", () => {
  const rewards = [
    ...perks.map(perk => (ship: Ship) => attachPerk(ship, perk)),
    ...stationModules.map(module => (ship: Ship) => attachReward(ship, module)),
  ];
  expect(rewards).toHaveLength(Object.keys(rewardShapes).length);
  for (const seed of [1, 3, 4, 8, 12]) {
    const ship = offers(seed)[seed % 3]!;
    const shape = (of: Ship) => playerSprite(of).data.map(pixel => (pixel ? "1" : "0")).join("");
    const alone = rewards.map(give => shape(give(ship)));
    const pairs = rewards.flatMap((first, i) => rewards.slice(i + 1).map((second, j) =>
      ({ i, j: i + 1 + j, drawn: shape(second(first(ship))) })));
    const all = [shape(ship), ...alone, ...pairs.map(pair => pair.drawn)];
    expect({ seed, shapes: new Set(all).size }).toEqual({ seed, shapes: all.length });
    // Neither of a pair hides behind the other, and neither lies under a deck cell, where a fight paints over it.
    for (const { i, j } of pairs) {
      const grown = rewards[j]!(rewards[i]!(ship));
      const [first, second] = rewardPlaces(grown).map(placed => new Set(placed.pixels.map(p => `${p.x},${p.d}`)));
      const shared = [...first!].filter(pixel => second!.has(pixel)).length;
      expect({ seed, i, j, shared, under: covered(grown, [...first!, ...second!]) }).toEqual({ seed, i, j, shared: 0, under: 0 });
    }
  }
}, 30_000);

it("draws every reward's shape on an even grid, with its bare mounting the same size", () => {
  for (const [id, { rows, bare = rows }] of Object.entries(rewardShapes)) {
    expect({ id, widths: new Set([...rows, ...bare].map(row => row.length)).size }).toEqual({ id, widths: 1 });
    expect({ id, height: bare.length }).toEqual({ id, height: rows.length });
  }
});

it("earns colour: primer at first, then the seed's paint on the new hardware, then the whole hull", () => {
  const ship = offers(3)[1]!;
  const own = PALETTES[ship.design.deck!.seed % PALETTES.length]!;
  const plain = new Set(Object.values(primer(own, finishOf(ship.design.deck!.seed)).c).map(colour => colour.slice(1)));
  const painted = (of: Ship) => playerSprite(of).data.filter(pixel => pixel && !plain.has(pixel)).length;
  const one = attachReward(ship, battery);
  const two = attachReward(one, vane);
  expect(painted(ship)).toBe(0);
  expect(painted(one)).toBeGreaterThan(0);
  expect(painted(two)).toBeGreaterThan(painted(one));
});

it("leaves the yard in one of four neutral finishes, the same one every time", () => {
  const hullColour = (name: Finish) => finishes[name].mid.slice(1);
  const seen = new Set<Finish>();
  for (let seed = 1; seed <= 20 && seen.size < finishNames.length; seed++) for (const ship of offers(seed)) {
    const finish = finishOf(ship.design.deck!.seed);
    seen.add(finish);
    const { data } = playerSprite(ship);
    expect(finishNames.filter(name => data.includes(hullColour(name)))).toEqual([finish]);
    expect(finishOf(offers(seed).find(o => o.design.id === ship.design.id)!.design.deck!.seed)).toBe(finish);
  }
  expect([...seen].sort()).toEqual([...finishNames].sort());
  // The second station paints over it, whichever it was.
  const painted = attachReward(attachReward(offers(3)[1]!, battery), vane);
  for (const name of finishNames) expect(playerSprite(painted).data).not.toContain(hullColour(name));
});

it("drops the equipment's details when it leaves, and keeps the structure and paint", () => {
  const ship = offers(5)[0]!;
  const solid = (of: Ship) => playerSprite(of).data.map(Boolean);
  for (const module of stationModules) {
    const grown = attachReward(ship, module);
    const without = { ...grown, installed: grown.installed.filter(m => m.module !== module) };
    expect(playerSprite(without)).not.toEqual(playerSprite(grown));
    // Only barrels and nozzle flames reach past the structure, so little of the outline goes.
    const kept = solid(without), before = solid(grown);
    const gone = before.filter((filled, i) => filled && !kept[i]).length;
    expect(gone).toBeLessThan(before.filter(Boolean).length / 8);
    expect(kept.filter(Boolean).length).toBeGreaterThan(solid(ship).filter(Boolean).length);
    expect(playerSprite(without).data).toContain(PALETTES[ship.design.deck!.seed % PALETTES.length]!.c.trim.slice(1));
  }
});
