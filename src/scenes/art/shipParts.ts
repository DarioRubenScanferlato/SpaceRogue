/** T258. The components a player's hull grows, drawn around the deck cells they brought. They are
 * drawn in pairs about the axis, so the ship stays a ship whichever side holds the cells. */
import { MID } from "../../game/hull";
import type { Frame } from "../../game/frame";
import type { Fitting, Part } from "../../game/ship";
import { M } from "./shipPalettes";

/** How many of each component have their equipment aboard. */
export type Gear = Partial<Record<Fitting, number>>;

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

/** Gun mounts: a turret out past the hull's edge and, with the battery aboard, its barrels. */
function mount(brush: Brush, frame: Frame, part: ReturnType<typeof footprint>, level: number, guns: number) {
  const { to, rows } = part;
  const [, outer] = rows(to);
  const top = Math.min(reach - 1, Math.max(outer + 2, (frame.half[to + 2] ?? 0) + 2));
  const centre = to + 2;
  // A round turret on a short neck, proud of the plate it stands on.
  for (let x = to - 2; x <= to + 6; x++) {
    const off = Math.abs(x - centre);
    const lip = top - Math.max(0, off - 2);
    for (let d = Math.min(outer + 1, top - 5); d <= lip; d++) {
      const dome = off <= 2 && d >= top - 4;
      brush.put(x, d, d === lip || off === 4 ? M.MECH : dome ? M.METAL : M.HULL);
    }
  }
  brush.put(centre, top - 2, M.SIGNATURE);
  if (!guns) {
    // The empty socket stays where the gun sat.
    brush.put(centre, top - 2, M.MECH);
    return;
  }
  const barrel = (d: number, length: number) => {
    const end = Math.min(73, to + 4 + length);
    for (let x = centre + 1; x < end; x++) {
      brush.put(x, d, x === end - 3 ? M.MECH : M.METAL);
      // A shadow along its inner side, so it reads against plating as well as against space.
      brush.put(x, d - 1, M.MECH);
    }
    // A muzzle brake, a pixel fatter than the barrel.
    for (let side = -1; side <= 1; side++) brush.put(end, d + side, side ? M.MECH : M.GLOW);
  };
  barrel(top - 2, 4 + level * 3);
  // The second battery gives each turret a twin barrel.
  if (guns > 1) barrel(top - 5, 4 + level * 3);
}

/** Armoured wings: a plate swept aft from the hull's edge, shaped by the seed. */
function wing(brush: Brush, frame: Frame, part: ReturnType<typeof footprint>, level: number, armoured: boolean) {
  const { from, to, rows } = part;
  const style = frame.genes.wing % 4;
  const aft = Math.max(2, from - 5 - level * 3);
  const span = 2 + level * 2;
  for (let x = aft; x <= to + 2; x++) {
    const [, outer] = rows(x);
    /** 0 at the leading edge, 1 at the aft tip. */
    const u = (to + 2 - x) / Math.max(1, to + 2 - aft);
    const shape = [u, Math.min(1, u * 1.6), u > 0.12 ? 1 : u * 6, 0.35 + 0.65 * Math.min(1, u * 2)][style]!;
    const half = frame.half[x] ?? 0;
    const edge = Math.max(outer + 2, half);
    const tip = Math.min(reach, edge + Math.round(span * shape) + (u > 0.3 ? 1 : 0));
    const root = x < from - 3 ? Math.max(0, Math.min(half - 1, outer - 3)) : outer + 2;
    for (let d = root; d <= tip; d++) brush.put(x, d, M.WING);
    brush.put(x, tip - 1, M.TRIM);
    if (x === aft) for (let d = root; d <= tip - 1; d++) brush.put(x, d, M.MECH);
    // Bolted armour, while the bunker is there to need it.
    if (armoured && (x - aft) % 5 > 1) {
      for (let d = Math.max(root, tip - 4); d <= tip - 2; d++) brush.put(x, d, (x - aft) % 5 === 3 && d === tip - 3 ? M.MECH : M.METAL);
    }
  }
}

/** A drive assembly: engine pods at the hull's edge, trailing past the stern, and a wider bell. */
function drive(brush: Brush, frame: Frame, part: ReturnType<typeof footprint>, level: number, powered: boolean) {
  const { from, rows } = part;
  const [, outer] = rows(from);
  const bell = (rear: number, front: number, d0: number, d1: number) => {
    for (let x = rear; x <= front; x++) {
      for (let d = d0; d <= d1; d++) {
        const lip = x === rear + 2 || x === front || d === d0 || d === d1;
        brush.put(x, d, x === rear ? (powered ? M.GLOW : M.MECH) : lip ? M.MECH : M.METAL);
      }
    }
    // Flared nozzle lips, so the pod reads as an engine.
    brush.put(rear, d0 - 1, M.MECH);
    brush.put(rear, Math.min(reach, d1 + 1), M.MECH);
    if (powered) for (let d = d0 + 1; d < d1; d += 2) brush.jet(rear - 1, d);
  };
  const rear = Math.max(3, Math.min(from - 8, frame.tailX + 1) - level * 2);
  const front = Math.max(from - 2, rear + 9);
  const out = Math.min(reach - 1, Math.max(outer + 2, (frame.half[rear + 4] ?? 0) + 3));
  // A pylon carries a pod that sits out beyond its cells.
  for (let x = from - 3; x <= from; x++) for (let d = outer; d <= out - 2; d++) brush.put(x, d, M.HULL);
  bell(rear, front, out - 3 - level, out);
  if (level > 1) bell(rear + 3, front - 1, Math.max(1, out - 10), Math.max(4, out - 7));
  bell(Math.max(2, frame.engine.rear - 1 - level), frame.engine.front, 0, frame.engine.half + level);
  if (!powered) return;
  for (let x = from; x <= part.to; x += 3) brush.put(x, Math.min(reach, rows(x)[1] + 1), M.GLOW);
}

export function drawParts(brush: Brush, frame: Frame, parts: readonly Part[], pitch: number, gear: Gear): void {
  const prints = parts.map(part => ({ kind: part.kind, fixed: part.fixed, print: footprint(part, pitch) }));
  // Every blister first, then what bolts onto them, so none of it is plated over.
  for (const { print } of prints) housing(brush, frame, print);
  // Last first: a twin with nothing to show must not paint over the one that has.
  for (let i = prints.length - 1; i >= 0; i--) {
    const { kind, fixed, print } = prints[i]!;
    const nth = prints.slice(0, i + 1).filter(other => other.kind === kind && !other.fixed).length;
    // A second of a kind develops both, since each is drawn on both sides.
    const level = parts.filter(part => part.kind === kind).length;
    const aboard = gear[kind] ?? 0;
    // A perk's equipment is part of the ship.
    const equipped = fixed ? level : nth <= aboard ? Math.min(level, aboard) : 0;
    if (kind === "mount") mount(brush, frame, print, level, equipped);
    else if (kind === "wing") wing(brush, frame, print, level, equipped > 0);
    else if (kind === "drive") drive(brush, frame, print, level, equipped > 0);
  }
}
