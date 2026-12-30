import { expect, it } from "vitest";
import { betaRun, defaultRun } from "../content/run";
import { maxAllocation, powerUp } from "./battle";
import { insideBay, insideFrame, playerFrame } from "./frame";
import { genesFromSeed, GENE_COUNTS, MID, starterGenes, starterHullLabels } from "./hull";
import { stationModules } from "../content/modules/station";
import { attachReward, podFit, stationFit } from "./refit";
import { Rng } from "./rng";
import { applyAction, createRun } from "./run";
import { purchaseDestination } from "./port";
import { canPlace, canRearrange, firstPlacement, buildShip, cargoOverflow, cellsOf, maxHull, extendGrid, extensionSpots, type Ship } from "./ship";
import { generateStarter } from "./starters";

/** True when every cell is on the plating between engine and cockpit, or out in a wing bay. */
function onHull(ship: Ship, cells: readonly { x: number; y: number }[]) {
  const deck = ship.design.deck!;
  const frame = playerFrame(deck.seed);
  return cells.every(c => {
    const left = deck.x + c.x * deck.pitch, top = deck.y + c.y * deck.pitch;
    return insideFrame(frame, left, top, deck.pitch) || (deck.bays && insideBay(deck, left, top));
  });
}

function positions(ship: Ship) {
  const { x, y, pitch } = ship.design.deck!;
  return ship.installed.map(m => [x + m.x * pitch, y + m.y * pitch]);
}

it("fits and powers every starter combination on each deck size", () => {
  const rng = new Rng(1234);
  const { reactors, weapons, cargoBays } = defaultRun.startingModules;
  for (const reactor of reactors) for (const weapon of weapons) for (const bay of cargoBays) {
    for (const [target, low, high] of [[14, 14, 16], [18, 17, 20], [24, 21, 24]] as const) {
      const ship = generateStarter(rng, [reactor, weapon, bay], target, []);
      // A deck that follows the hull may land a cell either side of the drawn size, inside its band.
      const cells = cellsOf(ship.design.grid).length;
      expect(Math.abs(cells - target)).toBeLessThanOrEqual(1);
      expect(cells).toBeGreaterThanOrEqual(low);
      expect(cells).toBeLessThanOrEqual(high);
      const gun = powerUp(ship).weapons[0]!;
      expect(gun.allocation).toBe(maxAllocation(gun));
    }
  }
});

it("centres the deck on the axis and keeps each column in one piece", () => {
  for (let seed = 0; seed < 100; seed++) {
    const { stage } = createRun(betaRun, seed);
    if (stage.name !== "pickShip") throw Error();
    for (const ship of stage.offers) {
      const { deck, grid } = ship.design;
      expect(deck!.y + grid.length * deck!.pitch / 2).toBe(MID);
      expect(grid).toEqual([...grid].reverse());
      for (let x = 0; x < grid[0]!.length; x++) {
        const column = grid.map(row => row[x]).join("");
        // A weapon bay sits apart from the main deck by two empty rows.
        expect(column.replace(/^#\.\.|\.\.#$/g, "")).toMatch(/^\.*#+\.*$/);
      }
    }
  }
});

it("trades hull for room and keeps expansions inside the body without moving equipment", () => {
  const layouts = new Set<string>();
  for (let seed = 0; seed < 50; seed++) {
    const { stage } = createRun(defaultRun, seed);
    if (stage.name !== "pickShip") throw Error();
    const sorted = [...stage.offers].sort((a, b) => b.hull - a.hull);
    expect(new Set(sorted.map(s => s.hull)).size).toBe(3);
    for (const [i, ship] of sorted.entries()) {
      const { deck, grid } = ship.design;
      const cells = cellsOf(grid);
      expect(cells.length).toBeGreaterThanOrEqual([14, 17, 21][i]!);
      expect(cells.length).toBeLessThanOrEqual([16, 20, 24][i]!);
      layouts.add(grid.join("/"));
      const spots = extensionSpots(ship);
      expect(deck).toBeDefined();
      expect(onHull(ship, [...cells, ...spots])).toBe(true);
      expect(spots.length).toBeGreaterThanOrEqual(2);
      for (const spot of spots) {
        const expanded = extendGrid(ship, spot.x, spot.y);
        expect(positions(expanded)).toEqual(positions(ship));
        expect(extensionSpots(expanded).length).toBeGreaterThan(0);
      }
    }
  }
  expect(layouts.size).toBeGreaterThan(30);
});

it("reserves only vacant beta edge cells and preserves their location as the deck expands", () => {
  let guarded = 0;
  for (let seed = 0; seed < 30; seed++) {
    const beta = createRun(betaRun, seed);
    const unreserved = createRun({ ...betaRun, reservedDecks: false }, seed);
    expect(beta.map).toEqual(unreserved.map);
    if (beta.stage.name !== "pickShip" || unreserved.stage.name !== "pickShip") throw Error();
    for (const [i, ship] of beta.stage.offers.entries()) {
      expect(unreserved.stage.offers[i]!.design.reserved).toBeUndefined();
      expect(ship.installed).toEqual(unreserved.stage.offers[i]!.installed);
      for (const m of ship.installed) expect(canPlace(ship, m.uid, m.module, m.x, m.y, m.rotation)).toBe(true);
      if (!ship.design.reserved) continue;
      guarded++;
      for (const { x, y } of extensionSpots(ship).filter(c => c.x < 0 || c.y < 0)) {
        const grown = extendGrid(ship, x, y);
        expect(grown.design.reserved).toEqual(ship.design.reserved.map(r =>
          ({ ...r, x: r.x - Math.min(0, x), y: r.y - Math.min(0, y) })));
      }
    }
  }
  expect(guarded).toBeGreaterThan(0);
  expect(guarded).toBeLessThan(90);
});

it("checks reserved cells under the whole footprint, including packing and cargo fallback", () => {
  const part = (id: string) => betaRun.port.modules.find(m => m.id === id)!;
  const gun = part("needle-laser");
  const jets = part("vector-jets");
  const design = { id: "aft", name: "Aft", maxHull: 12, description: "", grid: ["##", "#."],
    reserved: [{ x: 1, y: 0, type: "weapon" as const }] };
  const empty = buildShip(design, []);
  expect(canPlace(empty, 1, jets, 0, 0, 0)).toBe(false);
  expect(canPlace(empty, 1, jets, 0, 0, 1)).toBe(true);
  expect(firstPlacement(empty, gun)).toMatchObject({ x: 1, y: 0 });
  expect(firstPlacement(empty, jets)).toMatchObject({ rotation: 1 });
  const shifted = buildShip(design, [gun]);
  expect(firstPlacement(shifted, jets)).toBeUndefined();
  expect(canRearrange(shifted, jets)).toBe(true);
  expect(canRearrange(buildShip(design, [part("micro-jets")]), jets)).toBe(false);
  const bay = defaultRun.startingModules.cargoBays[0];
  const packed = buildShip({ ...design, grid: ["##"], reserved: [{ x: 1, y: 0, type: "weapon" }] },
    [{ ...bay, shape: ["#"] }]);
  expect(purchaseDestination(packed, { fuel: 0, ammo: 0, goods: [] }, part("micro-jets")).kind).toBe("cargo");
  expect(purchaseDestination(packed, { fuel: bay.capacity, ammo: 0, goods: [] }, part("micro-jets")).kind).toBe("blocked");
});

it("gives each beta offer its own item, applied once to the ship that is picked", () => {
  for (let seed = 1; seed <= 200; seed++) {
    const run = createRun(betaRun, seed);
    if (run.stage.name !== "pickShip") throw new Error("Expected offers");
    const { offers } = run.stage;
    expect(new Set(offers.map((ship) => ship.items[0]!.item.id)).size).toBe(3);
    for (const ship of offers) {
      expect(ship.items).toHaveLength(1);
      expect(ship.hull).toBe(maxHull(ship));
      expect(cargoOverflow(ship, run)).toBe(0);
    }
    const picked = applyAction(betaRun, run, { type: "pickShip", designId: offers[1]!.design.id });
    if (picked.stage.name !== "bonus") throw new Error("Expected the port bonus");
    expect(picked.stage.ship.items).toEqual(offers[1]!.items);
  }
  expect(createRun(betaRun, 9)).toEqual(createRun(betaRun, 9));
});

it("fits cannons on isolated wings without opening the gap to other modules", () => {
  const part = (id: string) => betaRun.port.modules.find(m => m.id === id)!;
  const gun = { ...part("needle-laser"), shape: ["##"] };
  for (const [seed, width] of [[21, 3], [47, 2]] as const) {
    const { stage } = createRun(betaRun, seed);
    if (stage.name !== "pickShip") throw Error();
    const ship = stage.offers[0]!;
    const { grid, reserved, deck } = ship.design;
    expect(reserved).toHaveLength(width * 2);
    expect(cellsOf(grid)).toHaveLength(22);
    for (const y of [0, grid.length - 1]) {
      const x = grid[y]!.indexOf("#");
      expect(grid[y]!.includes("#".repeat(width))).toBe(true);
      expect(canPlace(ship, -1, gun, x, y, 0)).toBe(true);
      expect(canPlace(ship, -1, part("micro-jets"), x, y, 0)).toBe(false);
      expect(canPlace(ship, -1, gun, x, y === 0 ? 0 : y - 1, 1)).toBe(false);
      expect(extensionSpots(ship).every(p => Math.abs(p.y - y) > 1)).toBe(true);
    }
    expect(deck!.bays).toBe(true);
    expect(onHull(ship, cellsOf(grid))).toBe(true);
    expect(firstPlacement(ship, gun)?.y).toBe(0);
    const spot = extensionSpots(ship)[0]!;
    expect(positions(extendGrid(ship, spot.x, spot.y))).toEqual(positions(ship));
  }
});

it("prefers an intact second bay when the first wing has only a single slot left", () => {
  const { stage } = createRun(betaRun, 21);
  if (stage.name !== "pickShip") throw Error();
  const ship = stage.offers[0]!;
  const installed = ship.installed.map(m => m.module.type === "weapon" ? { ...m, x: 1, y: 0 } : m);
  const beam = installed.find(m => m.module.type === "weapon")!.module;
  expect(firstPlacement({ ...ship, installed }, beam)).toMatchObject({ y: 9 });
});

it("adds four silhouettes to the starting hulls and leaves the generator's own alone (T266)", () => {
  const added = starterHullLabels.slice(GENE_COUNTS.hull);
  expect(added).toEqual(["Hammerhead", "Dumbbell", "Ziggurat", "Teardrop"]);
  const found = new Map<string, number>();
  for (let seed = 1; seed <= 300; seed++) {
    const run = createRun(betaRun, seed);
    if (run.stage.name !== "pickShip") throw Error();
    for (const ship of run.stage.offers) {
      const name = added.find(label => ship.design.description.startsWith(label));
      if (!name) continue;
      found.set(name, (found.get(name) ?? 0) + 1);
      const deck = ship.design.deck!;
      expect(starterHullLabels[starterGenes(deck.seed).hull]).toBe(name);
      expect(onHull(ship, cellsOf(ship.design.grid))).toBe(true);
      expect(onHull(ship, extensionSpots(ship))).toBe(true);
      expect(extensionSpots(ship).length).toBeGreaterThanOrEqual(4);
      expect({ name, seed: deck.seed, pods: !!podFit(ship, 2) }).toMatchObject({ pods: true });
      for (const first of stationModules) for (const second of stationModules) {
        expect({ name, seed: deck.seed, fit: !!stationFit(attachReward(ship, first), second) }).toMatchObject({ fit: true });
      }
    }
  }
  expect([...found.keys()].sort()).toEqual([...added].sort());
  for (const count of found.values()) expect(count).toBeGreaterThan(10);
  for (let seed = 0; seed < 500; seed++) {
    const own = genesFromSeed(seed), starting = starterGenes(seed);
    expect(own.hull).toBeLessThan(GENE_COUNTS.hull);
    if (starting.hull < GENE_COUNTS.hull) expect(starting).toEqual(own);
    else expect(starting).toEqual({ ...own, hull: starting.hull });
  }
}, 60_000);
