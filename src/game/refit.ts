/** T258. Where the hull grows when a ship gains cells with new hardware. The player chooses what
 * to fit, and the ship decides where: the same ship and choice always give the same place. */
import { MID } from "./hull";
import { insideFrame, playerFrame } from "./frame";
import { Rejected } from "./rejected";
import {
  addDeckCells, cellsAt, cellsOf, onMainDeck, rotate,
  type Cell, type Module, type Part, type Perk, type Rotation, type Ship,
} from "./ship";

/** Cells to add, in grid coordinates, which may lie left of or above the grid. */
export interface StationFit {
  x: number;
  y: number;
  rotation: Rotation;
  cells: Cell[];
}

/** Room left around a component for its armour, barrels and nozzles, on the 76 by 48 sheet. */
const sheet = { left: 9, right: 65, top: 3, bottom: 45 };

/** Where along the deck each component sits, from its stern to its bow. */
const station = { mount: 0.8, wing: 0.45, drive: 0.15, pod: 0.3 };

const key = ({ x, y }: Cell) => `${x},${y}`;

function survey(ship: Ship) {
  const { deck, grid, parts = [] } = ship.design;
  const cells = cellsOf(grid);
  const taken = new Set(cells.map(key));
  const frame = deck && playerFrame(deck.seed);
  /** A cell's top-left corner in hull pixels. */
  const at = (cell: Cell): Cell => deck
    ? { x: deck.x + cell.x * deck.pitch, y: deck.y + cell.y * deck.pitch } : cell;
  const open = (cell: Cell) => {
    if (taken.has(key(cell))) return false;
    if (!deck) return true;
    const { x, y } = at(cell);
    if (x < sheet.left || x + deck.pitch > sheet.right || y < sheet.top || y + deck.pitch > sheet.bottom) return false;
    return !deck.bays || onMainDeck(y, deck.pitch);
  };
  const touches = ({ x, y }: Cell) => [[0, 1], [1, 0], [0, -1], [-1, 0]].some(([dx, dy]) => taken.has(key({ x: x + dx!, y: y + dy! })));
  const columns = cells.map(c => at(c).x);
  const from = Math.min(...columns), to = Math.max(...columns) + (deck?.pitch ?? 1);
  /** The side of the axis a cell is on: -1 above, 1 below, 0 across it. */
  const side = (cell: Cell) => !deck ? 0 : at(cell).y + deck.pitch <= MID ? -1 : at(cell).y >= MID ? 1 : 0;
  const mirror = (pixel: Cell): Cell => ({ x: pixel.x, y: 2 * MID - pixel.y - deck!.pitch });
  return { deck, frame, parts, cells, taken, at, open, touches, from, to, side, mirror };
}

/** Lower is better: at the component's station, lying along the flank, out past the hull. */
function cost(view: ReturnType<typeof survey>, cells: Cell[], kind: Part["kind"]): number {
  const { deck, frame, parts, at, from, to, side } = view;
  if (!deck || !frame) return 0;
  const sides = cells.map(side);
  const above = sides.every(s => s === -1), below = sides.every(s => s === 1);
  const pixels = cells.map(at);
  const middle = pixels.reduce((sum, p) => sum + p.x + deck.pitch / 2, 0) / pixels.length;
  const wide = new Set(pixels.map(p => p.x)).size, tall = new Set(pixels.map(p => p.y)).size;
  let total = Math.abs(middle - (from + (to - from) * station[kind]));
  // A piece astride the axis is balanced too, but changes the outline less.
  if (!above && !below) total += sides.some(s => s !== 0) && new Set(sides).size > 1 ? 40 : 60;
  if (tall > wide) total += 12;
  // Hull weight evens out: take the side carrying fewer cells.
  const carried = (which: number) => parts.filter(p => p.kind !== "pod").flatMap(p => p.cells)
    .filter(p => (p.y + deck.pitch / 2 < MID ? -1 : 1) === which).length;
  if (above || below) total += 8 * carried(above ? -1 : 1);
  total += 3 * pixels.filter(p => insideFrame(frame, p.x, p.y, deck.pitch)).length;
  // A perk's component has no deck under it. Don't grow over one if there is anywhere else.
  total += 20 * pixels.filter(p => parts.some(part => part.fixed && part.cells.some(c => c.x === p.x && c.y === p.y))).length;
  // Stay close in, so a second component still has room beside it.
  total += Math.max(...pixels.map(p => Math.abs(p.y + deck.pitch / 2 - MID))) / 2;
  // Hanging past the deck, over nothing, needs a longer root.
  total += 6 * cells.filter(c => !view.touches(c)).length;
  return total;
}

/** The place a station module's component grows, or undefined when the hull has none left. */
export function stationFit(ship: Ship, module: Pick<Module, "shape" | "fitting">): StationFit | undefined {
  const view = survey(ship);
  const { deck, parts, at, open, touches, mirror } = view;
  const kind = module.fitting ?? "pod";
  const xs = view.cells.map(c => c.x), ys = view.cells.map(c => c.y);
  const fits: (StationFit & { cost: number })[] = [];
  const seen = new Set<string>();
  for (const rotation of [0, 1, 2, 3] as const) {
    const shape = rotate(module.shape, rotation);
    if (seen.has(shape.join("/"))) continue;
    seen.add(shape.join("/"));
    for (let y = Math.min(...ys) - 3; y <= Math.max(...ys) + 1; y++) {
      for (let x = Math.min(...xs) - 3; x <= Math.max(...xs) + 1; x++) {
        const cells = cellsAt(module, x, y, rotation);
        if (cells.every(open) && cells.some(touches)) fits.push({ x, y, rotation, cells, cost: cost(view, cells, kind) });
      }
    }
  }
  // A second of the same component goes opposite the first, so the hull ends up even.
  const first = deck && parts.find(p => p.kind === kind);
  if (first) {
    const wanted = new Set(first.cells.map(mirror).map(key));
    const twin = fits.find(fit => fit.cells.length === wanted.size && fit.cells.every(c => wanted.has(key(at(c)))));
    if (twin) return twin;
  }
  return fits.sort((a, b) => a.cost - b.cost)[0];
}

/** Fits a station reward: the hull grows its component and the module sits on the new cells. */
export function attachReward(ship: Ship, module: Module): Ship {
  const fit = stationFit(ship, module);
  if (!fit) throw new Rejected("The hull has no room for that component");
  const grown = grow(ship, fit.cells, module.fitting ?? "pod", module.id);
  const { x, y, rotation } = fit;
  // Growing left or up moved the grid over, and the new cells with it.
  const placed = { module, rotation, x: Math.max(0, x), y: Math.max(0, y), uid: ship.nextUid, upgrades: 0 };
  return { ...grown, installed: [...grown.installed, placed], nextUid: ship.nextUid + 1 };
}

/** Takes a station upgrade: the ship keeps its effect, and grows the component that shows it
 * where a two-cell module would have gone. No cells come with it, so a full hull still gets the effect. */
export function attachPerk(ship: Ship, perk: Perk): Ship {
  if (ship.perks?.some((held) => held.id === perk.id)) throw new Rejected("The ship has that upgrade");
  const after: Ship = { ...ship, perks: [...(ship.perks ?? []), perk] };
  const { deck, parts = [] } = ship.design;
  const fit = deck && stationFit(ship, { shape: ["##"], fitting: perk.fitting });
  if (!fit) return after;
  const part: Part = { kind: perk.fitting, fixed: true, from: perk.id,
    cells: fit.cells.map(c => ({ x: deck.x + c.x * deck.pitch, y: deck.y + c.y * deck.pitch })) };
  return { ...after, design: { ...after.design, parts: [...parts, part] } };
}

/** Empty cells on a pair of blisters, one each side. Odd numbers can't be shared out. */
export function podFit(ship: Ship, count: number): Cell[] | undefined {
  const view = survey(ship);
  const { deck, at, open, touches, mirror, taken } = view;
  if (!deck || count < 2 || count % 2) return;
  const xs = view.cells.map(c => c.x), ys = view.cells.map(c => c.y);
  const pairs: { cells: Cell[]; cost: number }[] = [];
  for (let y = Math.min(...ys) - 1; y <= Math.max(...ys) + 1; y++) {
    for (let x = Math.min(...xs); x <= Math.max(...xs); x++) {
      const top = { x, y };
      const pixel = mirror(at(top));
      const bottom = { x, y: (pixel.y - deck.y) / deck.pitch };
      if (view.side(top) !== -1 || ![top, bottom].every(c => open(c) && touches(c))) continue;
      pairs.push({ cells: [top, bottom], cost: cost(view, [top], "pod") });
    }
  }
  pairs.sort((a, b) => a.cost - b.cost);
  const chosen = pairs.slice(0, count / 2).flatMap(pair => pair.cells);
  return chosen.length === count && new Set(chosen.map(key)).size === count && !chosen.some(c => taken.has(key(c)))
    ? chosen : undefined;
}

/** The port's refit: the same free cells as before, on hardware the ship grows itself. */
export function attachPods(ship: Ship, count: number): Ship {
  const cells = podFit(ship, count);
  if (!cells) throw new Rejected("The hull has no room for that component");
  return grow(ship, cells, "pod");
}

function grow(ship: Ship, cells: Cell[], kind: Part["kind"], from?: string): Ship {
  const { deck, parts = [] } = ship.design;
  const grown = addDeckCells(ship, cells);
  if (!deck) return grown;
  const part: Part = { kind, ...(from && { from }),
    cells: cells.map(c => ({ x: deck.x + c.x * deck.pitch, y: deck.y + c.y * deck.pitch })) };
  return { ...grown, design: { ...grown.design, parts: [...parts, part] } };
}
