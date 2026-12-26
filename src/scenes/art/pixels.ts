/**
 * Drawing with shape commands on a small grid of pixels, with one palette (D24). No Phaser here, so the art
 * can be tested and rendered to files.
 */

export interface Pixels {
  width: number;
  height: number;
  /** "rrggbb", or null where nothing is drawn. */
  data: (string | null)[];
}

/** A test of one pixel's centre. */
export type Shape = ((x: number, y: number) => boolean) & {
  /** Left, top, right and bottom of everything it can cover, so that nothing else need be looked at. */
  bounds?: Bounds;
};
type Bounds = [number, number, number, number];
const within = (bounds: Bounds | undefined, test: (x: number, y: number) => boolean): Shape =>
  Object.assign(test, bounds && { bounds });
/** The pixels a shape may touch, with one to spare for its outline. */
function pixelsOf(c: Pixels, { bounds }: Shape): Bounds {
  if (!bounds) return [0, 0, c.width, c.height];
  const [left, top, right, bottom] = bounds;
  return [
    Math.max(0, Math.floor(left) - 1),
    Math.max(0, Math.floor(top) - 1),
    Math.min(c.width, Math.ceil(right) + 1),
    Math.min(c.height, Math.ceil(bottom) + 1),
  ];
}

export const outline = "181425";

/** Adapted from Endesga 32. A ramp is [shadow, face, light]. */
export const ramps = {
  hull: ["162337", "273c50", "516d82"],
  steel: ["536e80", "90aeba", "d3e2e5"],
  red: ["a22633", "e43b44", "f6757a"],
  orange: ["be4a2f", "f77622", "feae34"],
  yellow: ["f77622", "feae34", "fee761"],
  cyan: ["124e89", "0099db", "2ce8f5"],
  ice: ["0099db", "2ce8f5", "ffffff"],
  green: ["265c42", "3e8948", "63c74d"],
  purple: ["392d58", "785da4", "c29be4"],
  brown: ["493333", "a35b36", "edaa62"],
} as const;
export type Ramp = keyof typeof ramps;

export const canvas = (width: number, height: number, fill: string | null = null): Pixels => ({
  width,
  height,
  data: Array<string | null>(width * height).fill(fill),
});
export const get = (c: Pixels, x: number, y: number): string | null =>
  x >= 0 && y >= 0 && x < c.width && y < c.height ? c.data[y * c.width + x]! : null;
export const set = (c: Pixels, x: number, y: number, colour: string): void => {
  if (x >= 0 && y >= 0 && x < c.width && y < c.height) c.data[y * c.width + x] = colour;
};
export function paste(to: Pixels, from: Pixels, left: number, top: number): void {
  for (let y = 0; y < from.height; y++) {
    for (let x = 0; x < from.width; x++) {
      const colour = get(from, x, y);
      if (colour) set(to, left + x, top + y, colour);
    }
  }
}
/** A quarter turn clockwise, `turns` times. */
export function turn(c: Pixels, turns: number): Pixels {
  let out = c;
  for (let i = 0; i < turns % 4; i++) {
    const next = canvas(out.height, out.width);
    for (let y = 0; y < next.height; y++) {
      for (let x = 0; x < next.width; x++) next.data[y * next.width + x] = get(out, y, out.height - 1 - x);
    }
    out = next;
  }
  return out;
}

export const box = (x: number, y: number, w: number, h: number, r = 0): Shape =>
  within([x, y, x + w, y + h], (px, py) => {
    const dx = Math.max(x + r - px, 0, px - (x + w - r));
    const dy = Math.max(y + r - py, 0, py - (y + h - r));
    return px > x && px < x + w && py > y && py < y + h && dx * dx + dy * dy <= r * r;
  });
export const disc = (cx: number, cy: number, r: number): Shape =>
  within([cx - r, cy - r, cx + r, cy + r], (px, py) => (px - cx) ** 2 + (py - cy) ** 2 <= r * r);
export const poly = (...points: [number, number][]): Shape => {
  const xs = points.map(([x]) => x);
  const ys = points.map(([, y]) => y);
  return within([Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)], (px, py) => {
    let inside = false;
    points.forEach(([x1, y1], i) => {
      const [x2, y2] = points[(i + points.length - 1) % points.length]!;
      if (y1 > py !== y2 > py && px < ((x2 - x1) * (py - y1)) / (y2 - y1) + x1) inside = !inside;
    });
    return inside;
  });
};
export const any = (...shapes: Shape[]): Shape => {
  const all = shapes.map(({ bounds }) => bounds);
  const bounds = all.every((one) => one !== undefined)
    ? ([0, 1, 2, 3].map((side) => (side < 2 ? Math.min : Math.max)(...all.map((one) => one![side]!))) as Bounds)
    : undefined;
  return within(bounds, (x, y) => shapes.some((shape) => shape(x, y)));
};
export const without = (shape: Shape, hole: Shape): Shape => within(shape.bounds, (x, y) => shape(x, y) && !hole(x, y));
/** Part of a circle's edge. `facing` keeps the side of it to draw. */
export const arc = (cx: number, cy: number, r: number, facing: Shape, width = 2.8): Shape =>
  within(
    [cx - r - width, cy - r - width, cx + r + width, cy + r + width],
    (x, y) => Math.abs(Math.hypot(x - cx, y - cy) - r) < width / 2 && facing(x, y),
  );

/** A raised piece: outlined, lit from the upper left, shaded lower right. */
export function part(c: Pixels, ramp: Ramp, shape: Shape, { line = true, depth = 2 } = {}): void {
  const [shadow, face, light] = ramps[ramp];
  const inside = (x: number, y: number) => shape(x + 0.5, y + 0.5);
  const [left, top, right, bottom] = pixelsOf(c, shape);
  for (let y = top; y < bottom; y++) {
    for (let x = left; x < right; x++) {
      if (inside(x, y)) {
        let colour: string = face;
        for (let d = 1; d <= depth; d++) {
          if (!inside(x - d, y) || !inside(x, y - d)) {
            colour = light;
            break;
          }
          if (!inside(x + d, y) || !inside(x, y + d)) {
            colour = shadow;
            break;
          }
        }
        set(c, x, y, colour);
      } else if (line && (inside(x - 1, y) || inside(x + 1, y) || inside(x, y - 1) || inside(x, y + 1))) {
        set(c, x, y, outline);
      }
    }
  }
}
/** Flat colour, for lights and markings. */
export function paint(c: Pixels, colour: string, shape: Shape): void {
  const [left, top, right, bottom] = pixelsOf(c, shape);
  for (let y = top; y < bottom; y++) {
    for (let x = left; x < right; x++) if (shape(x + 0.5, y + 0.5)) set(c, x, y, colour);
  }
}
/** A glow: bright in the middle, then two steps outwards. */
export function glow(c: Pixels, x: number, y: number, r: number, ramp: Ramp): void {
  const [, face, light] = ramps[ramp];
  paint(c, face, disc(x, y, r));
  paint(c, light, disc(x, y, r * 0.65));
  paint(c, "ffffff", disc(x, y, r * 0.3));
}

/** The owner asked for a bit less saturation (D24). Applied once, as the art is shown or saved. */
export function mute(colour: string, keep = 0.62): [number, number, number] {
  const [r, g, b] = [0, 2, 4].map((at) => parseInt(colour.slice(at, at + 2), 16)) as [number, number, number];
  const grey = 0.3 * r + 0.59 * g + 0.11 * b;
  const towards = (channel: number) => Math.round(grey + (channel - grey) * keep);
  return [towards(r), towards(g), towards(b)];
}
