/**
 * A map shop: a space convenience store with a lit front, its sign, a parking lot and whoever has pulled in
 * (T282). Drawn like the station, at half the screen's size, from the shop's seed. No Phaser here.
 */
import { generatedSprite } from "./generatedShip";
import { canvas, get, set, type Pixels } from "./pixels";
import { noise } from "./scenery";
import { colours, sculptor, type Ink } from "./sculpt";
import { stationAlloy } from "./station";

export const shopSize = { width: 640, height: 360 };
/** Where the player's ship is parked when it leaves: the middle of its picture, and how much it is enlarged. */
export const shopBerth = { x: 268, y: 292, scale: 2 };

const shipSize = { width: 76, height: 48 };
const front = 240;

/** What the seed decides about this shop: how wide it is and who is parked outside. */
export function shopLayout(seed: number) {
  const random = noise(seed + 4099);
  for (let i = 0; i < 4; i++) random();
  const int = (low: number, high: number) => low + Math.floor(random() * (high - low + 1));
  const x = int(12, 22);
  const width = int(172, 188);
  // The first bay is always taken, so there is a ship to see beside the open shop.
  const bays = [[22, 262], [120, 262], [336, 258], [430, 258], [528, 258]] as const;
  const ships = bays.filter((_, i) => i === 0 || random() < 0.7)
    .map(([bx, by]) => ({ x: bx + int(-3, 3), y: by + int(-2, 2), seed: int(1, 2147483000), mirrored: random() < 0.5 }));
  return { x, width, door: int(2, 4), tank: int(12, 15), ships };
}

// Five by seven letters, one string of rows each, for the signs.
const glyphs: Record<string, string> = {
  S: "01111/10000/10000/01110/00001/00001/11110", T: "11111/00100/00100/00100/00100/00100/00100",
  A: "01110/10001/10001/11111/10001/10001/10001", R: "11110/10001/10001/11110/10100/10010/10001",
  O: "01110/10001/10001/10001/10001/10001/01110", P: "11110/10001/10001/11110/10000/10000/10000",
  E: "11111/10000/10000/11110/10000/10000/11111", N: "10001/11001/11001/10101/10011/10011/10001",
  F: "11111/10000/10000/11110/10000/10000/10000", U: "10001/10001/10001/10001/10001/10001/01110",
  L: "10000/10000/10000/10000/10000/10000/11111", "2": "01110/10001/00001/00010/00100/01000/11111",
  "6": "00110/01000/10000/11110/10001/10001/01110", "7": "11111/00001/00010/00100/01000/01000/01000",
  "/": "00001/00001/00010/00100/01000/10000/10000", " ": "00000/00000/00000/00000/00000/00000/00000",
};

export const textWidth = (text: string, size = 1) => (text.length * 6 - 1) * size;

function write(c: Pixels, text: string, left: number, top: number, colour: string, size = 1): void {
  [...text].forEach((letter, n) => glyphs[letter]!.split("/").forEach((row, y) => [...row].forEach((dot, x) => {
    if (dot !== "1") return;
    for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) set(c, left + (n * 6 + x) * size + i, top + y * size + j, colour);
  })));
}

const fill = (c: Pixels, x: number, y: number, w: number, h: number, colour: string) => {
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(c, x + i, y + j, colour);
};

/** Mixes a colour over whatever is already drawn, for light and shadow on the deck. */
function wash(c: Pixels, x: number, y: number, colour: string, strength: number): void {
  const under = get(c, x, y);
  if (!under) return;
  const a = parseInt(under, 16), b = parseInt(colour, 16);
  let mixed = 0;
  for (const shift of [16, 8, 0]) {
    mixed |= Math.round(((a >> shift) & 255) * (1 - strength) + ((b >> shift) & 255) * strength) << shift;
  }
  set(c, x, y, mixed.toString(16).padStart(6, "0"));
}

export function shopfront(seed: number): Pixels {
  const layout = shopLayout(seed);
  const random = noise(seed + 577);
  for (let i = 0; i < 4; i++) random();
  const alloy = stationAlloy(seed);
  const hex = (ink: Ink) => colours(alloy)[ink].slice(1);
  const lamp = (ink: Ink) => colours("solar")[ink].slice(1);
  const c = canvas(shopSize.width, shopSize.height);
  const { plate, block, drum, girder, bake } = sculptor(shopSize.width, shopSize.height);
  const { x, width } = layout;

  // The lot: a deck on struts, with the store at its back.
  for (let i = 24; i < 640; i += 74) girder(i, 340, i + 18, 366, 3, 2, alloy);
  plate(2, 232, 636, 116, 5, "mid", alloy, 9);
  plate(6, 236, 628, 108, 5, "mech", alloy, 7);
  for (let i = 44; i < 630; i += 40) plate(i, 236, 1, 108, 5, "deep", alloy);
  plate(6, 302, 628, 1, 5, "deep", alloy);
  for (let i = 0; i < 26; i++) {
    const hx = 12 + Math.floor(random() * 610), hy = 244 + Math.floor(random() * 92);
    plate(hx, hy, 8, 4, 5, "deep", alloy);
    plate(hx + 1, hy + 1, 6, 1, 5, "shadow", alloy);
  }
  // Painted bays, open towards the front.
  for (const bay of [[20, 260], [118, 260], [228, 268], [334, 256], [428, 256], [526, 256]] as const) {
    plate(bay[0], bay[1], 2, 50, 5, "trim", alloy);
    plate(bay[0] + 80, bay[1], 2, 50, 5, "trim", alloy);
    plate(bay[0], bay[1], 14, 2, 5, "trim", alloy);
    plate(bay[0] + 68, bay[1], 14, 2, 5, "trim", alloy);
  }
  for (let i = 8; i < 628; i += 14) {
    plate(i, 338, 7, 4, 5, "trim", alloy);
    plate(i + 7, 338, 7, 4, 5, "outline", alloy);
  }
  // The store, a fuel tank beside it and roof plant behind the sign.
  drum(x + width + 20, 232, layout.tank, 26, alloy, "trim");
  girder(x + width - 4, 222, x + width + 12, 222, 2, 12, alloy);
  plate(x, front - 22, width, 22, 40, "mid", alloy, 3);
  plate(x + 3, front - 19, width - 6, 16, 41, "shadow", alloy, 2);
  plate(x + 5, front - 17, width - 10, 12, 42, "metal", alloy, 1);
  for (const at of [x + 8, x + width - 34]) {
    block(at, front - 18, 24, 12, 44, alloy);
    for (let i = 3; i < 20; i += 4) plate(at + i, front - 14, 2, 5, 47, "deep", alloy);
  }
  // A pylon sign and the fuel pumps, further along the lot.
  block(350, 240, 24, 12, 10, alloy);
  for (const px of [292, 318]) {
    block(px, 246, 14, 9, 14, alloy);
    plate(px + 3, 236, 8, 5, 15, "glow", alloy);
  }
  // Freight waiting to be stacked inside, and a skip.
  for (const [cx, cy, cw] of [[560, 242, 20], [582, 244, 14], [252, 240, 14]] as const) block(cx + Math.floor(random() * 6), cy, cw, 10, 12, alloy);
  drum(612, 250, 8, 12, alloy, "glow");
  // An aerial on the roof.
  girder(x + width - 8, front - 30, x + width - 8, front - 22, 1, 54, alloy);
  bake(c);

  const roofLine = front - 40;
  // The front: a lit shop floor behind glass.
  const inner = { x: x + 3, y: roofLine + 2, w: width - 6 };
  fill(c, inner.x, inner.y, inner.w, 38, hex("deep"));
  fill(c, inner.x, inner.y + 1, inner.w, 2, hex("light"));
  for (let i = 0; i < inner.w; i++) fill(c, inner.x + i, inner.y + 3, 1, 5, hex(i % 12 < 6 ? "trim" : "accent"));
  for (let i = 0; i < inner.w; i += 6) fill(c, inner.x + i + 1, inner.y + 8, 4, 1, hex("trim"));
  const glass = { y: inner.y + 10, h: 24 };
  fill(c, inner.x, glass.y - 1, inner.w, 1, hex("outline"));
  fill(c, inner.x + 2, glass.y, inner.w - 4, glass.h, lamp("trim"));
  fill(c, inner.x + 2, glass.y, inner.w - 4, 5, lamp("glow"));
  for (let i = inner.x + 8; i < inner.x + inner.w - 8; i += 16) fill(c, i, glass.y + 1, 7, 2, lamp("glowHi"));
  // Two shelves of goods in every bay of the window.
  const goods = [hex("accent"), hex("glass"), hex("deep"), hex("light"), lamp("accent")];
  for (const shelf of [glass.y + 12, glass.y + 20]) {
    fill(c, inner.x + 2, shelf, inner.w - 4, 2, hex("shadow"));
    for (let i = inner.x + 4; i < inner.x + inner.w - 6; i += 4) {
      if (random() < 0.18) continue;
      const tall = 3 + Math.floor(random() * 4);
      fill(c, i, shelf - tall, 3, tall, goods[Math.floor(random() * goods.length)]!);
      set(c, i, shelf - tall, hex("light"));
    }
  }
  const bay = (inner.w - 4) / 6;
  for (let n = 0; n <= 6; n++) {
    const mx = inner.x + 2 + Math.min(inner.w - 6, Math.round(n * bay));
    fill(c, mx, glass.y, 2, glass.h, hex("metal"));
    fill(c, mx, glass.y, 1, glass.h, hex("light"));
  }
  // Reflections across the panes.
  for (let n = 0; n < 6; n++) for (let j = 0; j < 9; j++) {
    wash(c, Math.round(inner.x + 8 + n * bay + 9 - j), glass.y + 1 + j, lamp("glowHi"), 0.55);
  }
  // Sliding doors, with the clerk behind them.
  const door = { x: Math.round(inner.x + 2 + layout.door * bay) + 2, w: Math.round(bay) - 2 };
  fill(c, door.x, glass.y, door.w, glass.h, lamp("glow"));
  fill(c, door.x + door.w / 2 - 5, glass.y + 9, 10, 9, hex("mech"));
  fill(c, door.x + door.w / 2 - 3, glass.y + 4, 6, 6, hex("mech"));
  for (const eye of [-2, 1]) set(c, Math.round(door.x + door.w / 2 + eye), glass.y + 6, hex("glassHi"));
  fill(c, door.x + 1, glass.y + 18, door.w - 2, 3, hex("shadow"));
  fill(c, Math.round(door.x + door.w / 2), glass.y, 1, glass.h, hex("metal"));
  for (const side of [-3, 3]) fill(c, Math.round(door.x + door.w / 2 + side), glass.y + 14, 1, 6, hex("light"));
  fill(c, inner.x, glass.y + glass.h, inner.w, 4, hex("mech"));
  fill(c, inner.x, glass.y + glass.h, inner.w, 1, hex("metal"));
  for (let i = inner.x + 4; i < inner.x + inner.w - 8; i += 12) fill(c, i, glass.y + glass.h + 2, 6, 1, hex("shadow"));
  // Light spilling onto the deck.
  for (let j = 0; j < 16; j++) for (let i = inner.x - j; i < inner.x + inner.w + j; i++) {
    wash(c, i, front + 1 + j, lamp("glow"), (0.42 - j * 0.024) * (Math.abs(i - door.x - door.w / 2) < door.w ? 1.25 : 0.8));
  }

  // The sign on the roof.
  const name = "STAR STOP";
  const sign = { w: textWidth(name, 2) + 32, x: 0, y: roofLine - 22 };
  sign.x = x + Math.round((width - sign.w) / 2);
  for (const post of [sign.x + 8, sign.x + sign.w - 11]) fill(c, post, sign.y + 18, 3, 8, hex("mech"));
  fill(c, sign.x - 1, sign.y - 1, sign.w + 2, 22, hex("outline"));
  fill(c, sign.x, sign.y, sign.w, 20, hex("trim"));
  fill(c, sign.x + 2, sign.y + 2, sign.w - 4, 16, hex("outline"));
  write(c, name, sign.x + 16, sign.y + 3, lamp("glowHi"), 2);
  for (const star of [sign.x + 8, sign.x + sign.w - 9]) {
    fill(c, star, sign.y + 6, 1, 9, lamp("glow"));
    fill(c, star - 4, sign.y + 10, 9, 1, lamp("glow"));
    fill(c, star - 1, sign.y + 9, 3, 3, lamp("glowHi"));
  }
  for (let i = sign.x + 4; i < sign.x + sign.w - 4; i += 6) set(c, i, sign.y + 1, lamp("glowHi"));

  // The pylon: a mast, the name again and the hours.
  fill(c, 358, 168, 9, 76, hex("outline"));
  fill(c, 359, 168, 3, 75, hex("metal"));
  fill(c, 362, 168, 4, 75, hex("shadow"));
  for (let y = 224; y < 240; y += 5) fill(c, 359, y, 7, 1, hex("deep"));
  for (const tip of [[362, 165]] as const) fill(c, tip[0] - 1, tip[1], 3, 3, lamp("glowHi"));
  const board = (top: number, w: number, lines: [string, string][]) => {
    const left = 362 - Math.floor(w / 2), h = lines.length * 9 + 5;
    fill(c, left - 1, top - 1, w + 2, h + 2, hex("outline"));
    fill(c, left, top, w, h, hex("trim"));
    fill(c, left + 2, top + 2, w - 4, h - 4, hex("outline"));
    lines.forEach(([text, colour], i) => write(c, text, 362 - Math.floor(textWidth(text) / 2), top + 4 + i * 9, colour));
  };
  board(172, 34, [["STAR", lamp("glowHi")], ["STOP", lamp("glowHi")]]);
  board(198, 30, [["OPEN", lamp("glow")], ["26/7", hex("glassHi")]]);
  fill(c, 295, 212, textWidth("FUEL") + 8, 13, hex("outline"));
  fill(c, 296, 213, textWidth("FUEL") + 6, 11, hex("deep"));
  write(c, "FUEL", 299, 215, lamp("glowHi"));
  fill(c, 306, 225, 3, 12, hex("mech"));

  // Lamp posts, and the pool of light under each.
  for (const [lx, ly] of [[108, 300], [214, 262], [412, 300], [618, 280]] as const) {
    for (let j = -8; j <= 8; j++) for (let i = -18; i <= 18; i++) {
      const d = Math.hypot(i / 18, j / 8);
      if (d < 1) wash(c, lx + i, ly + j, lamp("glow"), 0.28 * (1 - d));
    }
    fill(c, lx - 1, ly - 28, 3, 29, hex("outline"));
    fill(c, lx, ly - 27, 1, 27, hex("metal"));
    fill(c, lx - 3, ly - 31, 7, 4, hex("outline"));
    fill(c, lx - 2, ly - 30, 5, 2, lamp("glowHi"));
  }

  // Whoever is parked, each throwing a shadow on the deck.
  for (const parked of layout.ships) {
    const ship = generatedSprite(parked.seed);
    const at = (i: number, j: number) => get(ship, parked.mirrored ? shipSize.width - 1 - i : i, j);
    for (let j = 0; j < shipSize.height; j++) for (let i = 0; i < shipSize.width; i++) {
      if (at(i, j)) wash(c, parked.x + i + 4, parked.y + j + 6, "101c24", 0.55);
    }
    for (let j = 0; j < shipSize.height; j++) for (let i = 0; i < shipSize.width; i++) {
      const colour = at(i, j);
      if (colour) set(c, parked.x + i, parked.y + j, colour);
    }
  }
  return c;
}
