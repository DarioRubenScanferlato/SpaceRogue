/**
 * Props drawn the way the station is: a height map of alloy plates, extruded towards the viewer, with lit edges,
 * cast shadows, glazed walls and an outline. Round bodies are lit and dithered instead. No Phaser here.
 */
import { canvas, get, set, type Pixels } from "./pixels";
import { noise } from "./scenery";
import { PALETTES, type PaletteColors } from "./shipPalettes";

export type Ink = keyof PaletteColors;
export type Alloy = "ferric" | "molten" | "glacial" | "toxic" | "obsidian" | "solar" | "candy" | "verdant" | "harbor" | "abyssal" | "copper" | "polar";

export const colours = (alloy: Alloy) => PALETTES.find(p => p.id === alloy)!.c;
const hex = (alloy: Alloy, ink: Ink) => colours(alloy)[ink].slice(1);
const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
export const dither = (x: number, y: number) => (bayer[((y & 3) << 2) | (x & 3)]! + 0.5) / 16;

export function sculptor(width: number, height: number) {
  const levels = new Uint8Array(width * height);
  const inks: Ink[] = [];
  const alloys: Alloy[] = [];
  const put = (x: number, y: number, z: number, ink: Ink, alloy: Alloy) => {
    if (x < 0 || y < 0 || x >= width || y >= height) return;
    const i = y * width + x;
    if (z < levels[i]!) return;
    levels[i] = z;
    inks[i] = ink;
    alloys[i] = alloy;
  };

  /** A flat plate with chamfered corners. */
  function plate(x: number, y: number, w: number, h: number, z: number, ink: Ink, alloy: Alloy, cut = 0) {
    for (let j = 0; j < h; j++) {
      const inset = Math.max(0, cut - Math.min(j, h - j - 1));
      for (let i = inset; i < w - inset; i++) put(Math.round(x) + i, Math.round(y) + j, z, ink, alloy);
    }
  }
  function disc(cx: number, cy: number, r: number, z: number, ink: Ink, alloy: Alloy) {
    for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (Math.hypot(i, j) <= r + 0.3) put(cx + i, cy + j, z, ink, alloy);
  }
  /** A hull section: rim, raised deck, ribs, vents, a paint stripe and a lamp. */
  function block(x: number, y: number, w: number, h: number, z: number, alloy: Alloy) {
    plate(x, y, w, h, z, "shadow", alloy, 3);
    plate(x + 1, y + 1, w - 2, h - 2, z + 1, "mid", alloy, 2);
    plate(x + 3, y + 3, w - 6, h - 6, z + 2, "metal", alloy, 1);
    for (let i = 6; i < w - 5; i += 7) plate(x + i, y + 3, 1, h - 6, z + 2, "shadow", alloy);
    for (let j = 0; j < 3 && 5 + j * 2 < h - 4; j++) plate(x + 4, y + 5 + j * 2, Math.min(4, w - 8), 1, z + 2, "deep", alloy);
    if (h > 9) plate(x + 3, y + h - 5, w - 6, 2, z + 2, "trim", alloy);
    if (w > 10) plate(x + w - 6, y + 4, 2, 2, z + 3, "glow", alloy);
  }
  /** A domed drum with a glazed gallery, as on the station. */
  function drum(cx: number, cy: number, r: number, z: number, alloy: Alloy, lamp: Ink = "glow") {
    disc(cx, cy, r, z, "shadow", alloy);
    disc(cx, cy, r - 1, z + 1, "metal", alloy);
    for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
      const d = Math.hypot(i, j);
      if (d > r - 2 || d <= r - 5) continue;
      const rib = Math.floor((Math.atan2(j, i) + Math.PI) * 5) % 4 === 0;
      put(cx + i, cy + j, z + 2, rib ? "mid" : d > r - 3.5 ? "glass" : "deep", alloy);
    }
    disc(cx, cy, Math.max(1, r - 5), z + 3, "trim", alloy);
    disc(cx, cy, Math.max(0, r - 6), z + 4, "mid", alloy);
    disc(cx, cy, Math.max(0, Math.floor(r / 4)), z + 5, lamp, alloy);
  }
  /** A truss with collars. */
  function girder(ax: number, ay: number, bx: number, by: number, radius: number, z: number, alloy: Alloy) {
    const steps = Math.max(1, Math.abs(bx - ax), Math.abs(by - ay));
    for (let i = 0; i <= steps; i++) {
      const x = Math.round(ax + (bx - ax) * i / steps), y = Math.round(ay + (by - ay) * i / steps);
      const collar = i % 9 < 2;
      const r = radius + Number(collar);
      plate(x - r, y - r, r * 2 + 1, r * 2 + 1, z, collar ? "mid" : "mech", alloy);
      put(x, y, z + 1, "metal", alloy);
    }
  }

  /** Paints the plates onto the picture, back walls first, and outlines what it drew. */
  function bake(onto: Pixels) {
    const image = canvas(width, height);
    for (let i = 0; i < levels.length; i++) {
      const z = levels[i]!;
      if (!z) continue;
      const x = i % width, y = Math.floor(i / width);
      const roof = inks[i]!, alloy = alloys[i]!;
      for (let depth = 1; depth <= z; depth++) {
        let wall: Ink = depth === z ? "outline" : depth <= 2 ? "deep" : "mech";
        if (depth === 3 && z >= 7 && x % 7 < 4 && x % 2 === 0) wall = "glass";
        if (depth === 1 && z >= 6) wall = "shadow";
        if (x % 9 === 0) wall = "deep";
        set(image, x, y - z + depth, hex(alloy, wall));
      }
      let tone = roof;
      if (roof === "mid" || roof === "metal" || roof === "shadow" || roof === "trim") {
        if ((levels[i - 1] ?? 0) < z || (levels[i - width] ?? 0) < z) tone = roof === "trim" ? "trim" : "light";
        else if ((levels[i + 1] ?? 0) < z || (levels[i + width] ?? 0) < z) tone = roof === "trim" ? "accent" : "shadow";
        else if ((levels[i - width * 2 - 2] ?? 0) > z + 1) tone = "deep";
        else if (roof === "mid" && (x * 7 + y * 13) % 29 === 0) tone = "shadow";
        else if (roof === "metal" && (x * 11 + y * 5) % 31 === 0) tone = "mid";
      }
      set(image, x, y - z, hex(alloy, tone));
    }
    for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
      const pixel = get(image, x, y);
      if (pixel) set(onto, x, y, pixel);
      else if (get(image, x - 1, y) || get(image, x + 1, y) || get(image, x, y - 1) || get(image, x, y + 1)) set(onto, x, y, hex("ferric", "outline"));
    }
    levels.fill(0);
  }

  return { plate, disc, block, drum, girder, put, bake };
}

/** Lumpy value noise, repeatable for a seed. */
function grain(seed: number) {
  const random = noise(seed);
  const lattice = Array.from({ length: 32 * 32 }, random);
  const at = (i: number, j: number) => lattice[((j & 31) << 5) | (i & 31)]!;
  return (x: number, y: number) => {
    const ix = Math.floor(x), iy = Math.floor(y), dx = x - ix, dy = y - iy;
    const a = at(ix, iy) + (at(ix + 1, iy) - at(ix, iy)) * dx, b = at(ix, iy + 1) + (at(ix + 1, iy + 1) - at(ix, iy + 1)) * dx;
    return a + (b - a) * dy;
  };
}

/** A round body lit from the upper left and dithered through `ramp`, dark to light. `rough` breaks up its edge. */
export function orb(c: Pixels, cx: number, cy: number, r: number, ramp: readonly string[], seed: number, rough = 0, bands = 0) {
  const n = grain(seed);
  const edge = (a: number) => r * (1 + rough * (n(a * 2.5 + 9, 3) - 0.5));
  const reach = Math.ceil(r * (1 + rough));
  for (let j = -reach; j <= reach; j++) for (let i = -reach; i <= reach; i++) {
    const x = cx + i, y = cy + j;
    const limit = edge(Math.atan2(j, i) + Math.PI);
    const d = Math.hypot(i, j) / limit;
    if (d > 1) {
      if (Math.hypot(i, j) <= limit + 1) set(c, x, y, "101c24");
      continue;
    }
    const nz = Math.sqrt(1 - d * d);
    let light = Math.max(0, (-i / limit) * 0.55 + (-j / limit) * 0.6 + nz * 0.55);
    light += rough * (n(x / 5, y / 5) - 0.5) * 1.1 + rough * (n(x / 2.5, y / 2.5) - 0.5) * 0.5;
    if (bands) light += 0.16 * Math.sin(j / bands + Math.sin(i / (bands * 2)) * 2);
    const level = Math.floor(light * (ramp.length - 1) + dither(x, y));
    set(c, x, y, ramp[Math.max(0, Math.min(ramp.length - 1, level))]!);
  }
  // Craters: a shadowed bowl with a lit far lip.
  if (rough) for (let k = 0; k < r / 7; k++) {
    const a = n(k * 3, 11) * 12, far = n(k * 5, 17) * r * 0.6, s = Math.max(2, Math.round(r / 8));
    const px = Math.round(cx + Math.cos(a) * far), py = Math.round(cy + Math.sin(a) * far);
    for (let j = -s; j <= s; j++) for (let i = -s; i <= s; i++) {
      const d = Math.hypot(i, j);
      if (d <= s && get(c, px + i, py + j)) set(c, px + i, py + j, ramp[d > s - 1.2 && i + j > 0 ? ramp.length - 2 : 1]!);
    }
  }
}

/** A soft bank of gas: thick in the middle, thinning to scattered pixels, lit from above. */
export function cloud(c: Pixels, cx: number, cy: number, rx: number, ry: number, ramp: readonly string[], seed: number) {
  const n = grain(seed);
  for (let j = -ry; j <= ry; j++) for (let i = -rx; i <= rx; i++) {
    const x = cx + i, y = cy + j;
    const d = Math.hypot(i / rx, j / ry) + (n(x / 7, y / 7) - 0.5) * 0.9;
    if (d > 0.95 || (d > 0.7 && dither(x, y) < (d - 0.7) * 4)) continue;
    const light = 0.55 - j / ry * 0.35 - d * 0.3 + (n(x / 4, y / 4) - 0.5) * 0.8;
    set(c, x, y, ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(light * (ramp.length - 1) + dither(x, y))))]!);
  }
}

/** A dithered halo with a hot middle, thinning outwards. */
export function halo(c: Pixels, cx: number, cy: number, r: number, inner: string, outer: string, core = "ffffff") {
  for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
    const d = Math.hypot(i, j) / r, x = cx + i, y = cy + j;
    if (d > 1) continue;
    if (d < 0.22) set(c, x, y, core);
    else if (d < 0.45 || (d < 0.62 && dither(x, y) < 0.6)) set(c, x, y, inner);
    else if (dither(x, y) < (1 - d) * 1.5) set(c, x, y, outer);
  }
}

/** An energy line: a bright core with a broken glow either side. */
export function beam(c: Pixels, x0: number, y0: number, x1: number, y1: number, core: string, glow: string) {
  const steps = Math.max(1, Math.abs(x1 - x0), Math.abs(y1 - y0));
  const flat = Math.abs(x1 - x0) >= Math.abs(y1 - y0);
  for (let i = 0; i <= steps; i++) {
    const x = Math.round(x0 + (x1 - x0) * i / steps), y = Math.round(y0 + (y1 - y0) * i / steps);
    for (const side of [-1, 1]) if ((i + side) % 3) set(c, x + (flat ? 0 : side), y + (flat ? side : 0), glow);
    set(c, x, y, core);
  }
}
