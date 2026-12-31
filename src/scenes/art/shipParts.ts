/** T258. The components a player's hull grows, drawn around the deck cells they brought. They are
 * drawn in pairs about the axis, so the ship stays a ship whichever side holds the cells. */
import { GRID_W, MID } from "../../game/hull";
import type { Frame } from "../../game/frame";
import type { Part } from "../../game/ship";
import { type RewardShape, rewardShapes } from "./rewardShapes";
import { M } from "./shipPalettes";

/** How many of each station module are aboard, by its id. */
export type Gear = Partial<Record<string, number>>;

export interface Brush {
  /** Paints a pixel and its mirror: `d` counts rows out from the axis. */
  put(x: number, d: number, material: number): void;
  /** An exhaust behind this column, on both sides. */
  jet(x: number, d: number): void;
}

/** The farthest row from the axis a drawing may reach, leaving one for its outline. */
const reach = MID - 2;

/** A part's rows from the axis, column by column. */
function footprint(part: Part, pitch: number) {
  const columns = new Map<number, [inner: number, outer: number]>();
  for (const { x, y } of part.cells) {
    const inner = y + pitch <= MID ? MID - y - pitch : Math.max(0, y - MID);
    const outer = y + pitch <= MID ? MID - 1 - y : Math.max(MID - 1 - y, y + pitch - MID - 1);
    for (let at = x; at < x + pitch; at++) {
      const known = columns.get(at);
      columns.set(at, known ? [Math.min(known[0], inner), Math.max(known[1], outer)] : [inner, outer]);
    }
  }
  const xs = [...columns.keys()];
  const from = Math.min(...xs), to = Math.max(...xs);
  /** The nearest column the part covers, for pixels just beyond its ends. */
  const rows = (x: number) => columns.get(Math.max(from, Math.min(to, x))) ?? columns.get(from)!;
  return { from, to, rows, inner: Math.min(...xs.map(x => columns.get(x)![0])), outer: Math.max(...xs.map(x => columns.get(x)![1])) };
}

/** An armoured blister around the cells, rooted in the hull beside it. */
function housing(brush: Brush, frame: Frame, part: ReturnType<typeof footprint>) {
  const { from, to, rows } = part;
  for (let x = from - 3; x <= to + 3; x++) {
    const past = Math.max(from - x, x - to, 0);
    const [inner, outer] = rows(x);
    const top = Math.min(reach, outer + 2 - Math.max(0, past - 1) * 2);
    const half = frame.half[x] ?? 0;
    const root = Math.max(0, half ? Math.min(half - 1, inner - 2) : inner - 4);
    for (let d = root; d <= top; d++) brush.put(x, d, M.HULL);
    if (past < 3) brush.put(x, top - 1, M.TRIM);
    // Inside the outline, the plate needs an edge of its own.
    if (top < half) brush.put(x, top, M.MECH);
    // A seam where the new plate meets the old hull.
    if (half && half + 1 < inner - 1) brush.put(x, half, M.MECH);
    if (past === 3) for (let d = root; d <= top; d += 2) brush.put(x, d, M.MECH);
  }
}

/** Where a shape goes: its left column and the row from the axis that its inner edge sits on. */
interface Berth {
  x: number;
  d: number;
}

const glyphs: Record<string, number> = {
  H: M.HULL, W: M.WING, m: M.METAL, M: M.MECH, T: M.TRIM, A: M.ACCENT, G: M.GLOW, S: M.SIGNATURE,
};

const pixelsOf = (rows: readonly string[]) => rows.flatMap((row, r) =>
  [...row].flatMap((glyph, x) => (glyph === "." ? [] : [{ x, d: rows.length - 1 - r, glyph }])));

/**
 * The free place nearest the reward's own: off every deck cell, which the fight paints over, clear of the
 * shapes already there, and close enough to the hull to be bolted to it. A crowded hull keeps the
 * nominal place, overlap and all, so a reward is never left out.
 */
function berth(frame: Frame, rows: readonly string[], want: Berth, taken: (x: number, d: number) => boolean): Berth {
  const pixels = pixelsOf(rows);
  const height = rows.length;
  const free = (at: Berth) => pixels.every(p => {
    const x = at.x + p.x, d = at.d + p.d;
    return x >= 1 && x <= GRID_W - 2 && d <= reach && !taken(x, d);
  }) && pixels.some(p => p.d === 0 && at.d <= (frame.half[at.x + p.x] ?? 0) + 3 && (frame.half[at.x + p.x] ?? 0) > 0);
  let best: Berth | undefined, price = Infinity;
  for (let shift = -40; shift <= 40; shift++) {
    for (let d = 1; d <= reach - height + 1; d++) {
      const cost = Math.abs(shift) + 3 * Math.abs(d - want.d);
      if (cost < price && free({ x: want.x + shift, d })) [best, price] = [{ x: want.x + shift, d }, cost];
    }
  }
  return best ?? want;
}

/** Bolts a shape on: a seam where it lies on plating, struts where it stands off it. */
function bolt(brush: Brush, frame: Frame, shape: RewardShape, rows: readonly string[], at: Berth,
  claim: (x: number, d: number) => void, taken: (x: number, d: number) => boolean): void {
  const pixels = pixelsOf(rows);
  const own = new Set(pixels.map(p => `${at.x + p.x},${at.d + p.d}`));
  for (const p of pixels) {
    for (const [dx, dd] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
      const x = at.x + p.x + dx, d = at.d + p.d + dd;
      if (d >= 0 && d <= (frame.half[x] ?? 0) && !own.has(`${x},${d}`) && !taken(x, d)) brush.put(x, d, M.MECH);
    }
  }
  for (const p of pixels) {
    if (p.d !== 0 || p.x % 3 !== 1) continue;
    const x = at.x + p.x, hull = frame.half[x] ?? 0;
    for (let d = hull + 1; hull && d < at.d; d++) if (!taken(x, d)) brush.put(x, d, M.METAL);
  }
  for (const p of pixels) {
    const x = at.x + p.x, d = at.d + p.d;
    brush.put(x, d, glyphs[p.glyph]!);
    if (shape.jets && p.x === 0 && p.glyph === "G") brush.jet(x - 1, d);
  }
  // A pixel of clear space all round, so two rewards never run into one another.
  for (const p of pixels) {
    for (let dx = -1; dx <= 1; dx++) for (let dd = -1; dd <= 1; dd++) claim(at.x + p.x + dx, at.d + p.d + dd);
  }
}

/** The stern bell, widened for a ship that has been feeding it. */
function wideBell(brush: Brush, frame: Frame) {
  const rear = Math.max(2, frame.engine.rear - 2), half = frame.engine.half + 1;
  for (let x = rear; x <= frame.engine.front; x++) {
    for (let d = 0; d <= half; d++) {
      brush.put(x, d, x === rear ? M.GLOW : x === rear + 2 || x === frame.engine.front || d === half ? M.MECH : M.METAL);
    }
  }
  for (let d = 0; d < half; d += 2) brush.jet(rear - 1, d);
}

/** Where each reward's shape went, as its pixels on the upper side. */
export interface Placed {
  from: string;
  pixels: readonly (Berth & { glyph: string })[];
}

/** `covered` says which pixels lie under a deck cell. */
export function drawParts(brush: Brush, frame: Frame, parts: readonly Part[], pitch: number, gear: Gear,
  covered: (x: number, d: number) => boolean): Placed[] {
  const placed: Placed[] = [];
  const prints = parts.map(part => ({ from: part.from, print: footprint(part, pitch), fixed: part.fixed }));
  // Every blister first, then what bolts onto them, so none of it is plated over.
  for (const { print } of prints) housing(brush, frame, print);
  const claimed = new Set<string>();
  const taken = (x: number, d: number) => claimed.has(`${x},${d}`) || covered(x, d);
  const claim = (x: number, d: number) => void claimed.add(`${x},${d}`);
  const seen: Record<string, number> = {};
  // In the order they were taken, so a new reward never moves an old one.
  for (const { from, print, fixed } of prints) {
    const shape = from && rewardShapes[from];
    if (!shape) continue;
    const nth = (seen[from] = (seen[from] ?? 0) + 1);
    // A perk's equipment is part of the ship.
    const rows = fixed || nth <= (gear[from] ?? 0) ? shape.rows : shape.bare ?? shape.rows;
    const width = shape.rows[0]!.length;
    const hull = frame.half[Math.round((print.from + print.to) / 2)] ?? 0;
    const want = {
      x: shape.start(print.from, print.to, width),
      d: Math.max(1, Math.min(reach - shape.rows.length + 1, Math.max(print.outer + 1, hull - 1))),
    };
    // Its place is chosen with the equipment aboard, so selling a module leaves the mounting where it was.
    const at = berth(frame, shape.rows, want, taken);
    bolt(brush, frame, shape, rows, at, claim, taken);
    placed.push({ from, pixels: pixelsOf(rows).map(p => ({ x: at.x + p.x, d: at.d + p.d, glyph: p.glyph })) });
    if (from === "exhaust-feed") wideBell(brush, frame);
  }
  return placed;
}
