/**
 * Buildings and fittings for scenery, seen as the station is: from above at an angle, so a flat roof shows
 * over the front wall (docs/design/art-style.md). Each piece is one alloy, lit from the upper left, outlined,
 * and casts a shadow on what is already behind it. `x` is the piece's left edge or middle and `base` the row
 * its front stands on, so pieces can be lined up on a deck. No Phaser here.
 */
import { textWidth, write } from "./lettering";
import { canvas, get, set, type Pixels } from "./pixels";
import { edge, ink, tone } from "./relief";
import type { Alloy, Ink } from "./sculpt";

/** The dark board behind a sign's letters. */
const board = "1b2530";

/**
 * Draws on a clean sheet, then lays it down with a shadow to the lower right and an outline in a darker shade of
 * whatever it borders (owner, T272).
 */
export function stamp(onto: Pixels, draw: (layer: Pixels) => void, shadow = 3): void {
  const layer = canvas(onto.width, onto.height);
  draw(layer);
  // Only the piece's own corner of the picture is worked over: a yard is dozens of small pieces.
  let left = onto.width, top = onto.height, right = -1, bottom = -1;
  for (let at = 0; at < layer.data.length; at++) {
    if (!layer.data[at]) continue;
    const x = at % onto.width, y = (at - x) / onto.width;
    if (x < left) left = x;
    if (x > right) right = x;
    if (y < top) top = y;
    if (y > bottom) bottom = y;
  }
  if (right < 0) return;
  const spread = shadow + 1;
  const eachPixel = (work: (x: number, y: number) => void) => {
    for (let y = Math.max(0, top - spread); y <= Math.min(onto.height - 1, bottom + spread); y++) {
      for (let x = Math.max(0, left - spread); x <= Math.min(onto.width - 1, right + spread); x++) work(x, y);
    }
  };
  const solid = (x: number, y: number) => get(layer, x, y) !== null;
  eachPixel((x, y) => {
    if (solid(x, y)) return;
    const under = get(onto, x, y);
    if (under && shadow && (solid(x - shadow, y - Math.ceil(shadow / 2)) || solid(x - 1, y))) set(onto, x, y, tone(under, 0.6));
  });
  eachPixel((x, y) => {
    const colour = get(layer, x, y);
    if (colour) set(onto, x, y, colour);
    else {
      const beside = get(layer, x - 1, y) ?? get(layer, x + 1, y) ?? get(layer, x, y - 1) ?? get(layer, x, y + 1);
      if (beside) set(onto, x, y, edge(beside));
    }
  });
}

const rect = (c: Pixels, x: number, y: number, w: number, h: number, colour: string) => {
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(c, x + i, y + j, colour);
};
/** The same pattern of lit and dark windows for the same piece. */
const lit = (x: number, y: number) => (x * 7 + y * 13 + (x >> 2) * 5) % 7 > 2;

export interface Block {
  w: number;
  /** The height of the front wall, and the depth of the roof seen above it. */
  h: number;
  d?: number;
  alloy: Alloy;
  /** Rows of windows on the wall. */
  windows?: boolean;
  /** A band of the livery's trim across the wall. */
  stripe?: boolean;
  /** A lit doorway in the front wall. */
  door?: boolean;
}

/** A flat-roofed building, tank room or shed. */
export function block(onto: Pixels, x: number, base: number, { w, h, d = Math.max(4, Math.round(w / 4)), alloy, windows = false, stripe = false, door = false }: Block): void {
  const paint = (name: Ink) => ink(alloy, name);
  stamp(onto, c => {
    const wall = base - h, roof = wall - d;
    // The roof: lit at the back and left, with seams and a hatch.
    rect(c, x, roof, w, d, paint("metal"));
    rect(c, x, roof, w, 1, paint("light"));
    rect(c, x, roof, 1, d, paint("light"));
    rect(c, x + w - 1, roof, 1, d, paint("mid"));
    for (let i = 8; i < w - 3; i += 9) rect(c, x + i, roof + 1, 1, d - 1, paint("mid"));
    if (w >= 14 && d >= 5) {
      rect(c, x + 3, roof + 2, 6, d - 3, paint("shadow"));
      rect(c, x + 3, roof + 2, 6, 1, paint("light"));
      rect(c, x + 4, roof + 3, 4, 1, paint("deep"));
    }
    // Gear on wider roofs: a fan in its housing and a run of pipe.
    if (w >= 24 && d >= 6) {
      const fx = x + w - 9, fy = roof + 1;
      rect(c, fx, fy, 6, d - 2, paint("mid"));
      rect(c, fx, fy, 6, 1, paint("light"));
      rect(c, fx + 1, fy + 1, 4, d - 4, paint("deep"));
      for (let i = 1; i < 5; i += 2) rect(c, fx + i, fy + 1, 1, d - 4, paint("mech"));
      rect(c, x + 11, roof + d - 3, w - 21, 1, paint("light"));
      rect(c, x + 11, roof + d - 2, w - 21, 1, paint("shadow"));
    }
    // The front wall, under a lit cornice.
    rect(c, x, wall, w, h, paint("mid"));
    rect(c, x, wall, w, 1, paint("light"));
    rect(c, x, wall + 1, w, 1, paint("deep"));
    rect(c, x, wall, 2, h, paint("metal"));
    rect(c, x + w - 3, wall + 1, 3, h - 1, paint("shadow"));
    rect(c, x, base - 2, w, 1, paint("shadow"));
    rect(c, x, base - 1, w, 1, paint("deep"));
    for (let i = 10; i < w - 4; i += 11) rect(c, x + i, wall + 2, 1, h - 4, paint("shadow"));
    if (!windows && h >= 9) {
      for (let i = 4; i + 6 < w - 3; i += 11) for (let j = wall + 3; j < wall + 8 && j < base - 3; j += 2) rect(c, x + i, j, 5, 1, paint("deep"));
      for (let i = 3; i < w - 3; i += 5) set(c, x + i, base - 3, paint("light"));
    }
    if (windows) for (let j = wall + 4; j + 3 < base - 2; j += 6) for (let i = 3; i + 3 < w - 3; i += 5) {
      rect(c, x + i, j, 3, 3, paint("deep"));
      if (lit(x + i, j)) {
        rect(c, x + i, j, 3, 2, paint("glow"));
        set(c, x + i, j, paint("glowHi"));
      } else set(c, x + i, j, paint("glass"));
    }
    if (stripe) {
      rect(c, x, base - 5, w, 2, paint("trim"));
      rect(c, x + w - 3, base - 5, 3, 2, paint("accent"));
    }
    if (door) {
      const at = x + Math.floor(w / 2) - 4;
      rect(c, at, base - 9, 8, 9, paint("light"));
      rect(c, at + 1, base - 8, 6, 8, paint("deep"));
      rect(c, at + 2, base - 7, 2, 7, paint("glow"));
      rect(c, at + 4, base - 7, 2, 7, paint("glass"));
    }
  });
}

/** A round tower, silo or drum: lit down its left side, banded, with a ringed roof. */
export function cylinder(onto: Pixels, cx: number, base: number, { r, h, alloy, windows = false, stripe = false, ladder = false }: { r: number; h: number; alloy: Alloy; windows?: boolean; stripe?: boolean; ladder?: boolean }): void {
  const paint = (name: Ink) => ink(alloy, name);
  const ry = Math.max(2, Math.round(r * 0.45));
  stamp(onto, c => {
    for (let i = -r; i <= r; i++) {
      const round = Math.sqrt(Math.max(0, 1 - (i / (r + 0.5)) ** 2));
      const foot = base - ry + Math.round(ry * round), top = foot - h;
      const side: Ink = i < -r * 0.6 ? "light" : i < -r * 0.2 ? "metal" : i < r * 0.35 ? "mid" : i < r * 0.75 ? "shadow" : "deep";
      for (let y = top; y <= foot; y++) {
        const floor = (y - top) % 7;
        let colour = paint(side);
        if (floor === 0) colour = tone(colour, 0.7);
        else if (floor === 1) colour = tone(colour, 1.15);
        if (windows && floor >= 3 && floor <= 4 && (i + r) % 4 < 2 && Math.abs(i) < r - 1 && y < foot - 2) {
          colour = lit(cx + i - ((i + r) % 4), top + Math.floor((y - top) / 7)) ? paint("glow") : paint("deep");
        }
        set(c, cx + i, y, colour);
      }
      if (stripe) rect(c, cx + i, foot - 5, 1, 2, paint(i < r * 0.5 ? "trim" : "accent"));
    }
    const lid = base - ry - h;
    for (let j = -ry; j <= ry; j++) for (let i = -r; i <= r; i++) {
      const d = Math.hypot(i / (r + 0.4), j / (ry + 0.4));
      if (d > 1) continue;
      const seam = i === 0 || j === 0 || Math.abs(Math.abs(i) - Math.abs(j * 2)) < 1;
      const name: Ink = d > 0.8 ? (i + j * 2 < 0 ? "light" : "shadow") : seam ? "mid" : "metal";
      set(c, cx + i, lid + j, paint(name));
    }
    // A hatch off the middle, so the lid reads as a lid and not a mouth.
    rect(c, cx - 3, lid - 2, 4, 3, paint("shadow"));
    rect(c, cx - 3, lid - 2, 4, 1, paint("light"));
    if (ladder) for (let y = lid + ry; y < base - 2; y++) {
      set(c, cx + 2, y, paint("light"));
      set(c, cx + 5, y, paint("shadow"));
      if (y % 3 === 0) rect(c, cx + 3, y, 2, 1, paint("metal"));
    }
  });
}

/** A pressure dome on a lit skirt: a habitat, a greenhouse or a tent. */
export function dome(onto: Pixels, cx: number, base: number, { r, alloy, glazed = false }: { r: number; alloy: Alloy; glazed?: boolean }): void {
  const ramp: Ink[] = ["deep", "shadow", "mid", "metal", "light"];
  stamp(onto, c => {
    for (let j = -r; j <= 0; j++) for (let i = -r; i <= r; i++) {
      const d = Math.hypot(i, j) / (r + 0.4);
      if (d > 1) continue;
      const nz = Math.sqrt(1 - d * d);
      const light = Math.max(0, Math.min(0.99, (-i / r) * 0.45 + (-j / r) * 0.35 + nz * 0.4));
      let colour = ink(alloy, ramp[Math.floor(light * ramp.length)]!);
      const rib = Math.abs(Math.round(i / Math.max(0.35, Math.sqrt(1 - (j / (r + 0.4)) ** 2)))) % 6 === 0 || j % 6 === 0;
      if (rib) colour = tone(colour, glazed ? 1.25 : 0.82);
      else if (glazed) colour = ink(alloy, light > 0.7 ? "glassHi" : light > 0.35 ? "glass" : "deep");
      set(c, cx + i, base - 6 + j, colour);
    }
    rect(c, cx - r - 1, base - 6, r * 2 + 3, 6, ink(alloy, "shadow"));
    rect(c, cx - r - 1, base - 6, r * 2 + 3, 1, ink(alloy, "light"));
    rect(c, cx - r - 1, base - 1, r * 2 + 3, 1, ink(alloy, "deep"));
    for (let i = -r + 1; i <= r - 2; i += 5) rect(c, cx + i, base - 4, 2, 2, ink(alloy, lit(cx + i, base) ? "glow" : "deep"));
    if (r >= 16) {
      const at = cx + Math.floor(r / 4);
      rect(c, at - 5, base - 13, 11, 13, ink(alloy, "metal"));
      rect(c, at - 5, base - 13, 11, 1, ink(alloy, "light"));
      rect(c, at - 3, base - 10, 7, 10, ink(alloy, "deep"));
      rect(c, at - 2, base - 9, 2, 9, ink(alloy, "glow"));
      rect(c, at + 1, base - 9, 2, 9, ink(alloy, "glass"));
      rect(c, at - 1, base - 12, 3, 1, ink(alloy, "accent"));
    }
  });
}

/** A post for a gate or a mooring: a bolted foot, a banded shaft in hazard colours and a lamp on top. */
export function pylon(onto: Pixels, cx: number, base: number, { h, alloy }: { h: number; alloy: Alloy }): void {
  stamp(onto, c => {
    rect(c, cx - 7, base - 7, 14, 4, ink(alloy, "metal"));
    rect(c, cx - 7, base - 7, 14, 1, ink(alloy, "light"));
    rect(c, cx - 7, base - 3, 14, 3, ink(alloy, "shadow"));
    for (const i of [-5, 4]) set(c, cx + i, base - 2, ink(alloy, "light"));
    for (let y = base - h; y < base - 7; y++) {
      const band = Math.floor((y - base + h) / 4) % 2 === 0;
      rect(c, cx - 3, y, 2, 1, ink(alloy, band ? "glowHi" : "light"));
      rect(c, cx - 1, y, 3, 1, ink(alloy, band ? "accent" : "metal"));
      rect(c, cx + 2, y, 2, 1, ink(alloy, band ? "trim" : "shadow"));
    }
    rect(c, cx - 5, base - h - 5, 11, 5, ink(alloy, "mid"));
    rect(c, cx - 5, base - h - 5, 11, 1, ink(alloy, "light"));
    rect(c, cx - 5, base - h - 1, 11, 1, ink(alloy, "deep"));
    rect(c, cx - 3, base - h - 4, 7, 2, ink(alloy, "glow"));
    rect(c, cx - 3, base - h - 4, 3, 1, ink(alloy, "glowHi"));
  });
}

/** A lattice mast with a warning lamp. */
export function mast(onto: Pixels, cx: number, base: number, { h, alloy }: { h: number; alloy: Alloy }): void {
  stamp(onto, c => {
    for (let j = 0; j < h; j++) {
      const half = Math.max(1, Math.round(3 * (1 - j / h))), y = base - j;
      set(c, cx - half, y, ink(alloy, "light"));
      set(c, cx + half, y, ink(alloy, "shadow"));
      if (j % 6 === 0) rect(c, cx - half, y, half * 2 + 1, 1, ink(alloy, "mid"));
      else set(c, cx - half + Math.round(((j % 6) / 6) * half * 2), y, ink(alloy, "mid"));
    }
    for (const [at, reach] of [[0.62, 6], [0.84, 4]] as const) {
      const y = base - Math.round(h * at);
      rect(c, cx - reach, y, reach * 2 + 1, 1, ink(alloy, "metal"));
      for (const side of [-1, 1]) rect(c, cx + side * reach, y - 3, 1, 3, ink(alloy, "light"));
    }
    rect(c, cx - 1, base - h - 2, 3, 3, ink(alloy, "accent"));
    set(c, cx - 1, base - h - 2, ink(alloy, "glowHi"));
  }, 2);
}

/** A dish on a post, turned a little towards the viewer, with its feed held out in front. */
export function dish(onto: Pixels, cx: number, base: number, { r, alloy }: { r: number; alloy: Alloy }): void {
  const cy = base - r - 6, ry = Math.round(r * 0.75);
  stamp(onto, c => {
    rect(c, cx - 1, cy, 3, base - cy, ink(alloy, "mid"));
    rect(c, cx - 1, cy, 1, base - cy, ink(alloy, "light"));
    rect(c, cx - 4, base - 2, 9, 2, ink(alloy, "shadow"));
    for (let j = -ry; j <= ry; j++) for (let i = -r; i <= r; i++) {
      const d = Math.hypot(i / (r + 0.4), j / (ry + 0.4));
      if (d > 1) continue;
      // Hollow, so the near lip is lit on the far side from the light.
      const inside = (i / r) * 0.6 + (j / ry) * 0.8;
      const name: Ink = d > 0.84 ? (i + j < 0 ? "light" : "metal") : inside < -0.35 ? "deep" : inside < 0.05 ? "shadow" : inside < 0.45 ? "mid" : "metal";
      set(c, cx + i, cy + j, ink(alloy, name));
    }
    for (let t = 0; t <= r - 2; t++) set(c, cx + t, cy - Math.round(t * 0.7), ink(alloy, "mech"));
    rect(c, cx + r - 3, cy - Math.round((r - 2) * 0.7) - 1, 3, 3, ink(alloy, "glow"));
  }, 2);
}

/** A deck for things to stand on: plated top, a lit front edge and struts into the dark. */
export function platform(onto: Pixels, x: number, y: number, { w, d, alloy }: { w: number; d: number; alloy: Alloy }): void {
  const paint = (name: Ink) => ink(alloy, name);
  stamp(onto, c => {
    for (let i = 10; i < w - 6; i += 34) {
      rect(c, x + i, y + d + 4, 3, 9, paint("mech"));
      rect(c, x + i, y + d + 4, 1, 9, paint("shadow"));
    }
    rect(c, x, y, w, d, paint("shadow"));
    rect(c, x, y, w, 1, paint("metal"));
    for (let i = 18; i < w; i += 19) rect(c, x + i, y + 1, 1, d - 1, paint("deep"));
    rect(c, x, y + Math.round(d / 2), w, 1, paint("deep"));
    for (let j = 3; j < d - 2; j += 7) for (let i = 5 + (j % 14); i < w - 3; i += 23) rect(c, x + i, y + j, 3, 1, paint("mid"));
    rect(c, x, y + d, w, 1, paint("light"));
    rect(c, x, y + d + 1, w, 2, paint("mid"));
    rect(c, x, y + d + 3, w, 2, paint("deep"));
    for (let i = 4; i < w - 2; i += 12) set(c, x + i, y + d + 2, paint("glowHi"));
  }, 0);
}

/** A lit board on two posts. `x` is its middle and `base` the foot of the posts. */
export function sign(onto: Pixels, x: number, base: number, { text, alloy, post = 8 }: { text: string; alloy: Alloy; post?: number }): void {
  const w = textWidth(text) + 8, left = x - Math.floor(w / 2), top = base - post - 13;
  stamp(onto, c => {
    for (const at of [left + 3, left + w - 5]) rect(c, at, top + 12, 2, post + 1, ink(alloy, "mech"));
    rect(c, left, top, w, 13, ink(alloy, "trim"));
    rect(c, left + 1, top + 1, w - 2, 11, board);
    write(c, text, left + 4, top + 3, ink("solar", "glowHi"));
  }, 2);
}

/** A stack of freight boxes with corrugated sides, one alloy each, from the bottom up. */
export function containers(onto: Pixels, x: number, base: number, alloys: readonly Alloy[], w = 22): void {
  alloys.forEach((alloy, level) => {
    const foot = base - level * 10, left = x + (level % 2) * 3;
    block(onto, left, foot, { w, h: 7, d: 3, alloy });
    for (let i = 3; i < w - 3; i += 3) rect(onto, left + i, foot - 5, 1, 4, ink(alloy, i < w / 2 ? "shadow" : "deep"));
  });
}

/** A pressure-suited figure, nine pixels tall: the scale of everything else. */
export function figure(onto: Pixels, x: number, base: number, alloy: Alloy): void {
  stamp(onto, c => {
    rect(c, x - 1, base - 9, 3, 1, ink(alloy, "light"));
    rect(c, x - 2, base - 8, 5, 3, ink(alloy, "metal"));
    rect(c, x - 1, base - 7, 3, 1, ink(alloy, "glassHi"));
    rect(c, x - 2, base - 5, 5, 3, ink(alloy, "trim"));
    rect(c, x - 3, base - 5, 1, 3, ink(alloy, "mid"));
    rect(c, x + 3, base - 5, 1, 3, ink(alloy, "shadow"));
    rect(c, x - 2, base - 2, 2, 2, ink(alloy, "shadow"));
    rect(c, x + 1, base - 2, 2, 2, ink(alloy, "deep"));
  }, 2);
}
