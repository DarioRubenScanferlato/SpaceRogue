/**
 * The shield round a ship in a fight: a shell that follows the hull, thicker and brighter for every point it
 * holds (T289). No Phaser here.
 */

/** How far each pixel round a ship is from the shell's inner face, in art pixels. */
export interface ShieldField {
  /** The field's size: the ship's art with `pad` pixels added on every side. */
  width: number;
  height: number;
  pad: number;
  distance: Float32Array;
}

/** Gaps in the drawing narrower than this are bridged, so the shell doesn't creep between wings and pods. */
const bridge = 6;

/** Squared distance to the nearest set pixel, one line at a time (Felzenszwalb and Huttenlocher). */
function line(values: Float64Array): Float64Array {
  const n = values.length, out = new Float64Array(n), at = new Int32Array(n), from = new Float64Array(n + 1);
  let k = 0;
  from[0] = -Infinity;
  from[1] = Infinity;
  const cross = (q: number, p: number) => (values[q]! + q * q - values[p]! - p * p) / (2 * q - 2 * p);
  for (let q = 1; q < n; q++) {
    let s = cross(q, at[k]!);
    while (s <= from[k]!) s = cross(q, at[--k]!);
    at[++k] = q;
    from[k] = s;
    from[k + 1] = Infinity;
  }
  k = 0;
  for (let q = 0; q < n; q++) {
    while (from[k + 1]! < q) k++;
    out[q] = (q - at[k]!) ** 2 + values[at[k]!]!;
  }
  return out;
}

function distanceTo(set: Uint8Array, width: number, height: number): Float32Array {
  const far = 1e12, squared = new Float64Array(width * height);
  for (let i = 0; i < squared.length; i++) squared[i] = set[i] ? 0 : far;
  for (let x = 0; x < width; x++) {
    const column = line(Float64Array.from({ length: height }, (_, y) => squared[y * width + x]!));
    for (let y = 0; y < height; y++) squared[y * width + x] = column[y]!;
  }
  for (let y = 0; y < height; y++) squared.set(line(squared.slice(y * width, (y + 1) * width)), y * width);
  return Float32Array.from(squared, Math.sqrt);
}

export function shieldField(solid: (x: number, y: number) => boolean, artWidth: number, artHeight: number, pad = 24): ShieldField {
  const width = artWidth + pad * 2, height = artHeight + pad * 2;
  const hull = new Uint8Array(width * height);
  for (let y = 0; y < artHeight; y++) for (let x = 0; x < artWidth; x++) if (solid(x, y)) hull[(y + pad) * width + x + pad] = 1;
  // Grow, then shrink back: what was nearly enclosed stays filled.
  const near = distanceTo(hull, width, height);
  const outside = distanceTo(Uint8Array.from(near, d => (d > bridge ? 1 : 0)), width, height);
  const filled = Uint8Array.from(outside, (d, i) => (hull[i] || d > bridge ? 1 : 0));
  return { width, height, pad, distance: distanceTo(filled, width, height) };
}

/** The shell's size in screen pixels. It stops thickening at ten points and keeps brightening. */
export function shieldShape(points: number, scale = 1) {
  const held = Math.min(points, 10);
  return {
    gap: 5 * scale,
    thickness: (2 + 1.3 * held) * scale,
    glow: (5 + 1.4 * held) * scale,
    strength: 1 - Math.exp(-points / 5),
  };
}

const colours = {
  /** The inner face, where the light catches it. */
  rim: [214, 244, 248],
  shell: [105, 190, 214],
  glow: [62, 146, 190],
} as const;

const clamp = (value: number) => Math.max(0, Math.min(1, value));

/** The shell for some points, as RGBA over the field. `zoom` is the screen size of one art pixel. */
export function shieldPicture(field: ShieldField, points: number, zoom: number, scale = 1): Uint8ClampedArray {
  const out = new Uint8ClampedArray(field.width * field.height * 4);
  if (points <= 0) return out;
  const shape = shieldShape(points, scale);
  const gap = Math.max(1.5, shape.gap / zoom), thickness = shape.thickness / zoom, glow = shape.glow / zoom;
  field.distance.forEach((distance, at) => {
    const x = distance - gap;
    if (x <= -0.5 || x >= thickness + glow) return;
    const core = clamp(x + 0.5) * clamp(thickness - x + 0.5);
    const beyond = x <= thickness - 0.5 ? 0 : (1 - clamp((x - thickness) / glow)) ** 1.6;
    const body = core * (0.34 + 0.5 * shape.strength);
    const haze = beyond * (1 - core) * (0.12 + 0.34 * shape.strength);
    const alpha = body + haze;
    if (alpha <= 0) return;
    const face = x < 0.8 ? colours.rim : colours.shell;
    for (let c = 0; c < 3; c++) out[at * 4 + c] = (face[c]! * body + colours.glow[c]! * haze) / alpha;
    out[at * 4 + 3] = alpha * 255;
  });
  return out;
}

/** Which art column of the field the shell's middle crosses on a row, from the left or the right. */
export function shieldEdge(field: ShieldField, points: number, zoom: number, scale: number, row: number, side: "left" | "right"): number {
  const shape = shieldShape(Math.max(1, points), scale);
  const reach = Math.max(1.5, shape.gap / zoom) + shape.thickness / zoom / 2;
  const on = (x: number, y: number) => y >= 0 && y < field.height && field.distance[y * field.width + x]! <= reach;
  // A shot passing above or below the ship lands on the nearest row the shell has.
  for (let away = 0; away < field.height; away++) for (const y of [Math.round(row) - away, Math.round(row) + away]) {
    for (let i = 0; i < field.width; i++) {
      const x = side === "left" ? i : field.width - 1 - i;
      if (on(x, y)) return side === "left" ? x : x + 1;
    }
  }
  return side === "left" ? 0 : field.width;
}
