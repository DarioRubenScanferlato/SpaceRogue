// T277: the pixel art behind the cockpit proposals, drawn with the game's own art helpers at the ships' pixel
// size. Nothing in the game imports it. The pictures on the card are screenshots of a throwaway copy of the
// game with these laid under its real controls.
import { box, canvas, poly, set, type Pixels } from "../../src/scenes/art/pixels";
import { ink, lamp, raise, strut, tone } from "../../src/scenes/art/relief";

/** A part of the screen, in screen pixels. The art is drawn at half that and shown at twice the size. */
export type Area = [x: number, y: number, w: number, h: number];

const W = 640, H = 360;
const half = ([x, y, w, h]: Area): Area => [Math.round(x / 2), Math.round(y / 2), Math.round(w / 2), Math.round(h / 2)];
const fill = (c: Pixels, [x, y, w, h]: Area, colour: string) => {
  for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) set(c, i, j, colour);
};
/** Plating sits well behind the text on it. */
const dim = (c: Pixels, by: number): Pixels => ({ ...c, data: c.data.map(colour => colour && tone(colour, by)) });

/** A recess in the metal for a group of controls: dark, shaded under its upper lip and lit on its lower one. */
function well(c: Pixels, area: Area) {
  const [x, y, w, h] = half(area);
  fill(c, [x - 2, y - 2, w + 4, h + 4], "0d1a22");
  fill(c, [x, y, w, h], "061721");
  fill(c, [x, y, w, 2], "030b11");
  fill(c, [x, y, 1, h], "030b11");
  fill(c, [x - 2, y + h + 2, w + 4, 1], "4d6a78");
  fill(c, [x + w + 1, y - 2, 1, h + 4], "3a535f");
}

/** Plates laid edge to edge, with seams and rivets as on a hull. */
function plating(c: Pixels, area: Area) {
  const [left, top, width, height] = half(area);
  fill(c, [left, top, width, height], ink("ferric", "shadow"));
  for (let y = top, row = 0; y < top + height; y += 30, row++) {
    for (let x = left - (row % 2) * 27; x < left + width; x += 54) {
      const w = Math.min(x + 53, left + width) - Math.max(x, left), h = Math.min(29, top + height - y);
      if (w > 4 && h > 4) raise(c, box(Math.max(x, left), y, w, h), "ferric", { face: "shadow", height: 0, rivets: true });
    }
  }
}

function vent(c: Pixels, area: Area) {
  const [x, y, w, h] = half(area);
  raise(c, box(x, y, w, h), "ferric", { face: "deep", height: 2 });
  for (let j = y + 3; j < y + h - 2; j += 3) fill(c, [x + 3, j, w - 6, 1], ink("ferric", "mech"));
}

/** A bundle of two pipes with a clamp every so often. */
function cable(c: Pixels, from: [number, number], to: [number, number]) {
  const [ax, ay] = [from[0] / 2, from[1] / 2], [bx, by] = [to[0] / 2, to[1] / 2];
  raise(c, strut(ax, ay, bx, by, 4), "copper", { face: "shadow", height: 2 });
  raise(c, strut(ax + 5, ay, bx + 5, by, 3), "ferric", { face: "metal", height: 2 });
  const length = Math.hypot(bx - ax, by - ay);
  for (let d = 12; d < length; d += 26) {
    const x = ax + (bx - ax) * d / length, y = ay + (by - ay) * d / length;
    raise(c, box(Math.round(x) - 4, Math.round(y) - 2, 13, 4), "ferric", { face: "deep", height: 1 });
  }
}

const bulb = (c: Pixels, x: number, y: number, colour: string) => {
  const [cx, cy] = [Math.round(x / 2), Math.round(y / 2)];
  fill(c, [cx - 2, cy - 2, 5, 5], ink("ferric", "mech"));
  fill(c, [cx - 1, cy - 1, 3, 3], colour);
  set(c, cx - 1, cy - 1, tone(colour, 1.6));
};

/** A, bulkhead: the lower screen is the inside of your ship, with the controls let into the metal. */
export function bulkhead(metal: Area, wells: Area[], vents: Area[], cables: [[number, number], [number, number]][], lamps: [number, number, string][], holes: Area[] = []): Pixels {
  const c = canvas(W, H);
  plating(c, metal);
  for (const area of vents) vent(c, area);
  for (const [a, b] of cables) cable(c, a, b);
  const [x, y, w] = half(metal);
  raise(c, box(x, y, w, 4), "ferric", { face: "metal", height: 3, rivets: true });
  const dark = dim(c, 0.62);
  for (const area of wells) well(dark, area);
  for (const [at, down, colour] of lamps) bulb(dark, at, down, colour);
  // Left open where something already drawn has to show through.
  for (const area of holes) {
    const [left, top, wide, high] = half(area);
    for (let j = top; j < top + high; j++) for (let i = left; i < left + wide; i++) dark.data[j * W + i] = null;
  }
  return dark;
}

/** B, canopy: the view of the fight is a window, framed in struts above a sill of small lamps. */
export function canopy(view: Area, lamps: [number, string][]): Pixels {
  const c = canvas(W, H);
  const [x, y, w, h] = half(view);
  const sill = y + h;
  // The sill, then the two posts and the brow over the window.
  raise(c, poly([x - 8, sill - 4], [x + w + 8, sill - 4], [x + w + 8, sill + 3], [x - 8, sill + 3]), "ferric", { face: "shadow", height: 0, rivets: true });
  raise(c, box(x - 8, sill - 4, w + 16, 3), "ferric", { face: "metal", height: 2, seams: 40 });
  for (const side of [-1, 1] as const) {
    const edge = side < 0 ? x : x + w;
    const at = (inwards: number, down: number): [number, number] => [edge - side * inwards, down];
    raise(c, poly(at(-8, y - 2), at(10, y - 2), at(5, y + 26), at(3, sill - 22), at(16, sill), at(-8, sill)), "ferric", { face: "mid", height: 3 });
    raise(c, poly(at(1, y + 2), at(6, y + 2), at(1, y + 24), at(-2, y + 24)), "ferric", { face: "deep", height: 0 });
    for (let j = y + 34; j < sill - 26; j += 9) lamp(c, at(4, j)[0], j, "ferric", "glassHi");
  }
  for (let i = x + 70; i < x + w - 60; i += 120) raise(c, box(i, sill - 1, 40, 4), "ferric", { face: "deep", height: 1 });
  const dark = dim(c, 0.72);
  for (const [at, colour] of lamps) bulb(dark, at, sill * 2 + 2, colour);
  return dark;
}

/** C, ship's systems: a rack with a slot for each module's own art, fed by a line from its reactor. */
export function systems(rack: Area, slots: Area[], lines: { x: number; from: number; to: number; colour: string }[], wells: Area[]): Pixels {
  const c = canvas(W, H);
  const [x, y, w, h] = half(rack);
  raise(c, box(x, y, w, h), "ferric", { face: "shadow", height: 0, rivets: true });
  raise(c, box(x, y, 4, h), "ferric", { face: "metal", height: 2 });
  const dark = dim(c, 0.55);
  for (const area of wells) well(dark, area);
  for (const line of lines) {
    const [at, top, bottom] = [Math.round(line.x / 2), Math.round(line.from / 2), Math.round(line.to / 2)];
    fill(dark, [at - 1, top, 3, bottom - top], line.colour);
    fill(dark, [at - 1, bottom - 1, 8, 3], line.colour);
  }
  for (const area of slots) well(dark, area);
  return dark;
}
