import { expect, it } from "vitest";
import { betaRun, defaultRun } from "../content/run";
import { maxAllocation, powerUp } from "./battle";
import { insideHull, pressureHull } from "./hull";
import { Rng } from "./rng";
import { createRun } from "./run";
import { purchaseDestination } from "./port";
import { canPlace, canRearrange, firstPlacement, buildShip, cellsOf, extendGrid, extensionSpots, type Ship } from "./ship";
import { generateStarter } from "./starters";

function positions(ship: Ship) {
  const { x, y, pitch } = ship.design.deck!;
  return ship.installed.map(m => [x + m.x * pitch, y + m.y * pitch]);
}

it("fits and powers every starter combination on each deck size", () => {
  const rng = new Rng(1234);
  const { reactors, weapons, cargoBays } = defaultRun.startingModules;
  for (const reactor of reactors) for (const weapon of weapons) for (const bay of cargoBays) {
    for (const target of [14, 18, 24]) {
      const ship = generateStarter(rng, [reactor, weapon, bay], target, []);
      expect(cellsOf(ship.design.grid)).toHaveLength(target);
      const gun = powerUp(ship).weapons[0]!;
      expect(gun.allocation).toBe(maxAllocation(gun));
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
      const widths = pressureHull(deck!.seed).hullHW;
      expect([...cells, ...spots].every(p => insideHull(deck!, p.x, p.y, widths))).toBe(true);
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
    const alpha = createRun(defaultRun, seed);
    expect(beta.map).toEqual(alpha.map);
    if (beta.stage.name !== "pickShip" || alpha.stage.name !== "pickShip") throw Error();
    for (const [i, ship] of beta.stage.offers.entries()) {
      expect(alpha.stage.offers[i]!.design.reserved).toBeUndefined();
      expect(ship.installed).toEqual(alpha.stage.offers[i]!.installed);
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
