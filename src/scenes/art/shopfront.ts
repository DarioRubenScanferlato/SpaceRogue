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
import { along, beam, line, oblong, plus, ramp, slab, slant, type Point } from "./ground";
import { installedSprite } from "./installedModule";
import { canvas, get, set, type Pixels } from "./pixels";
import { noise } from "./scenery";
import { tone } from "./relief";
import { colours, type Alloy, type Ink } from "./sculpt";
import { stationAlloy } from "./station";
import { block, cylinder, figure, soften } from "./structures";
import { ammoBox, drone, fuelPump, partPallet } from "./yard";

export const shopSize = { width: 640, height: 360 };
/** Where the player's ship is parked when it leaves: the middle of its picture, and how much it is enlarged. */
export const shopBerth = { x: 268, y: 298, scale: 2 };

const shipSize = { width: 76, height: 48 };
/** The row the store's front stands on, how tall its wall is and how deep its roof. */
const front = 272, wall = 40, roof = 56;

/** Where ships park: the left and top of each one's picture. The player has the berth between the first two. */
const bays = [[14, 276], [336, 284], [430, 286], [532, 284]] as const;

/** What the seed decides about this shop: how wide it is and who is parked outside. */
export function shopLayout(seed: number) {
  const random = noise(seed + 4099);
  for (let i = 0; i < 4; i++) random();
  const int = (low: number, high: number) => low + Math.floor(random() * (high - low + 1));
  const x = int(10, 14);
  const width = int(186, 194);
  // The first bay is always taken, so there is a ship to see beside the open shop.
  const ships = bays.filter((_, i) => i === 0 || random() < 0.7)
    .map(([bx, by]) => ({ x: bx + int(-3, 3), y: by + int(-2, 1), seed: int(1, 2147483000), mirrored: random() < 0.5 }));
  return { x, width, door: int(2, 4), tank: int(12, 15), ships };
}

const fill = (c: Pixels, x: number, y: number, w: number, h: number, colour: string) => {
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(c, x + i, y + j, colour);
};

/** From 0, black, to 255. */
function brightness(colour: string): number {
  const n = parseInt(colour, 16);
  return (n >> 16) * 0.3 + ((n >> 8) & 255) * 0.55 + (n & 255) * 0.15;
}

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

/** Behind a lit sign. */
const board = "2b3a48";
/** A five-pointed star, `r` from its middle to a point. */
function star(x: number, y: number, r: number): boolean {
  const turn = Math.PI * 2 / 5, from = Math.atan2(x, -y);
  const off = Math.abs(((from % turn) + turn * 1.5) % turn - turn / 2), far = Math.hypot(x, y);
  // Between a point and the notch beside it, the edge is a straight line.
  const notch = r * 0.42, nx = Math.sin(turn / 2) * notch, ny = Math.cos(turn / 2) * notch;
  const px = Math.sin(off) * far, py = Math.cos(off) * far;
  return (py - r) * nx <= (ny - r) * px;
}

/** The name in thick strokes, ten by eleven. */
const letters: Record<string, string[]> = {
  S: ["0111111110", "1111111111", "1110000000", "1110000000", "1111111110", "0111111111", "0000000111", "0000000111", "1111111111", "0111111110"],
  T: ["1111111111", "1111111111", "0001111000", "0001111000", "0001111000", "0001111000", "0001111000", "0001111000", "0001111000", "0001111000"],
  A: ["0011111100", "0111111110", "1110000111", "1110000111", "1111111111", "1111111111", "1110000111", "1110000111", "1110000111", "1110000111"],
  R: ["1111111110", "1111111111", "1110000111", "1110000111", "1111111110", "1111111100", "1110011100", "1110001110", "1110000111", "1110000111"],
  O: ["0111111110", "1111111111", "1110000111", "1110000111", "1110000111", "1110000111", "1110000111", "1110000111", "1111111111", "0111111110"],
  P: ["1111111110", "1111111111", "1110000111", "1110000111", "1111111111", "1111111110", "1110000000", "1110000000", "1110000000", "1110000000"],
};
/** STAR STOP with a star between, standing a little off the sign: lit tops, and a shadow to the lower right. */
function nameSign(c: Pixels, middle: number, top: number, hex: (ink: Ink) => string): void {
  const name = "STAR*STOP", step = 13, left = middle - Math.floor((name.length * step - 3) / 2);
  const solid = (x: number, y: number) => {
    if (x < 0 || y < 0 || y >= 10) return false;
    const letter = name[Math.floor(x / step)], i = x % step;
    if (!letter || i > 9) return false;
    return letter === "*" ? star(i - 4.5, y - 5, 5.6) : letters[letter]![y]![i] === "1";
  };
  const each = (paint: (x: number, y: number) => void) => {
    for (let y = -1; y < 13; y++) for (let x = 0; x < name.length * step + 2; x++) paint(x, y);
  };
  each((x, y) => { if (solid(x - 1, y - 1) || solid(x - 2, y - 2)) set(c, left + x, top + y, hex("outline")); });
  each((x, y) => {
    if (solid(x, y)) set(c, left + x, top + y, y >= 8 ? hex("light") : colours("solar").light.slice(1));
    else if (solid(x, y + 1)) set(c, left + x, top + y, "ffffff");
  });
}

export function shopfront(seed: number): Pixels {
  const layout = shopLayout(seed);
  const random = noise(seed + 577);
  for (let i = 0; i < 4; i++) random();
  const alloy = stationAlloy(seed);
  const hex = (ink: Ink) => colours(alloy)[ink].slice(1);
  const lamp = (ink: Ink) => colours("solar")[ink].slice(1);
  const c = canvas(shopSize.width, shopSize.height);
  const { x, width } = layout;

  // The yard: a deck on struts, its near corners cut off.
  for (let i = 30; i < 620; i += 58) {
    fill(c, i, 344, 5, 16, hex("deep"));
    fill(c, i, 344, 1, 16, hex("mid"));
  }
  // Markings on the deck. A livery with near-black trim marks its bays in plain metal, or they'd be lost.
  const marking = brightness(hex("trim")) < 60 ? hex("mid") : hex("trim");
  const edgeOfYard: Point[] = [[2, 188], [638, 188], [638, 326], [602, 344], [38, 344], [2, 326]];
  slab(c, {
    corners: edgeOfYard, h: 0, alloy, top: "mech", shadow: 0,
    more: layer => {
      // The near wall hangs below the deck.
      for (let i = 2; i < 638; i++) {
        const lip = 326 + Math.min(18, Math.floor(Math.min(i - 2, 637 - i) / 2));
        fill(layer, i, lip, 1, 7, i < 38 ? tone(hex("mid"), 1.2) : hex(i < 602 ? "mid" : "shadow"));
        fill(layer, i, lip, 1, 1, hex("light"));
        fill(layer, i, lip + 6, 1, 1, hex("deep"));
        if (i % 24 < 2) fill(layer, i, lip + 2, 1, 2, lamp("glowHi"));
        // A painted warning along the edge, its bars at the yard's slant.
        if (i >= 42 && i < 598) for (let j = 0; j < 4; j++) if ((i + j * 2) % 16 < 8) set(layer, i, lip - 7 + j, marking);
      }
    },
  });
  const plating = hex("deep");
  for (let i = 42; i < 630; i += 40) fill(c, i, 192, 1, 144, plating);
  for (const y of [228, 264, 300]) fill(c, 4, y, 632, 1, plating);
  for (let i = 0; i < 30; i++) {
    const hx = 12 + Math.floor(random() * 610), hy = 204 + Math.floor(random() * 118);
    fill(c, hx, hy, 8, 3, plating);
    fill(c, hx + 1, hy + 1, 6, 1, hex("shadow"));
  }
  // A bay is marked at its corners, square with the ship that stands in it.
  for (const { x: bx, y: by } of [{ x: 14, y: 276 }, { x: shopBerth.x - 38, y: shopBerth.y - 24 }, ...bays.slice(1).map(([bx, by]) => ({ x: bx, y: by }))]) {
    for (const [cx, cy, right, low] of [[bx - 5, by, 1, 1], [bx + 80, by, -1, 1], [bx - 5, by + 47, 1, -1], [bx + 80, by + 47, -1, -1]] as const) {
      fill(c, right > 0 ? cx : cx - 9, cy, 10, 2, marking);
      fill(c, cx - (right > 0 ? 0 : 1), low > 0 ? cy : cy - 6, 2, 8, marking);
    }
  }

  // The service buildings along the back, with workshop doors.
  block(c, 207, 217, { w: 138, d: 32, h: 21, alloy, windows: true });
  block(c, 374, 211, { w: 254, d: 32, h: 29, alloy, stripe: true });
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
  for (const [left, wide] of [[386, 70], [489, 74], [580, 37]] as const) {
    fill(c, left, 184, wide, 27, hex("deep"));
    for (let dy = 0; dy < 13; dy += 3) fill(c, left + 2, 184 + dy, wide - 4, 2, hex("shadow"));
    fill(c, left + 3, 197, wide - 6, 1, lamp("glow"));
    for (const edge of [left, left + wide - 3]) fill(c, edge, 187, 3, 24, hex("trim"));
  }

  // The loading dock: a raised apron that steps forward for the freight, its corners cut at the yard's slant.
  const dock = 9;
  slab(c, {
    corners: [[208, 217], [632, 217], [632, 246], [588, 268], [380, 268], [332, 244], [208, 244]], h: dock, alloy, top: "shadow",
    wall: (across, down, facing) =>
      down > 1 && down < dock - 1 && across % 12 === 0 ? hex(facing === "right" ? "deep" : "shadow")
        : down === 4 && across % 12 > 4 && across % 12 < 8 ? lamp("glow") : null,
  });
  for (let i = 232; i < 630; i += 24) line(c, [i, 210], [i, Math.min(234, 234 + Math.max(0, (i - 332) / 2)) - (i > 590 ? (i - 588) / 2 - 20 : 0)], hex("mech"));
  // Ramps leave each edge square on.
  const way = { d: 21, h: dock, alloy, mark: lamp("trim") };
  ramp(c, [510, 268], 0, { ...way, w: 18 });
  ramp(c, [346, 251], slant, { ...way, w: 24 });

  cylinder(c, 231, 226, { r: layout.tank, h: 34, alloy, stripe: true, ladder: true });
  cylinder(c, 256, 234, { r: layout.tank - 3, h: 24, alloy, stripe: true });
  block(c, 280, 232, { w: 46, h: 5, d: 28, alloy, bare: true });
  for (const [dx, dy] of [[297, 207], [315, 207], [289, 219], [307, 219]] as const) drone(c, dx, dy, "polar");
  figure(c, 274, 233, "polar");
  // The pylon stands at the yard's slant, facing the lot: a star in a lit box.
  slab(c, { corners: oblong([351, 224], slant, 18, 14), h: 4, alloy });
  slab(c, { corners: oblong([356, 226], slant, 6, 6), h: 40, up: 4, alloy: "ferric", top: "shadow", wall: (_, down, facing) => down % 9 === 0 ? null : colours("ferric")[facing === "left" ? "mid" : "deep"].slice(1) });
  slab(c, {
    corners: oblong([341, 217], slant, 40, 8), h: 30, up: 36, alloy, top: "trim",
    wall: (across, down, facing, wide) => facing !== "left" ? null
      : across < 2 || down < 2 || across >= wide - 2 || down >= 28 ? hex("trim")
        : star(across - wide / 2 + 0.5, down - 14.5, 11) ? lamp("glow") : board,
  });

  // Freight at the yard's slant, under the crane that swings it.
  const freight = (at: Point, up: number, box: Alloy, w = 28, degrees = slant) => {
    const paint = (name: Ink) => colours(box)[name].slice(1);
    slab(c, {
      corners: oblong(at, degrees, w, 13), h: 11, up, alloy: box,
      wall: (across, down, facing) => down === 0 || down === 10 ? null
        : facing === "right" ? paint(across === 5 ? "deep" : down === 5 ? "light" : "mid") : across % 3 === 2 ? paint("shadow") : null,
    });
  };
  freight([394, 209], 0, "harbor");
  freight([425, 223], 0, "copper");
  freight([386, 229], 0, "glacial", 24);

  // The crane: a jib along the slant, level, with its load hanging plumb below the tip.
  const mast: Point = [462, 236], reach = 58 + Math.floor(random() * 12), high = 62;
  const tip = plus(mast, along(180 + slant, reach)), tail = plus(mast, along(slant, 18));
  block(c, 451, 243, { w: 22, h: 8, d: 14, alloy, stripe: true });
  slab(c, {
    corners: oblong([458, 230], 0, 9, 7), h: high - 8, up: 8, alloy: "solar", top: "mid",
    wall: (across, down) => across > 0 && across < 8 && (across === down % 14 || across === 14 - down % 14) ? lamp("deep") : null,
  });
  // The load, square under the tip, and the slings that carry it.
  const load = plus(tip, along(slant, -14)), slung = 30;
  freight([load[0] + 4, load[1] - 5], slung, "verdant");
  for (const end of [-10, 10]) line(c, plus(tip, [0, -high]), plus(tip, plus(along(slant, end), [0, -slung - 11])), hex("light"));
  beam(c, [tip, tail], {
    width: 6, h: 6, up: high, alloy: "solar",
    wall: (across, down) => down > 0 && down < 5 && Math.abs(across % 8 - 4) !== down ? lamp("deep") : null,
  });
  figure(c, 480, 246, "solar");

  // Ship parts laid out for sale, and ammunition by the far door.
  block(c, 486, 248, { w: 92, h: 6, d: 44, alloy, bare: true });
  const shelf: [Pixels, number, number][] = [
    [installedSprite(startingWeapons[0], 0, seed), 490, 222], [installedSprite(portShields[0]!, 0, seed), 522, 218],
    [installedSprite(startingReactors[0], 0, seed), 550, 226], [installedSprite(portThrusters[0]!, 0, seed), 500, 243],
    [installedSprite(startingWeapons[1]!, 0, seed), 540, 245],
  ];
  for (const [sprite, at, base] of shelf) partPallet(c, at, base, sprite, alloy);
  for (const [at, base] of [[588, 218], [606, 218], [584, 235], [602, 233]] as const) ammoBox(c, at, base, "verdant");
  figure(c, 582, 250, "polar");

  // The store: a deep roof over a short wall.
  block(c, x, front, { w: width, h: wall, d: roof, alloy });
  const top = front - wall - roof;
  // Roof plant: two cooling units, a skylight over the shop floor and runs of duct.
  block(c, x + 8, top + 24, { w: 26, h: 7, d: 12, alloy });
  block(c, x + width - 36, top + 24, { w: 26, h: 7, d: 12, alloy });
  for (let n = 0; n < 4; n++) {
    const at = x + 48 + n * 22;
    fill(c, at - 1, top + 9, 18, 13, hex("shadow"));
    fill(c, at, top + 10, 16, 10, hex("glass"));
    fill(c, at, top + 10, 16, 2, hex("glassHi"));
    fill(c, at + 7, top + 10, 2, 10, hex("shadow"));
  }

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
  for (let j = 0; j < 16; j++) for (let i = inner.x; i < inner.x + inner.w; i++) {
    const end = Math.min(1, Math.min(i - inner.x, inner.x + inner.w - i) / 24);
    wash(c, i, front + 1 + j, lamp("glow"), (0.34 - j * 0.019) * end * (Math.abs(i - door.x - door.w / 2) < door.w ? 1.25 : 0.8));
  }

  // The sign: a box along the front edge of the roof, its lid showing, with letters standing off the face.
  const tall = 20, lid = 5, face = front - wall - tall;
  fill(c, x - 1, face - lid - 1, width + 2, tall + lid + 2, hex("outline"));
  fill(c, x, face - lid, width, lid, hex("metal"));
  fill(c, x, face - lid, width, 1, hex("light"));
  // The board takes the livery's trim, or its dark metal with bands of a trim too pale for the letters to show on.
  const trim = hex("trim"), pale = brightness(trim) > 110;
  fill(c, x, face, width, tall, pale ? hex("deep") : trim);
  if (pale) for (const at of [2, tall - 3]) fill(c, x, face + at, width, 1, trim);
  fill(c, x, face, width, 1, hex("light"));
  fill(c, x, face + tall - 2, width, 2, hex("deep"));
  nameSign(c, x + Math.round(width / 2), face + 4, hex);

  // Twin fuel lines from the tanks, round the corner of the store to the pump island. They turn with the yard
  // and keep their spacing.
  for (const side of [0, 1]) {
    const route: Point[] = [[212 + side * 7, 246], [212 + side * 7, 284 + side * 2.8], [190, 295 + side * 6.3]];
    beam(c, route, { width: 5, h: 2, alloy, top: "mid", shadow: 1 });
    for (const y of [252, 270]) fill(c, 210 + side * 7, y, 5, 2, lamp("trim"));
  }
  // By the doors: fuel pumps with their hoses, ammunition stacked for loading and someone shopping.
  block(c, x + width - 66, front + 40, { w: 56, h: 4, d: 14, alloy, bare: true });
  for (const at of [x + width - 60, x + width - 36]) fuelPump(c, at, front + 34, "harbor");
  block(c, x + 86, front + 44, { w: 46, h: 4, d: 36, alloy, bare: true });
  ammoBox(c, x + 92, front + 22, "verdant");
  ammoBox(c, x + 110, front + 19, "verdant");
  ammoBox(c, x + 100, front + 38, "verdant");
  figure(c, x + 134, front + 34, "polar");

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
