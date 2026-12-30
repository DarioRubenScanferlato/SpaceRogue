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
import { colours, sculptor, type Ink } from "./sculpt";
import { stationAlloy } from "./station";
import { block, containers, cylinder, figure, sign, soften } from "./structures";
import { ammoBox, drone, fuelPump, partPallet } from "./yard";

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
    const lean = bx < shopBerth.x ? 1 : -1;
    const offset = Math.round(27 * 0.26) * lean;
    for (let j = 0; j < 54; j++) {
      const dx = Math.round(j * 0.26) * lean - offset;
      for (const edge of [bx, bx + 80]) plate(edge + dx, by + j, 2, 1, 5, "trim", alloy);
    }
    plate(bx - offset, by, 14, 2, 5, "trim", alloy);
    plate(bx + 68 - offset, by, 14, 2, 5, "trim", alloy);
  }
  for (let i = 8; i < 628; i += 14) {
    plate(i, 338, 7, 4, 5, "trim", alloy);
    plate(i + 7, 338, 7, 4, 5, "outline", alloy);
  }
  bake(c);

  // Follow the rear of the dock with a service building. The loading apron
  // projects beyond its doors, with ramps down to the different berths.
  block(c, 207, 217, { w: 138, d: 32, h: 21, alloy, windows: true });
  block(c, 374, 211, { w: 254, d: 32, h: 29, alloy, stripe: true });
  // Roof vents and sawtooth skylights above the workshop doors.
  for (const [left, base] of [[266, 187], [508, 174], [583, 174]] as const) {
    block(c, left, base, { w: 25, d: 13, h: 6, alloy, bare: true });
    for (let i = 3; i < 22; i += 3) fill(c, left + i, base - 16, 2, 8, hex("mech"));
    for (let i = 0; i < 3; i++) {
      const at = left - 36 + i * 11;
      fill(c, at, base - 12, 10, 11, hex("deep"));
      fill(c, at + 1, base - 12, 8, 8, hex("glass"));
      fill(c, at + 1, base - 12, 8, 2, hex("glassHi"));
    }
  }
  for (const [left, width] of [[386, 70], [489, 74], [580, 37]] as const) {
    fill(c, left, 184, width, 27, hex("deep"));
    for (let dy = 0; dy < 13; dy += 3) {
      fill(c, left + 2, 184 + dy, width - 4, 2, hex("shadow"));
    }
    fill(c, left + 3, 197, width - 6, 1, lamp("glow"));
    for (const edge of [left, left + width - 3]) fill(c, edge, 187, 3, 24, hex("trim"));
  }

  // The leading edge steps around the freight stacks. Shade the vertical
  // face separately so that the platform has height even on a dark deck.
  for (let i = 208; i < 632; i++) {
    const lip = 252 - Math.max(0, 16 - Math.floor(Math.abs(i - 416) / 4))
      - Math.max(0, i - 612) - Math.max(0, 228 - i);
    fill(c, i, 210, 1, lip - 210, hex(i % 23 ? "shadow" : "mech"));
    fill(c, i, lip, 1, 10, hex("deep"));
    fill(c, i, lip, 1, 1, hex("light"));
    fill(c, i, lip + 1, 1, 3, hex(i % 13 < 2 ? "mech" : "mid"));
    if (i % 19 < 4) fill(c, i, lip + 4, 1, 2, lamp("glow"));
  }
  for (const [start, base, lean] of [[278, 246, 1], [391, 230, -1], [466, 239, -1], [594, 241, 1]] as const) {
    for (let j = 0; j < 24; j++) {
      const at = start + Math.round(j * lean * 0.65);
      fill(c, at, base + j, 26, 1, hex(j % 4 ? "mech" : "mid"));
      for (const edge of [at, at + 23]) {
        fill(c, edge, base + j, 3, 1, hex("deep"));
        fill(c, edge, base + j, 2, 1, j % 8 < 4 ? lamp("trim") : hex("mid"));
      }
    }
  }

  // A transfer track runs from the pump aisle to the freight ramp.
  for (let j = 0; j < 42; j++) {
    const at = 306 + Math.round(j * 1.65);
    fill(c, at, 296 - j, 16, 1, hex("deep"));
    fill(c, at + 2, 296 - j, 12, 1, hex("shadow"));
    if (j % 9 < 4) fill(c, at + 7, 296 - j, 3, 1, hex("trim"));
  }

  // Fuel lines turn out from the tanks and run to the pumps beside the shop.
  for (const offset of [0, 6]) {
    for (let dy = 0; dy < 61; dy++) {
      const at = 217 + offset - Math.round(Math.max(0, dy - 31) * 0.96);
      fill(c, at, 234 + dy, 6, 1, hex("deep"));
      fill(c, at + 1, 234 + dy, 3, 1, dy % 13 < 2 ? lamp("trim") : hex("mid"));
      set(c, at + 1, 234 + dy, hex("light"));
    }
  }
  cylinder(c, 233, 232, { r: layout.tank, h: 34, alloy, stripe: true, ladder: true });
  cylinder(c, 257, 246, { r: layout.tank - 3, h: 24, alloy, stripe: true });
  block(c, 292, 241, { w: 46, h: 6, d: 28, alloy, bare: true });
  for (const [dx, dy] of [[309, 215], [327, 215], [301, 229], [319, 229]] as const) drone(c, dx, dy, "polar");
  figure(c, 288, 245, "polar");

  // A loading crane cantilevers over the freight. Its two cables end at
  // opposite corners of the container being unloaded.
  const hook = 403 + Math.floor(random() * 12);
  block(c, 453, 233, { w: 24, h: 13, d: 18, alloy, stripe: true });
  for (let j = 0; j < 52; j++) {
    const at = 461 - Math.floor(j / 4);
    fill(c, at, 207 - j, 10, 1, hex("deep"));
    fill(c, at + 1, 207 - j, 6, 1, lamp(j % 12 < 2 ? "shadow" : "trim"));
    set(c, at + 1, 207 - j, lamp("light"));
  }
  for (let i = hook - 14; i < 473; i++) {
    const y = 154 + Math.floor((i - 460) / 3);
    fill(c, i, y, 1, 9, hex("deep"));
    fill(c, i, y, 1, 2, lamp("light"));
    fill(c, i, y + 6, 1, 2, lamp("trim"));
    set(c, i, y + 2 + Math.abs(i % 8 - 4), lamp("trim"));
  }
  fill(c, hook - 14, 154 + Math.floor((hook - 474) / 3), 3, 2, lamp("glowHi"));
  for (const i of [hook - 10, hook + 10]) {
    const y = 162 + Math.floor((i - 460) / 3);
    fill(c, i, y, 1, 190 - y, hex("metal"));
  }
  containers(c, hook - 14, 204, ["copper"], 28);
  containers(c, 423, 230, ["harbor", "copper"], 26);
  containers(c, 386, 225, ["glacial"], 26);
  containers(c, 408, 237, ["verdant"], 24);
  figure(c, 449, 238, "solar");
  block(c, 480, 252, { w: 92, h: 6, d: 46, alloy, bare: true });
  const shelf: [Pixels, number, number][] = [
    [installedSprite(startingWeapons[0], 0, seed), 484, 224], [installedSprite(portShields[0]!, 0, seed), 516, 220],
    [installedSprite(startingReactors[0], 0, seed), 544, 228], [installedSprite(portThrusters[0]!, 0, seed), 494, 246],
    [installedSprite(startingWeapons[1]!, 0, seed), 534, 248],
  ];
  for (const [sprite, at, base] of shelf) partPallet(c, at, base, sprite, alloy);
  for (const [at, base] of [[580, 218], [598, 218], [576, 236], [594, 236], [613, 227]] as const) ammoBox(c, at, base, "verdant");
  figure(c, 574, 246, "polar");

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
  block(c, x + width - 66, front + 40, { w: 56, h: 4, d: 14, alloy, bare: true });
  for (const at of [x + width - 60, x + width - 36]) fuelPump(c, at, front + 34, "harbor");
  sign(c, x + width - 2, front + 38, { text: "FUEL", alloy: "solar", post: 6 });
  block(c, x + 86, front + 44, { w: 46, h: 4, d: 36, alloy, bare: true });
  ammoBox(c, x + 92, front + 22, "verdant");
  ammoBox(c, x + 110, front + 19, "verdant");
  ammoBox(c, x + 100, front + 38, "verdant");
  containers(c, x + 70, front + 44, ["copper"], 18);
  figure(c, x + 134, front + 34, "polar");

  // The pylon: a mast, the name again and the hours.
  block(c, 352, 253, { w: 21, h: 5, d: 12, alloy, bare: true });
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
