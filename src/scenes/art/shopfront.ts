/**
 * A map shop: a space convenience store and its yard, stocked with what the shop sells (T282). Seen from above
 * at the station's angle, so the roofs show. Drawn like the station, at half the screen's size, from the
 * shop's seed. No Phaser here.
 */
import { portShields } from "../../content/modules/shields";
import { portThrusters } from "../../content/modules/thrusters";
import { startingReactors } from "../../content/modules/reactors";
import { startingWeapons } from "../../content/modules/weapons";
import { generatedSprite } from "./generatedShip";
import { installedSprite } from "./installedModule";
import { textWidth, write } from "./lettering";
import { canvas, get, set, type Pixels } from "./pixels";
import { noise } from "./scenery";
import { colours, sculptor, type Alloy, type Ink } from "./sculpt";
import { stationAlloy } from "./station";
import { block, containers, cylinder, figure, sign, stamp } from "./structures";

export const shopSize = { width: 640, height: 360 };
/** Where the player's ship is parked when it leaves: the middle of its picture, and how much it is enlarged. */
export const shopBerth = { x: 268, y: 298, scale: 2 };

const shipSize = { width: 76, height: 48 };
/** The row the store's front stands on, how tall its wall is and how deep its roof. */
const front = 272, wall = 40, roof = 56;

/** What the seed decides about this shop: how wide it is and who is parked outside. */
export function shopLayout(seed: number) {
  const random = noise(seed + 4099);
  for (let i = 0; i < 4; i++) random();
  const int = (low: number, high: number) => low + Math.floor(random() * (high - low + 1));
  const x = int(10, 14);
  const width = int(186, 194);
  // The first bay is always taken, so there is a ship to see beside the open shop.
  const bays = [[14, 276], [336, 264], [430, 264], [528, 264]] as const;
  const ships = bays.filter((_, i) => i === 0 || random() < 0.7)
    .map(([bx, by]) => ({ x: bx + int(-3, 3), y: by + int(-2, 1), seed: int(1, 2147483000), mirrored: random() < 0.5 }));
  return { x, width, door: int(2, 4), tank: int(12, 15), ships };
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

/** Takes a little colour and contrast out, so the yard sits behind the shop's panels (owner, T282). */
function soften(c: Pixels, grey: number): void {
  c.data.forEach((colour, at) => {
    if (!colour) return;
    const n = parseInt(colour, 16), parts = [n >> 16, (n >> 8) & 255, n & 255];
    const light = parts[0]! * 0.3 + parts[1]! * 0.55 + parts[2]! * 0.15;
    c.data[at] = parts.map(v => {
      const quiet = v + (light - v) * grey;
      return Math.round(quiet * 0.9 + 9).toString(16).padStart(2, "0");
    }).join("");
  });
}

/** A low pallet with one module of the game's own art lying on it. */
function part(c: Pixels, x: number, base: number, sprite: Pixels, alloy: Alloy): void {
  const w = sprite.width + 6;
  block(c, x, base, { w, h: 4, d: sprite.height + 4, alloy });
  for (let j = 0; j < sprite.height; j++) for (let i = 0; i < sprite.width; i++) {
    const colour = get(sprite, i, j);
    if (colour) set(c, x + 3 + i, base - 6 - sprite.height + j, colour);
  }
}

/** A squat crate of ammunition: shells showing on its lid. */
function ammoBox(c: Pixels, x: number, base: number, alloy: Alloy): void {
  block(c, x, base, { w: 16, h: 8, d: 8, alloy, stripe: true });
  for (let i = 0; i < 4; i++) {
    fill(c, x + 2 + i * 3, base - 14, 2, 5, colours("solar").mid.slice(1));
    fill(c, x + 2 + i * 3, base - 14, 2, 1, colours("solar").light.slice(1));
  }
}

/** A drone at rest: a round body, two arms and a lens. */
function drone(c: Pixels, x: number, y: number, alloy: Alloy): void {
  const k = colours(alloy);
  stamp(c, layer => {
    fill(layer, x - 6, y - 1, 13, 2, k.metal.slice(1));
    for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) if (i * i + j * j <= 11) set(layer, x + i, y + j, (j < -1 ? k.light : j > 1 ? k.shadow : k.mid).slice(1));
    fill(layer, x - 1, y - 1, 2, 2, k.glass.slice(1));
    for (const tip of [-7, 6]) fill(layer, x + tip, y - 2, 2, 4, k.shadow.slice(1));
  }, 2);
}

export function shopfront(seed: number): Pixels {
  const layout = shopLayout(seed);
  const random = noise(seed + 577);
  for (let i = 0; i < 4; i++) random();
  const alloy = stationAlloy(seed);
  const hex = (ink: Ink) => colours(alloy)[ink].slice(1);
  const lamp = (ink: Ink) => colours("solar")[ink].slice(1);
  const c = canvas(shopSize.width, shopSize.height);
  const { plate, girder, bake } = sculptor(shopSize.width, shopSize.height);
  const { x, width } = layout;

  // The yard: a deck on struts.
  for (let i = 24; i < 640; i += 74) girder(i, 340, i + 18, 366, 3, 2, alloy);
  plate(2, 190, 636, 158, 5, "mid", alloy, 9);
  plate(6, 194, 628, 150, 5, "mech", alloy, 7);
  for (let i = 44; i < 630; i += 40) plate(i, 194, 1, 150, 5, "deep", alloy);
  for (const y of [256, 312]) plate(6, y, 628, 1, 5, "deep", alloy);
  for (let i = 0; i < 30; i++) {
    const hx = 12 + Math.floor(random() * 610), hy = 204 + Math.floor(random() * 132);
    plate(hx, hy, 8, 4, 5, "deep", alloy);
    plate(hx + 1, hy + 1, 6, 1, 5, "shadow", alloy);
  }
  // Painted bays, open towards the front.
  for (const [bx, by] of [[10, 274], [228, 272], [334, 262], [428, 262], [526, 262]] as const) {
    plate(bx, by, 2, 54, 5, "trim", alloy);
    plate(bx + 80, by, 2, 54, 5, "trim", alloy);
    plate(bx, by, 14, 2, 5, "trim", alloy);
    plate(bx + 68, by, 14, 2, 5, "trim", alloy);
  }
  for (let i = 8; i < 628; i += 14) {
    plate(i, 338, 7, 4, 5, "trim", alloy);
    plate(i + 7, 338, 7, 4, 5, "outline", alloy);
  }
  bake(c);

  // The trade yard behind the bays, from the back: fuel tanks, goods, ship parts, ammunition and drones.
  cylinder(c, 232, 236, { r: layout.tank, h: 34, alloy, stripe: true, ladder: true });
  cylinder(c, 262, 248, { r: layout.tank - 3, h: 24, alloy, stripe: true });
  sign(c, 247, 196, { text: "FUEL", alloy: "solar", post: 4 });
  containers(c, 386, 244, ["copper", "glacial", "verdant"], 30);
  containers(c, 420, 250, ["harbor", "copper"], 30);
  containers(c, 452, 244, ["polar"], 30);
  sign(c, 430, 208, { text: "TRADE", alloy: "solar", post: 4 });
  block(c, 480, 252, { w: 92, h: 6, d: 46, alloy });
  const shelf: [Pixels, number, number][] = [
    [installedSprite(startingWeapons[0], 0, seed), 484, 224], [installedSprite(portShields[0]!, 0, seed), 516, 220],
    [installedSprite(startingReactors[0], 0, seed), 544, 228], [installedSprite(portThrusters[0]!, 0, seed), 494, 246],
    [installedSprite(startingWeapons[1]!, 0, seed), 534, 248],
  ];
  for (const [sprite, at, base] of shelf) part(c, at, base, sprite, alloy);
  sign(c, 526, 202, { text: "PARTS", alloy: "solar", post: 4 });
  for (const [at, base] of [[582, 226], [600, 226], [582, 244], [600, 244], [618, 236]] as const) ammoBox(c, at, base, "verdant");
  sign(c, 604, 208, { text: "AMMO", alloy: "solar", post: 4 });
  block(c, 290, 244, { w: 40, h: 6, d: 26, alloy });
  for (const [dx, dy] of [[300, 224], [318, 224], [300, 236], [318, 236]] as const) drone(c, dx, dy, "polar");
  sign(c, 310, 200, { text: "DRONES", alloy: "solar", post: 4 });

  // The store: a deep roof over a short wall.
  block(c, x, front, { w: width, h: wall, d: roof, alloy });
  const top = front - wall - roof;
  // Roof plant: two cooling units, a skylight over the shop floor and runs of duct.
  block(c, x + 8, top + 22, { w: 26, h: 7, d: 12, alloy });
  block(c, x + width - 36, top + 22, { w: 26, h: 7, d: 12, alloy });
  for (let n = 0; n < 4; n++) {
    const at = x + 16 + n * 22;
    fill(c, at - 1, top + 33, 18, 12, hex("shadow"));
    fill(c, at, top + 34, 16, 10, hex("glass"));
    fill(c, at, top + 34, 16, 2, hex("glassHi"));
    fill(c, at + 7, top + 34, 2, 10, hex("shadow"));
  }
  fill(c, x + width - 76, top + 36, 62, 4, hex("metal"));
  fill(c, x + width - 76, top + 36, 62, 1, hex("light"));
  fill(c, x + width - 76, top + 40, 62, 1, hex("deep"));
  cylinder(c, x + width - 22, front - wall - 8, { r: 6, h: 10, alloy });

  // The front: a lit shop floor behind glass, under a striped awning.
  const inner = { x: x + 3, y: front - wall + 2, w: width - 6 };
  fill(c, inner.x, inner.y, inner.w, wall - 4, hex("deep"));
  for (let i = 0; i < inner.w; i++) fill(c, inner.x + i, inner.y, 1, 6, hex(i % 12 < 6 ? "trim" : "accent"));
  fill(c, inner.x, inner.y, inner.w, 1, hex("light"));
  for (let i = 0; i < inner.w; i += 6) fill(c, inner.x + i + 1, inner.y + 6, 4, 1, hex("trim"));
  const glass = { y: inner.y + 8, h: wall - 16 };
  fill(c, inner.x + 2, glass.y, inner.w - 4, glass.h, lamp("trim"));
  fill(c, inner.x + 2, glass.y, inner.w - 4, 5, lamp("glow"));
  for (let i = inner.x + 8; i < inner.x + inner.w - 8; i += 16) fill(c, i, glass.y + 1, 7, 2, lamp("glowHi"));
  // Two shelves of goods in every bay of the window.
  const goods = [hex("accent"), hex("glass"), hex("deep"), hex("light"), lamp("accent")];
  for (const row of [glass.y + 12, glass.y + 21]) {
    fill(c, inner.x + 2, row, inner.w - 4, 2, hex("shadow"));
    for (let i = inner.x + 4; i < inner.x + inner.w - 6; i += 4) {
      if (random() < 0.18) continue;
      const tall = 3 + Math.floor(random() * 4);
      fill(c, i, row - tall, 3, tall, goods[Math.floor(random() * goods.length)]!);
      set(c, i, row - tall, hex("light"));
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
    wash(c, Math.round(inner.x + 8 + n * bay + 9 - j), glass.y + 1 + j, lamp("glowHi"), 0.45);
  }
  // Sliding doors, with the clerk behind them.
  const door = { x: Math.round(inner.x + 2 + layout.door * bay) + 2, w: Math.round(bay) - 2 };
  fill(c, door.x, glass.y, door.w, glass.h, lamp("glow"));
  fill(c, door.x + door.w / 2 - 5, glass.y + 10, 10, glass.h - 10, hex("mech"));
  fill(c, door.x + door.w / 2 - 3, glass.y + 5, 6, 6, hex("mech"));
  for (const eye of [-2, 1]) set(c, Math.round(door.x + door.w / 2 + eye), glass.y + 7, hex("glassHi"));
  fill(c, door.x + 1, glass.y + 19, door.w - 2, 3, hex("shadow"));
  fill(c, Math.round(door.x + door.w / 2), glass.y, 1, glass.h, hex("metal"));
  for (const side of [-3, 3]) fill(c, Math.round(door.x + door.w / 2 + side), glass.y + 14, 1, 6, hex("light"));
  fill(c, inner.x, glass.y + glass.h, inner.w, 4, hex("mech"));
  fill(c, inner.x, glass.y + glass.h, inner.w, 1, hex("metal"));
  // Light spilling onto the deck.
  for (let j = 0; j < 16; j++) for (let i = inner.x - j; i < inner.x + inner.w + j; i++) {
    wash(c, i, front + 1 + j, lamp("glow"), (0.34 - j * 0.019) * (Math.abs(i - door.x - door.w / 2) < door.w ? 1.25 : 0.8));
  }

  // The sign, standing on the roof.
  const name = "STAR STOP";
  const board = { w: textWidth(name, 2) + 32, x: 0, y: top + 2 };
  board.x = x + Math.round((width - board.w) / 2);
  for (const post of [board.x + 8, board.x + board.w - 11]) fill(c, post, board.y + 18, 3, 10, hex("mech"));
  fill(c, board.x - 1, board.y - 1, board.w + 2, 22, hex("deep"));
  fill(c, board.x, board.y, board.w, 20, hex("trim"));
  fill(c, board.x + 2, board.y + 2, board.w - 4, 16, "1b2530");
  write(c, name, board.x + 16, board.y + 3, lamp("glowHi"), 2);
  for (const star of [board.x + 8, board.x + board.w - 9]) {
    fill(c, star, board.y + 6, 1, 9, lamp("glow"));
    fill(c, star - 4, board.y + 10, 9, 1, lamp("glow"));
    fill(c, star - 1, board.y + 9, 3, 3, lamp("glowHi"));
  }

  // By the doors: a fuel pump with its hose, ammunition stacked for loading, freight and someone shopping.
  block(c, x + width - 66, front + 40, { w: 56, h: 4, d: 14, alloy });
  for (const at of [x + width - 60, x + width - 36]) {
    block(c, at, front + 34, { w: 14, h: 18, d: 6, alloy: "harbor", stripe: true });
    fill(c, at + 3, front + 19, 8, 5, lamp("glow"));
    fill(c, at + 3, front + 19, 8, 1, lamp("glowHi"));
    for (let j = 0; j < 12; j++) set(c, at + 15 + Math.round(Math.sin(j / 3)), front + 20 + j, hex("deep"));
  }
  sign(c, x + width - 2, front + 38, { text: "FUEL", alloy: "solar", post: 6 });
  ammoBox(c, x + 92, front + 22, "verdant");
  ammoBox(c, x + 110, front + 22, "verdant");
  ammoBox(c, x + 100, front + 38, "verdant");
  containers(c, x + 70, front + 44, ["copper"], 18);
  figure(c, x + 134, front + 34, "polar");

  // The pylon: a mast, the name again and the hours.
  fill(c, 358, 156, 9, 92, hex("deep"));
  fill(c, 359, 156, 3, 91, hex("metal"));
  fill(c, 362, 156, 4, 91, hex("shadow"));
  for (let y = 228; y < 248; y += 5) fill(c, 359, y, 7, 1, hex("deep"));
  fill(c, 361, 153, 3, 3, lamp("glowHi"));
  const panel = (at: number, w: number, lines: [string, string][]) => {
    const left = 362 - Math.floor(w / 2), h = lines.length * 9 + 5;
    fill(c, left - 1, at - 1, w + 2, h + 2, hex("deep"));
    fill(c, left, at, w, h, hex("trim"));
    fill(c, left + 2, at + 2, w - 4, h - 4, "1b2530");
    lines.forEach(([text, colour], i) => write(c, text, 362 - Math.floor(textWidth(text) / 2), at + 4 + i * 9, colour));
  };
  panel(160, 34, [["STAR", lamp("glowHi")], ["STOP", lamp("glowHi")]]);
  panel(186, 30, [["OPEN", lamp("glow")], ["26/7", hex("glassHi")]]);

  // Lamp posts, and the pool of light under each.
  for (const [lx, ly] of [[206, 332], [322, 300], [420, 330], [628, 326]] as const) {
    for (let j = -8; j <= 8; j++) for (let i = -18; i <= 18; i++) {
      const d = Math.hypot(i / 18, j / 8);
      if (d < 1) wash(c, lx + i, ly + j, lamp("glow"), 0.22 * (1 - d));
    }
    fill(c, lx - 1, ly - 28, 3, 29, hex("deep"));
    fill(c, lx, ly - 27, 1, 27, hex("metal"));
    fill(c, lx - 3, ly - 31, 7, 4, hex("deep"));
    fill(c, lx - 2, ly - 30, 5, 2, lamp("glowHi"));
  }
  soften(c, 0.22);

  // Whoever is parked, each throwing a shadow on the deck.
  for (const parked of layout.ships) {
    // A copy: the generator keeps its own, which must not fade with each drawing.
    const drawn = generatedSprite(parked.seed);
    const ship = { ...drawn, data: [...drawn.data] };
    soften(ship, 0.18);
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
