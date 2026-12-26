import type { Rng } from "./rng";
import { paintCount, genesFromSeed, insideHull, GENE_LABELS, HullRng, MID, pressureHull, shipName } from "./hull";
import { buildShip, cellsOf, coveredCells, extensionSpots, fitModules, type Module, type Ship } from "./ship";

/** Lay a deck inside the keel before drawing engines, hardpoints or wings. */
function starter(seed: number, modules: Module[], target: number): Ship | undefined {
  const { genes, tailX, bodyLen, hullHW, size } = pressureHull(seed);
  const rng = new HullRng(seed ^ 0x5eed);
  let name = shipName(rng);
  while (name.length > 17) name = shipName(rng);
  const rows = target < 18 ? 3 : 4;
  const cols = Math.min(7, Math.ceil(target / rows) + rng.int(0, 1));
  const centre = tailX + Math.round(bodyLen * rng.range(0.39, 0.48));
  for (const pitch of [5, 4, 3]) {
    const deck = { seed, x: centre - Math.floor(cols * pitch / 2), y: MID - Math.floor(rows * pitch / 2), pitch };
    const grid = Array.from({ length: rows }, (_, y) =>
      Array.from({ length: cols }, (_, x) => insideHull(deck, x, y, hullHW) ? "#" : "."));
    const shape = () => grid.map(row => row.join(""));
    let count = cellsOf(shape()).length;
    if (count < target || !fitModules(shape(), modules)) continue;
    // Keep aisles connected. Sacrifice corners for armour, stopping before
    // a cut would displace any of the three pieces of starting equipment.
    while (count > target) {
      const corners = [0, rows - 1].flatMap(y =>
        [grid[y]!.indexOf("#"), grid[y]!.lastIndexOf("#")].map(x => ({ x, y })));
      let cut = false;
      while (corners.length) {
        const { x, y } = corners.splice(rng.int(0, corners.length - 1), 1)[0]!;
        if (grid[y]!.filter(c => c === "#").length <= 3) continue;
        grid[y]![x] = ".";
        if (fitModules(shape(), modules)) {
          count--;
          cut = true;
          break;
        }
        grid[y]![x] = "#";
      }
      if (!cut) break;
    }
    if (count !== target) continue;
    // Keep distinct armour budgets even at the boundary between two size bands.
    const armour = Math.round(49 - count * 1.5 + (size - 0.8) * 9) + rng.int(-1, 1);
    const [min, max] = count <= 16 ? [25, 30] : count <= 20 ? [20, 24] : [15, 19];
    const maxHull = Math.max(min, Math.min(max, armour));
    const description = `${GENE_LABELS.hull[genes.hull]}   •   ${count} deck cells`;
    const design = { id: "ship-" + seed.toString(36), name, description, maxHull, grid: shape(), deck };
    // Reserve room for expansion without letting cells spill onto wings.
    if (extensionSpots({ design }).length >= 4) return buildShip(design, modules);
  }
}

/** Redraw an incompatible hull without changing its allotted space or equipment. */
export function generateStarter(rng: Rng, modules: Module[], target: number, offered: readonly Ship[]): Ship {
  for (let attempt = 0; attempt < 64; attempt++) {
    const seed = rng.int(0, 0x7fffffff);
    const genes = genesFromSeed(seed);
    if (offered.some(other => {
      const previous = other.design.deck!.seed;
      const traits = genesFromSeed(previous);
      return previous % paintCount === seed % paintCount || traits.wing === genes.wing || traits.hull === genes.hull;
    })) continue;
    const ship = starter(seed, modules, target);
    if (ship && !offered.some(other => other.design.name === ship.design.name)) return ship;
  }
  throw new Error(`Cannot fit starting equipment on a ${target}-cell deck`);
}

/** After fitting the starter, mark empty end cells without consuming any map
 * randomness. One-cell weapons and thrusters can always use these slots. */
export function reserveCells(ship: Ship): Ship {
  const { design } = ship;
  const rng = new HullRng(design.deck!.seed ^ 0xace);
  if (!rng.chance(0.5)) return ship;
  const occupied = ship.installed.flatMap(coveredCells);
  const empty = cellsOf(design.grid).filter(c => !occupied.some(m => m.x === c.x && m.y === c.y));
  const reserved = [];
  for (const type of ["thrusters", "weapon"] as const) {
    const edge = empty.filter(c => {
      const row = design.grid[c.y]!;
      return c.x === (type === "thrusters" ? row.indexOf("#") : row.lastIndexOf("#"));
    });
    if (edge.length && (!reserved.length || rng.chance(0.5))) {
      reserved.push({ ...edge[rng.int(0, edge.length - 1)]!, type });
    }
  }
  return reserved.length ? { ...ship, design: { ...design, reserved } } : ship;
}
