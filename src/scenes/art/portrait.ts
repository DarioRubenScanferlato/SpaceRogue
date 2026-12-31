/**
 * Drawing for the one-colour portraits of talking characters (T298). A portrait is a grid of brightness
 * steps, 0 (black) to 4 (the full colour), and takes its colour only when it is shown. No Phaser here.
 */
import { HullRng, hashString } from "../../game/hull";
import { canvas, type Pixels } from "./pixels";

export const SIZE = 96;
/** The middle of the picture. Pixel columns 47 and 48 mirror each other. */
export const CX = 48;

/** An independent stream for each part of a character, so that adding a choice to one moves no other. */
export const stream = (seed: number, part: string) => new HullRng(hashString(`character/${seed}/${part}`));

export interface Portrait {
  width: number;
  height: number;
  /** One brightness step per pixel, row by row. */
  levels: Uint8Array;
}

/** The two colours of the T224 terminal. Change one here, or pass any other "rrggbb". */
export const tints = { amber: "ffb347", green: "4dff7c" } as const;
/** How bright each step is, as a share of the colour. */
const steps = [0, 0.25, 0.47, 0.72, 1];

/** The five colours a tint gives, black first. */
export const shadesOf = (tint: string): string[] => steps.map((share) =>
  [0, 2, 4].map((at) => Math.round(parseInt(tint.slice(at, at + 2), 16) * share).toString(16).padStart(2, "0")).join(""));

export function toPixels(portrait: Portrait, tint: string = tints.amber): Pixels {
  const shades = shadesOf(tint);
  const out = canvas(portrait.width, portrait.height);
  portrait.levels.forEach((level, at) => { out.data[at] = shades[level]!; });
  return out;
}

/**
 * A layer being drawn. Tones run from 0 to 4 and may fall between two steps, which dithers: keep them on
 * quarters, so the pattern stays regular. -1 is see-through.
 */
export type Layer = Float32Array;
export const layer = (): Layer => new Float32Array(SIZE * SIZE).fill(-1);
export type Tone = number | ((x: number, y: number, under: number) => number);
/** A test of a pixel's centre. `bounds` (left, top, right, bottom), where known, saves looking anywhere else. */
export type Area = ((x: number, y: number) => boolean) & { bounds?: Bounds };
type Bounds = [number, number, number, number];
const within = (bounds: Bounds, test: (x: number, y: number) => boolean): Area => Object.assign(test, { bounds });
const everywhere: Bounds = [0, 0, SIZE, SIZE];
/** Calls `visit` for every pixel inside an area. */
function inside(area: Area, visit: (x: number, y: number) => void): void {
  const [left, top, right, bottom] = area.bounds ?? everywhere;
  for (let y = Math.max(0, Math.floor(top)); y < Math.min(SIZE, Math.ceil(bottom) + 1); y++) {
    for (let x = Math.max(0, Math.floor(left)); x < Math.min(SIZE, Math.ceil(right) + 1); x++) if (area(x + 0.5, y + 0.5)) visit(x, y);
  }
}

export const at = (l: Layer, x: number, y: number): number =>
  x >= 0 && y >= 0 && x < SIZE && y < SIZE ? l[y * SIZE + x]! : -1;
export function dot(l: Layer, x: number, y: number, tone: Tone): void {
  x = Math.floor(x);
  y = Math.floor(y);
  if (x < 0 || y < 0 || x >= SIZE || y >= SIZE) return;
  l[y * SIZE + x] = typeof tone === "number" ? tone : tone(x + 0.5, y + 0.5, l[y * SIZE + x]!);
}
export function fill(l: Layer, area: Area, tone: Tone): void {
  inside(area, (x, y) => dot(l, x, y, tone));
}
/** Changes only what is already drawn, such as a shadow or a marking. */
export function shade(l: Layer, area: Area, change: number | ((tone: number) => number)): void {
  inside(area, (x, y) => {
    const tone = l[y * SIZE + x]!;
    if (tone >= 0) l[y * SIZE + x] = clampTone(typeof change === "number" ? tone + change : change(tone));
  });
}
export const clampTone = (tone: number) => Math.max(0, Math.min(4, tone));

export const ellipse = (cx: number, cy: number, rx: number, ry: number): Area =>
  within([cx - rx, cy - ry, cx + rx, cy + ry], (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1);
/** An ellipse with flatter or pointier sides: 2 is an ellipse, more is boxier. */
export const squircle = (cx: number, cy: number, rx: number, ry: number, power: number): Area =>
  within([cx - rx, cy - ry, cx + rx, cy + ry], (x, y) => Math.abs((x - cx) / rx) ** power + Math.abs((y - cy) / ry) ** power <= 1);
export const rect = (left: number, top: number, right: number, bottom: number): Area =>
  within([left, top, right, bottom], (x, y) => x >= left && x < right && y >= top && y < bottom);
export type Point = [number, number];
export const polygon = (...points: Point[]): Area => {
  const xs = points.map(([x]) => x), ys = points.map(([, y]) => y);
  return within([Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)], (x, y) => {
    let odd = false;
    for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
      const [x1, y1] = points[i]!;
      const [x2, y2] = points[j]!;
      if (y1 > y !== y2 > y && x < ((x2 - x1) * (y - y1)) / (y2 - y1) + x1) odd = !odd;
    }
    return odd;
  });
};
export const both = (a: Area, b: Area): Area => {
  const [p, q] = [a.bounds ?? everywhere, b.bounds ?? everywhere];
  return within([Math.max(p[0], q[0]), Math.max(p[1], q[1]), Math.min(p[2], q[2]), Math.min(p[3], q[3])], (x, y) => a(x, y) && b(x, y));
};
export const either = (...areas: Area[]): Area => (x, y) => areas.some((area) => area(x, y));
export const except = (a: Area, b: Area): Area => within(a.bounds ?? everywhere, (x, y) => a(x, y) && !b(x, y));

/** A thick line through points, its width running from `from` to `to`. */
export function stroke(l: Layer, points: Point[], from: number, tone: Tone, to = from): void {
  const lengths = points.slice(1).map((p, i) => Math.hypot(p[0] - points[i]![0], p[1] - points[i]![1]));
  const total = lengths.reduce((sum, n) => sum + n, 0) || 1;
  let done = 0;
  lengths.forEach((length, i) => {
    const [x1, y1] = points[i]!;
    const [x2, y2] = points[i + 1]!;
    const count = Math.max(1, Math.ceil(length * 2));
    for (let n = 0; n <= count; n++) {
      const t = n / count;
      const width = from + (to - from) * ((done + length * t) / total);
      const x = x1 + (x2 - x1) * t;
      const y = y1 + (y2 - y1) * t;
      if (width <= 1) { dot(l, x, y, tone); continue; }
      const r = width / 2;
      for (let py = Math.floor(y - r); py <= y + r; py++) {
        for (let px = Math.floor(x - r); px <= x + r; px++) {
          if ((px + 0.5 - x) ** 2 + (py + 0.5 - y) ** 2 <= r * r) dot(l, px, py, tone);
        }
      }
    }
    done += length;
  });
}
/** A smooth curve through points, as a longer list of points. */
export function curve(points: Point[], per = 8): Point[] {
  const out: Point[] = [];
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] ?? points[i]!, p1 = points[i]!, p2 = points[i + 1]!, p3 = points[i + 2] ?? p2;
    for (let n = 0; n < per; n++) {
      const t = n / per;
      out.push([0, 1].map((k) => 0.5 * (2 * p1[k]! + (p2[k]! - p0[k]!) * t +
        (2 * p0[k]! - 5 * p1[k]! + 4 * p2[k]! - p3[k]!) * t * t + (3 * p1[k]! - p0[k]! - 3 * p2[k]! + p3[k]!) * t * t * t)) as Point);
    }
  }
  out.push(points[points.length - 1]!);
  return out;
}

/** Straight lines through (position, value) pairs, smoothed, and held flat beyond both ends. */
export function profile(points: Point[]): (at: number) => number {
  const smooth = curve(points, 12);
  const read = (position: number) => {
    for (let i = 1; i < smooth.length; i++) {
      const [x2, y2] = smooth[i]!;
      if (position <= x2) {
        const [x1, y1] = smooth[i - 1]!;
        return x2 === x1 ? y2 : y1 + ((y2 - y1) * (position - x1)) / (x2 - x1);
      }
    }
    return smooth[smooth.length - 1]![1];
  };
  // Read once into a fine table, since an outline is asked about for nearly every pixel.
  const [from, to] = [points[0]![0], points[points.length - 1]![0]];
  const fine = to - from < 4 ? 200 : 8;
  const table = Array.from({ length: Math.ceil((to - from) * fine) + 1 }, (_, i) => read(from + i / fine));
  return (position) => table[Math.max(0, Math.min(table.length - 1, Math.round((position - from) * fine)))]!;
}

/** Lays one layer over another, moved by whole pixels. `edge` darkens what it covers right around it. */
export function over(to: Layer, from: Layer, dx = 0, dy = 0, edge?: number): void {
  if (edge !== undefined) {
    for (let y = 0; y < SIZE; y++) {
      for (let x = 0; x < SIZE; x++) {
        const fx = x - dx, fy = y - dy;
        if (at(from, fx, fy) >= 0 || at(to, x, y) < 0) continue;
        if (at(from, fx - 1, fy) >= 0 || at(from, fx + 1, fy) >= 0 || at(from, fx, fy - 1) >= 0 || at(from, fx, fy + 1) >= 0) {
          to[y * SIZE + x] = Math.min(to[y * SIZE + x]!, edge);
        }
      }
    }
  }
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      const tone = at(from, x - dx, y - dy);
      if (tone >= 0) to[y * SIZE + x] = tone;
    }
  }
}

/** Lifts dark pixels on the outline, so dark hair and clothes don't vanish into the black behind them. */
function rim(l: Layer): void {
  const empty = (x: number, y: number) => x >= 0 && x < SIZE && y >= 0 && y < SIZE && l[y * SIZE + x]! < 0;
  const lift: [number, number][] = [];
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      const tone = l[y * SIZE + x]!;
      if (tone < 0) continue;
      const lit = empty(x - 1, y) || empty(x, y - 1);
      const unlit = empty(x + 1, y) || empty(x, y + 1);
      if ((lit && tone < 2) || (unlit && tone < 1)) lift.push([y * SIZE + x, lit ? 2 : 1]);
    }
  }
  for (const [index, tone] of lift) l[index] = tone;
}

const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
/** Turns tones into whole steps with an ordered dither. See-through becomes black. */
export function finish(l: Layer): Portrait {
  rim(l);
  const levels = new Uint8Array(SIZE * SIZE);
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      const tone = l[y * SIZE + x]!;
      if (tone < 0) continue;
      levels[y * SIZE + x] = Math.max(0, Math.min(4, Math.floor(tone + (bayer[(y % 4) * 4 + (x % 4)]! + 0.5) / 16)));
    }
  }
  return { width: SIZE, height: SIZE, levels };
}

/** What a character's face is doing in one frame. */
export const expressions = ["calm", "pleased", "wary", "alarmed"] as const;
export type Expression = (typeof expressions)[number];
/** 0 is the resting mouth, 1 a little open, 2 wide open and 3 rounded. */
export const mouths = [0, 1, 2, 3] as const;
export type Mouth = (typeof mouths)[number];
export const lidStates = ["open", "half", "shut"] as const;
export type Lids = (typeof lidStates)[number];
export interface Pose {
  expression: Expression;
  mouth: Mouth;
  lids: Lids;
  /** The slow bob: 1 is the head lowered by a pixel. */
  bob: 0 | 1;
}
