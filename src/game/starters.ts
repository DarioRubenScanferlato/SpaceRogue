import type { Rng } from "./rng";
import { paintCount, starterGenes, starterHullLabels, HullRng, MID, shipName } from "./hull";
import { insideFrame, playerFrame, type Frame } from "./frame";
import { buildShip, cellsOf, coveredCells, extendGrid, extensionSpots, fitModules, type Module, type Ship } from "./ship";

/** A deck before it is cut into rows: how many cells each column holds, from the stern. */
interface Layout {
  x: number;
  pitch: number;
  rows: number;
  heights: number[];
}

const bands = [[14, 16], [17, 20], [21, 24]] as const;

/** The tallest stack of cells, centred on the axis, that the hull takes over these pixels. It has
 * the parity of `rows`, so every column sits on the same grid lines. */
function columnHeight(frame: Frame, x: number, pitch: number, rows: number): number {
  let height = rows;
  while (height > 0 && !insideFrame(frame, x, MID - height * pitch / 2, pitch, 1)) height -= 2;
  return Math.max(0, height);
}

/** Cells are taken from the narrower end first, so the deck tapers where the drawing does. */
function trim(frame: Frame, layout: Layout, target: number): Layout {
  const heights = [...layout.heights];
  let { x } = layout;
  let count = heights.reduce((sum, height) => sum + height, 0);
  const width = (column: number) => Math.min(...frame.half.slice(x + column * layout.pitch, x + (column + 1) * layout.pitch));
  while (count > target && heights.length) {
    const ends = [heights.length - 1, 0].filter(i => count - Math.min(2, heights[i]!) >= target - 1)
      .sort((a, b) => width(a) - width(b) || heights[b]! - heights[a]!);
    const end = ends[0];
    if (end === undefined) break;
    const height = heights[end]!;
    if (height > 2) heights[end] = height - 2;
    else {
      heights.splice(end, 1);
      if (end === 0) x += layout.pitch;
    }
    count -= Math.min(2, height);
  }
  return { ...layout, x, heights };
}

/** Breaks in a clean taper: a column sunk between two taller ones, or one standing alone. */
const ragged = (heights: readonly number[]) => heights.filter((height, i) =>
  (heights.slice(0, i).some(h => h > height) && heights.slice(i + 1).some(h => h > height))
  || (heights.length > 1 && (heights[i - 1] ?? 0) < height && (heights[i + 1] ?? 0) < height)).length;

/** How much of the drawing the deck leaves bare. Lower follows the hull's shape more closely. */
function bare(frame: Frame, { x, pitch, heights }: Layout): number {
  let sum = 0;
  for (let at = frame.aft; at < frame.fore; at++) {
    const column = Math.floor((at - x) / pitch);
    const deck = (heights[column] ?? 0) * pitch / 2;
    sum += (frame.half[at]! - deck) ** 2;
  }
  return sum / (frame.fore - frame.aft);
}

function layouts(frame: Frame, target: number): Layout[] {
  const found: Layout[] = [];
  for (const pitch of [6, 5, 4]) for (const rows of [4, 3, 2]) {
    // An odd number of odd-sized rows would sit half a pixel off the axis.
    if (rows * pitch % 2) continue;
    for (let x = frame.aft; x + pitch <= frame.fore; x++) {
      const heights: number[] = [];
      // Eight columns is as wide as a deck may ever grow by buying cells.
      while (heights.length < 8) {
        const height = columnHeight(frame, x + heights.length * pitch, pitch, rows);
        if (!height) break;
        heights.push(height);
        if (heights.reduce((sum, h) => sum + h, 0) >= target - 1) {
          found.push(trim(frame, { x, pitch, rows, heights: [...heights] }, target));
        }
      }
    }
  }
  return found;
}

/** The main deck between two weapon bays, which fix its middle and the parity of its width. */
function bayLayouts(frame: Frame, target: number): Layout[] {
  const { centre, cells } = frame.bay!;
  const found: Layout[] = [];
  for (let columns = cells; columns <= 8; columns += 2) {
    const x = centre - 2 * columns;
    const heights = Array.from({ length: columns }, (_, i) => columnHeight(frame, x + i * 4, 4, 4));
    if (heights.some(height => !height)) continue;
    let count = heights.reduce((sum, height) => sum + height, 0);
    const width = (i: number) => Math.min(...frame.half.slice(x + i * 4, x + i * 4 + 4));
    while (count > target) {
      // Columns stay, so only the tall ones can give up cells, the narrowest first.
      const tall = heights.map((_, i) => i).filter(i => heights[i]! > 2)
        .sort((a, b) => width(a) - width(b) || Math.abs(b - (columns - 1) / 2) - Math.abs(a - (columns - 1) / 2));
      if (!tall.length || count - 2 < target - 1) break;
      heights[tall[0]!] = 2;
      count -= 2;
    }
    if (heights.includes(4)) found.push({ x, pitch: 4, rows: 4, heights });
  }
  return found;
}

/** Lay a deck along the hull before drawing anything that hangs off it. */
function starter(seed: number, modules: Module[], target: number): Ship | undefined {
  const frame = playerFrame(seed);
  const { genes, size, bay } = frame;
  const rng = new HullRng(seed ^ 0x5eed);
  let name = shipName(rng);
  while (name.length > 17) name = shipName(rng);
  const [low, high] = bands.find(([from, to]) => target >= from && target <= to)!;
  const pods = target >= 18 ? bay : undefined;
  const main = target - 2 * (pods?.cells ?? 0);
  const candidates = (pods ? bayLayouts(frame, main) : layouts(frame, main))
    .map(layout => {
      const count = layout.heights.reduce((sum, height) => sum + height, 0);
      const total = count + 2 * (pods?.cells ?? 0);
      return { ...layout, total, miss: Math.abs(count - main) };
    })
    .filter(({ total, miss }) => miss <= 1 && total >= low && total <= high)
    .map(layout => ({ ...layout, cost: (bare(frame, layout) + 6 * layout.miss + 25 * ragged(layout.heights)) * rng.range(0.85, 1.15) }))
    .sort((a, b) => a.cost - b.cost);

  // A few of the best are enough: a hull none of them fits is redrawn.
  for (const { x, pitch, heights, total } of candidates.slice(0, 12)) {
    const rows = pods ? 4 : Math.max(...heights);
    const shape = Array.from({ length: rows }, (_, row) => heights.map(height => {
      const first = (rows - height) / 2;
      return row >= first && row < first + height ? "#" : ".";
    }).join(""));
    if (!fitModules(shape, modules)) continue;
    const deck = { seed, x, y: MID - rows * pitch / 2, pitch };
    // Keep distinct armour budgets even at the boundary between two size bands.
    const armour = Math.round(49 - total * 1.5 + (size - 0.8) * 9) + rng.int(-1, 1);
    const [min, max] = total <= 16 ? [25, 30] : total <= 20 ? [20, 24] : [15, 19];
    const maxHull = Math.max(min, Math.min(max, armour));
    const description = `${starterHullLabels[genes.hull]}   •   ${total} deck cells`;
    const design = { id: "ship-" + seed.toString(36), name, description, maxHull, grid: shape, deck };
    const built = buildShip(design, modules);
    const ship = pods ? withBays(built, pods.cells) : built;
    if (roomToGrow(ship)) return ship;
  }
}

/** One row of reinforced cells per wing, with two rows of empty space between it and the deck. */
function withBays(ship: Ship, cells: number): Ship {
  const { design } = ship;
  const columns = design.grid[0]!.length;
  const start = (columns - cells) / 2;
  const row = ".".repeat(start) + "#".repeat(cells) + ".".repeat(columns - start - cells);
  const gap = ".".repeat(columns);
  return {
    ...ship,
    design: { ...design, deck: { ...design.deck!, y: 4, bays: true }, grid: [row, gap, gap, ...design.grid, gap, gap, row] },
    installed: ship.installed.map(m => ({ ...m, y: m.y + 3 })),
  };
}

/** A few places to add a cell, and both cells of a port's extension whichever goes in first. */
function roomToGrow(ship: Ship): boolean {
  const spots = extensionSpots(ship);
  return spots.length >= 4 && spots.every(({ x, y }) => extensionSpots(extendGrid(ship, x, y)).length > 0);
}

/** Redraw an incompatible hull without changing its allotted space or equipment. */
export function generateStarter(rng: Rng, modules: Module[], target: number, offered: readonly Ship[]): Ship {
  for (let attempt = 0; attempt < 64; attempt++) {
    const seed = rng.int(0, 0x7fffffff);
    const genes = starterGenes(seed);
    if (offered.some(other => {
      const previous = other.design.deck!.seed;
      const traits = starterGenes(previous);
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
  if (design.deck?.bays) {
    const reserved = cellsOf(design.grid).filter(c => c.y === 0 || c.y === design.grid.length - 1)
      .map(c => ({ ...c, type: "weapon" as const }));
    return { ...ship, design: { ...design, reserved } };
  }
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
