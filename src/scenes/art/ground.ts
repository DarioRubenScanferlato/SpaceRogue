/**
 * Things standing at an angle on the ground, for scenery seen as the station is (T282). There is no vanishing
 * point: lines that are parallel on the ground stay parallel in the picture, distances away from the viewer
 * shrink by `foreshorten`, and uprights stay upright at full height. Work from directions on the ground with
 * `along`, never from a slope picked by eye, and every edge in a scene agrees. No Phaser here.
 */
import { set, type Pixels } from "./pixels";
import { ink, tone } from "./relief";
import type { Alloy, Ink } from "./sculpt";
import { stamp } from "./structures";

/** A point of the ground, by where it falls in the picture. */
export type Point = readonly [x: number, y: number];

/** The share of a distance away from the viewer that shows: the lids of round tanks are drawn to the same. */
export const foreshorten = 0.75;
/** The angle a yard's slanted pieces are set to. Its lines step two across and one down, which draws cleanly. */
export const slant = Math.atan(0.5 / foreshorten) * 180 / Math.PI;

/** A distance over the ground, as it falls in the picture. 0 degrees is to the right and 90 towards the viewer. */
export const along = (degrees: number, distance: number): Point =>
  [Math.cos(degrees * Math.PI / 180) * distance, Math.sin(degrees * Math.PI / 180) * distance * foreshorten];
export const plus = (a: Point, b: Point): Point => [a[0] + b[0], a[1] + b[1]];
export const lift = ([x, y]: Point, h: number): Point => [x, y - h];
const between = (a: Point, b: Point, t: number): Point => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

/** A rectangle on the ground, turned. `at` is its far left corner before the turn. */
export function oblong(at: Point, degrees: number, w: number, d: number): Point[] {
  const across = along(degrees, w), near = along(degrees + 90, d);
  return [at, plus(at, across), plus(plus(at, across), near), plus(at, near)];
}

/** The rows a polygon covers in one column of pixels, as pairs of first and last-plus-one. */
function rows(corners: readonly Point[], column: number): number[] {
  const x = column + 0.5, hits: number[] = [];
  corners.forEach((a, i) => {
    const b = corners[(i + 1) % corners.length]!;
    if (a[0] > x !== b[0] > x) hits.push(Math.round(a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0])));
  });
  return hits.sort((a, b) => a - b);
}

/** Flat colour inside a polygon. The colour may depend on the pixel. */
export function patch(c: Pixels, corners: readonly Point[], colour: string | ((x: number, y: number) => string | null)): void {
  const xs = corners.map(([x]) => x);
  for (let x = Math.floor(Math.min(...xs)); x <= Math.max(...xs); x++) {
    const hits = rows(corners, x);
    for (let n = 0; n + 1 < hits.length; n += 2) for (let y = hits[n]!; y < hits[n + 1]!; y++) {
      const paint = typeof colour === "string" ? colour : colour(x, y);
      if (paint) set(c, x, y, paint);
    }
  }
}

/** A line one pixel thick. */
export function line(c: Pixels, a: Point, b: Point, colour: string): void {
  const steps = Math.max(1, Math.round(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
  for (let i = 0; i <= steps; i++) {
    const [x, y] = between(a, b, i / steps);
    set(c, Math.floor(x), Math.floor(y), colour);
  }
}

/** The two sides of a strip that follows `points` over the ground, mitred at the bends and as wide all along. */
export function strip(points: readonly Point[], width: number): Point[] {
  const flat = points.map(([x, y]): Point => [x, y / foreshorten]);
  const normal = (a: Point, b: Point): Point => {
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [-(b[1] - a[1]) / length, (b[0] - a[0]) / length];
  };
  const sides = flat.map((at, i) => {
    const before = i > 0 ? normal(flat[i - 1]!, at) : normal(at, flat[i + 1]!);
    const after = i + 1 < flat.length ? normal(at, flat[i + 1]!) : before;
    const reach = width / 2 / (1 + before[0] * after[0] + before[1] * after[1]);
    return [(before[0] + after[0]) * reach, (before[1] + after[1]) * reach * foreshorten] as const;
  });
  const left = points.map((at, i) => plus(at, [-sides[i]![0], -sides[i]![1]]));
  const right = points.map((at, i) => plus(at, sides[i]!));
  return [...left, ...right.reverse()];
}

/** Which way a wall faces: towards the viewer, or turned to the light on the left or away from it. */
export type Facing = "front" | "left" | "right";
export interface Slab {
  /** Corners on the ground, clockwise in the picture. */
  corners: readonly Point[];
  /** How far it rises, and how far off the ground it hangs. */
  h: number;
  up?: number;
  alloy: Alloy;
  top?: Ink;
  /** Detail on a wall. `across` counts pixels from its left end and `down` from its top. */
  wall?: (across: number, down: number, facing: Facing, width: number) => string | null;
  shadow?: number;
  /** More detail, on the same layer, so that the outline goes round all of it. */
  more?: (layer: Pixels) => void;
}

/** One metal under three lights. An alloy's own `metal` can be another hue. */
const wallColour = (alloy: Alloy, facing: Facing) =>
  facing === "left" ? tone(ink(alloy, "mid"), 1.2) : ink(alloy, facing === "front" ? "mid" : "shadow");

/** Anything with a flat top and upright walls. */
export function slab(onto: Pixels, { corners, h, up = 0, alloy, top = "metal", wall, shadow = 3, more }: Slab): void {
  stamp(onto, c => {
    const lid = corners.map(corner => lift(corner, up + h));
    patch(c, lid, ink(alloy, top));
    const sides = corners.map((a, i) => ({ a, b: corners[(i + 1) % corners.length]! }));
    const near = ({ a, b }: { a: Point; b: Point }) => b[0] < a[0] - 0.01;
    // The rim first: a far edge must not run over the top of a near wall.
    for (const side of sides) line(c, lift(side.a, up + h), lift(side.b, up + h), ink(alloy, near(side) || side.b[1] <= side.a[1] ? "light" : "mid"));
    sides.filter(near).forEach(({ a, b }) => {
      // Clockwise, so a near edge runs from right to left.
      const slope = a[1] - b[1];
      const facing: Facing = Math.abs(slope) < 0.5 ? "front" : slope > 0 ? "left" : "right";
      const first = Math.round(b[0]), last = Math.round(a[0]);
      for (let x = first; x < last; x++) {
        const foot = Math.round(b[1] + (a[1] - b[1]) * (x + 0.5 - b[0]) / (a[0] - b[0])) - up;
        for (let down = 0; down < h; down++) {
          const plain = down === 0 ? ink(alloy, "light") : down === h - 1 ? ink(alloy, "deep") : wallColour(alloy, facing);
          set(c, x, foot - h + down, wall?.(x - first, down, facing, last - first) ?? plain);
        }
      }
    });
    more?.(c);
  }, shadow);
}

/** A pipe or beam along `points`, `up` off the ground. */
export function beam(onto: Pixels, points: readonly Point[], { width, ...rest }: Omit<Slab, "corners"> & { width: number }): void {
  slab(onto, { shadow: 2, ...rest, corners: strip(points, width) });
}

/** A ramp from the lip of a dock, `h` up, to the ground. It leaves the lip square on, wherever that faces. */
export function ramp(onto: Pixels, at: Point, degrees: number, { w, d, h, alloy, mark }: { w: number; d: number; h: number; alloy: Alloy; mark: string }): void {
  const [p, q, farQ, farP] = oblong(at, degrees, w, d) as [Point, Point, Point, Point];
  stamp(onto, c => {
    // The near side is a wedge down to the deck.
    if (farP[0] > p[0] + 0.5) patch(c, [lift(p, h), farP, p], ink(alloy, "deep"));
    if (farQ[0] < q[0] - 0.5) patch(c, [lift(q, h), farQ, q], ink(alloy, "deep"));
    patch(c, [lift(p, h), lift(q, h), farQ, farP], ink(alloy, "mid"));
    const treads = Math.round(d / 4);
    for (let n = 1; n < treads; n++) {
      const t = n / treads;
      const from = between(lift(p, h), farP, t), to = between(lift(q, h), farQ, t);
      line(c, between(from, to, 0.08), between(from, to, 0.92), ink(alloy, "shadow"));
    }
    const kerb = 2.5 / w;
    for (const [from, to] of [[0, kerb], [1 - kerb, 1]] as const) {
      patch(c, [between(lift(p, h), lift(q, h), from), between(lift(p, h), lift(q, h), to), between(farP, farQ, to), between(farP, farQ, from)], mark);
    }
  }, 2);
}
