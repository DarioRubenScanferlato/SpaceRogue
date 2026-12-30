/**
 * Raised detail for things seen straight from above, such as ships and modules (docs/design/art-style.md): every
 * piece casts a shadow on what is under it, has a darker outline, a lit upper edge and a shaded lower one, and takes its
 * tones from one alloy. Scenery seen at an angle uses `sculpt.ts`. No Phaser here.
 */
import { get, poly, set, type Pixels, type Shape } from "./pixels";
import { colours, type Alloy, type Ink } from "./sculpt";

const channels = (colour: string) => [0, 2, 4].map(at => parseInt(colour.slice(at, at + 2), 16));
const toHex = (values: number[]) => values.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("");
/** Towards black below 1, towards white above it. */
export const tone = (colour: string, by: number) =>
  toHex(channels(colour).map(v => by <= 1 ? v * by : v + (255 - v) * (by - 1)));
export const ink = (alloy: Alloy, name: Ink) => colours(alloy)[name].slice(1);

/** Below this much colour a surface counts as grey. */
const greyBelow = 0.2;
/**
 * The line around a piece of one of an alloy's colours: a darker shade of that colour, and the alloy family's
 * near-black only where the colour is grey (owner, T272).
 */
export function edge(colour: string): string {
  const parts = channels(colour), top = Math.max(...parts);
  return top === 0 || (top - Math.min(...parts)) / top < greyBelow ? ink("ferric", "outline") : tone(colour, 0.55);
}

export interface Relief {
  /** Which of the alloy's colours the face takes. */
  face?: Ink;
  /** How far it stands up: the length of its shadow. 0 casts none, for paint and recesses. */
  height?: number;
  /** A panel seam every so many pixels along the length. */
  seams?: number;
  rivets?: boolean;
}

/** The pixels whose centres a shape covers. */
function covered(c: Pixels, shape: Shape): [number, number][] {
  const [left, top, right, bottom] = shape.bounds;
  const out: [number, number][] = [];
  for (let y = Math.max(0, Math.floor(top)); y < Math.min(c.height, Math.ceil(bottom)); y++) {
    for (let x = Math.max(0, Math.floor(left)); x < Math.min(c.width, Math.ceil(right)); x++) if (shape(x + 0.5, y + 0.5)) out.push([x, y]);
  }
  return out;
}

export function raise(c: Pixels, shape: Shape, alloy: Alloy, { face = "mid", height = 2, seams = 0, rivets = false }: Relief = {}): void {
  const own = covered(c, shape);
  const key = (x: number, y: number) => y * c.width + x;
  const inside = new Set(own.map(([x, y]) => key(x, y)));
  const has = (x: number, y: number) => x >= 0 && x < c.width && inside.has(key(x, y));
  // The shadow falls downwards and aft, onto whatever is already there.
  const shaded = new Set<number>();
  for (const [x, y] of own) for (let d = 1; d <= height; d++) {
    for (const [sx, sy] of [[x, y + d], [x + Math.ceil(d / 2), y + d]] as const) {
      if (!has(sx, sy) && get(c, sx, sy)) shaded.add(key(sx, sy));
    }
  }
  for (const at of shaded) c.data[at] = tone(c.data[at]!, 0.55);
  const base = ink(alloy, face), around = edge(base);
  for (const [x, y] of own) for (const [nx, ny] of [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]] as const) {
    if (!has(nx, ny)) set(c, nx, ny, around);
  }
  // The plating inks have their own lit and shaded neighbours in every alloy, as the hulls use them.
  const plating = face === "mid";
  const lit = plating ? ink(alloy, "light") : tone(base, 1.4);
  const soft = plating ? tone(base, 1.15) : tone(base, 1.15);
  const low = plating ? ink(alloy, "shadow") : tone(base, 0.72);
  const deep = plating ? ink(alloy, "deep") : tone(base, 0.55);
  const [left] = shape.bounds;
  for (const [x, y] of own) {
    let colour = base;
    if (!has(x, y - 1)) colour = lit;
    else if (!has(x, y + 1)) colour = deep;
    else if (!has(x - 1, y)) colour = lit;
    else if (!has(x + 1, y)) colour = low;
    else if (!has(x, y - 2)) colour = soft;
    else if (!has(x, y + 2)) colour = low;
    else if (seams && (x - Math.floor(left)) % seams === 0) colour = low;
    else if (seams && (x - Math.floor(left)) % seams === 1) colour = soft;
    else if ((x * 7 + y * 13) % 31 === 0) colour = tone(base, 0.86);
    if (rivets && (x - Math.floor(left)) % 4 === 2 && has(x, y - 1) && has(x, y - 2) && !has(x, y - 3)) colour = deep;
    set(c, x, y, colour);
  }
}

/** A straight piece between two points, `width` pixels thick. */
export function strut(ax: number, ay: number, bx: number, by: number, width: number): Shape {
  const length = Math.hypot(bx - ax, by - ay) || 1;
  const nx = -(by - ay) / length * width / 2, ny = (bx - ax) / length * width / 2;
  return poly([ax + nx, ay + ny], [bx + nx, by + ny], [bx - nx, by - ny], [ax - nx, ay - ny]);
}

/** A lit window or running lamp, with a dim pixel of spill either side. */
export function lamp(c: Pixels, x: number, y: number, alloy: Alloy, name: Ink = "glow"): void {
  const colour = ink(alloy, name);
  for (const dx of [-1, 1]) {
    const under = get(c, x + dx, y);
    if (under) set(c, x + dx, y, toHex(channels(under).map((v, i) => v * 0.6 + channels(colour)[i]! * 0.4)));
  }
  set(c, x, y, colour);
}
