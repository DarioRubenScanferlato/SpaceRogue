/** Space, planets and rocks: the pieces pictures are made of. */
import { canvas, disc, outline, paint, set, type Pixels } from "./pixels";

/** A repeatable source of numbers from 0 to 1. The art must look the same each time. */
export function noise(seed: number): () => number {
  let state = seed || 1;
  return () => (state = (state * 48271) % 2147483647) / 2147483647;
}

export function space(width: number, height: number, seed: number, sky = [outline, outline, "262b44", "3e2731", "68386c"]): Pixels {
  const c = canvas(width, height, outline);
  const random = noise(seed);
  // Smooth noise from a coarse grid of random values, dithered into bands of colour.
  const lattice = Array.from({ length: 64 * 64 }, random);
  const at = (i: number, j: number) => lattice[((j & 63) << 6) | (i & 63)]!;
  const value = (x: number, y: number) => {
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    const dx = x - ix;
    const dy = y - iy;
    const fx = dx * dx * (3 - 2 * dx);
    const fy = dy * dy * (3 - 2 * dy);
    const upper = at(ix, iy) + (at(ix + 1, iy) - at(ix, iy)) * fx;
    const lower = at(ix, iy + 1) + (at(ix + 1, iy + 1) - at(ix, iy + 1)) * fx;
    return upper + (lower - upper) * fy;
  };
  const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const cloud = value(x / 90, y / 70) * 0.6 + value(x / 32, y / 28) * 0.28 + value(x / 11, y / 11) * 0.12;
      const level = Math.max(0, (cloud - 0.38) * 9) + (bayer[((y & 3) << 2) | (x & 3)]! / 16 - 0.5);
      set(c, x, y, sky[Math.max(0, Math.min(sky.length - 1, Math.round(level)))]!);
    }
  }
  for (let i = 0; i < (width * height) / 700; i++) {
    const [x, y, kind] = [Math.floor(random() * width), Math.floor(random() * height), random()];
    set(c, x, y, kind < 0.6 ? "5a6988" : kind < 0.93 ? "c0cbdc" : "ffffff");
    if (kind > 0.985) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) set(c, x + dx, y + dy, "8b9bb4");
  }
  return c;
}

/** Dim colours for a planet, from its night side to its lit side. */
export const planetShades = [
  [outline, "262b44", "193c3e", "124e89", "0099db"],
  [outline, "3e2731", "733e39", "be4a2f", "d77643"],
  [outline, "262b44", "265c42", "3e8948", "63c74d"],
  [outline, "262b44", "3e2731", "68386c", "b55088"],
  [outline, "262b44", "3a4466", "5a6988", "8b9bb4"],
];

/** A dim planet lit from the upper left. Backgrounds stay darker than anything on them. */
export function planet(c: Pixels, cx: number, cy: number, r: number, shades = planetShades[0]!): void {
  for (let y = Math.max(0, cy - r); y <= Math.min(c.height - 1, cy + r); y++) {
    for (let x = Math.max(0, cx - r); x <= Math.min(c.width - 1, cx + r); x++) {
      const [dx, dy] = [(x - cx) / r, (y - cy) / r];
      if (dx * dx + dy * dy > 1) continue;
      const lit = Math.max(0, -0.55 * dx - 0.65 * dy + 0.5 * Math.sqrt(Math.max(0, 1 - dx * dx - dy * dy)));
      const bands = 0.25 * Math.sin(dy * 22 + Math.sin(dx * 5) * 2);
      const dither = ((x + 2 * y) % 4) / 4 - 0.375;
      set(c, x, y, shades[Math.max(0, Math.min(4, Math.round(lit * 4 + bands + dither * 0.8)))]!);
    }
  }
}

/** A lumpy rock. */
export function rock(c: Pixels, x: number, y: number, r: number, seed: number, faces = ["3e2731", "733e39", "b86f50"]): void {
  const random = noise(seed);
  const lumps = Array.from({ length: 6 }, () => [(random() - 0.5) * r, (random() - 0.5) * r, r * (0.55 + random() * 0.3)] as const);
  for (const [dx, dy, size] of lumps) paint(c, outline, disc(x + dx, y + dy, size + 1));
  for (const [dx, dy, size] of lumps) paint(c, faces[0]!, disc(x + dx, y + dy, size));
  for (const [dx, dy, size] of lumps) paint(c, faces[1]!, disc(x + dx - 1.5, y + dy - 1.5, size * 0.75));
  for (const [dx, dy, size] of lumps.slice(0, 3)) paint(c, faces[2]!, disc(x + dx - size * 0.3, y + dy - size * 0.3, size * 0.3));
}
