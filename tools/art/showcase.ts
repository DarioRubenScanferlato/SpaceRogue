/**
 * Proposals drawn with the art style's scenery helpers (T286): objects, a station with more on it, a city and two
 * event pictures redrawn. Nothing here is in the game. `OUT=<folder> node tools/art/render.mjs tools/art/showcase.ts`
 */
import { background } from "../../src/scenes/art/backgrounds";
import { eventPicture } from "../../src/scenes/art/eventArt";
import { generatedSprite } from "../../src/scenes/art/generatedShip";
import { write } from "../../src/scenes/art/lettering";
import { canvas, get, outline, paste, set, type Pixels } from "../../src/scenes/art/pixels";
import { ink, lamp, tone } from "../../src/scenes/art/relief";
import { noise } from "../../src/scenes/art/scenery";
import { station, stationAlloy } from "../../src/scenes/art/station";
import { block, containers, cylinder, dish, dome, figure, mast, platform, pylon, sign, soften, stamp } from "../../src/scenes/art/structures";
import { ammoBox, drone, fuelPump, partPallet } from "../../src/scenes/art/yard";
import { installedSprite } from "../../src/scenes/art/installedModule";
import { startingReactors } from "../../src/content/modules/reactors";
import { portShields } from "../../src/content/modules/shields";
import { portThrusters } from "../../src/content/modules/thrusters";
import { startingWeapons } from "../../src/content/modules/weapons";
import type { Module } from "../../src/game/ship";
import type { Alloy } from "../../src/scenes/art/sculpt";
import { writePng } from "./png";

const enlarge = (c: Pixels, k: number): Pixels => {
  const big = canvas(c.width * k, c.height * k);
  big.data = big.data.map((_, at) => c.data[Math.floor(at / big.width / k) * c.width + Math.floor((at % big.width) / k)]!);
  return big;
};

/** A cut of the game's sky, so proposals are judged against what they would stand on. */
function sky(width: number, height: number, seed = 58, left = 0, top = 0): Pixels {
  const full = background("event", seed);
  const out = canvas(width, height, "0b1626");
  paste(out, full, -left, -top);
  return out;
}

function ship(c: Pixels, x: number, y: number, seed: number, left = false): void {
  const art = generatedSprite(seed);
  const image = canvas(art.width, art.height);
  image.data = image.data.map((_, at) => art.data[left ? at - (at % art.width) + art.width - 1 - (at % art.width) : at]!);
  paste(c, image, x - Math.floor(art.width / 2), y - Math.floor(art.height / 2));
}

function objects(): Pixels {
  const c = canvas(424, 240);
  platform(c, 8, 82, { w: 408, d: 18, alloy: "ferric" });
  platform(c, 8, 194, { w: 408, d: 18, alloy: "ferric" });
  const top = 96, bottom = 208;

  // 1, a control tower: a drum, a glazed cab and a mast.
  cylinder(c, 40, top, { r: 9, h: 40, alloy: "harbor", windows: true });
  block(c, 24, top - 41, { w: 32, h: 11, d: 7, alloy: "harbor", windows: true, stripe: true });
  mast(c, 40, top - 57, { h: 18, alloy: "harbor" });
  // 2, fuel tanks on one manifold.
  for (const [x, h] of [[94, 26], [116, 34], [138, 22]] as const) cylinder(c, x, top, { r: 9, h, alloy: "copper", stripe: true, ladder: true });
  block(c, 88, top + 2, { w: 58, h: 4, d: 2, alloy: "copper" });
  // 3, a relay: mast and dish.
  block(c, 166, top, { w: 30, h: 10, alloy: "polar", windows: true });
  dish(c, 176, top - 17, { r: 11, alloy: "polar" });
  mast(c, 191, top - 16, { h: 34, alloy: "polar" });
  // 4, a habitat dome, 5, a greenhouse.
  dome(c, 250, top, { r: 26, alloy: "molten" });
  dome(c, 330, top, { r: 24, alloy: "verdant", glazed: true });
  block(c, 356, top, { w: 26, h: 12, alloy: "verdant", windows: true });
  figure(c, 390, top, "verdant");

  // 6, a tower block.
  block(c, 22, bottom, { w: 38, h: 62, d: 12, alloy: "abyssal", windows: true, stripe: true, door: true });
  block(c, 30, bottom - 68, { w: 18, h: 9, d: 7, alloy: "abyssal", windows: true });
  mast(c, 36, bottom - 82, { h: 12, alloy: "abyssal" });
  // 7, a hoarding.
  block(c, 84, bottom, { w: 66, h: 14, alloy: "obsidian", door: true });
  sign(c, 117, bottom - 18, { text: "BIG NOODLE", alloy: "obsidian", post: 20 });
  // 8, a freight stack.
  containers(c, 170, bottom, ["ferric", "solar", "harbor"]);
  containers(c, 196, bottom, ["glacial", "copper"]);
  figure(c, 228, bottom, "solar");
  // 9, a gantry crane over a load.
  stamp(c, layer => {
    for (const x of [254, 322]) for (let y = bottom - 48; y < bottom; y++) {
      set(layer, x, y, ink("ferric", "light"));
      set(layer, x + 4, y, ink("ferric", "shadow"));
      set(layer, x + Math.abs((y % 8) - 4), y, ink("ferric", "mid"));
    }
    for (let x = 250; x < 332; x++) {
      for (const [dy, name] of [[0, "light"], [1, "metal"], [5, "shadow"], [6, "deep"]] as const) set(layer, x, bottom - 54 + dy, ink("ferric", name));
      set(layer, x, bottom - 52 + Math.abs((x % 8) - 4) - 1, ink("ferric", "mid"));
    }
    for (let y = bottom - 47; y < bottom - 24; y++) set(layer, 292, y, ink("ferric", "mech"));
  });
  containers(c, 282, bottom - 14, ["molten"], 22);
  lamp(c, 292, bottom - 57, "ferric");
  // 10, a kiosk with its sign and a customer.
  block(c, 350, bottom, { w: 36, h: 18, d: 9, alloy: "candy", windows: true, stripe: true });
  sign(c, 368, bottom - 27, { text: "SNACKS", alloy: "candy", post: 3 });
  figure(c, 398, bottom, "candy");

  [[36, top], [110, top], [178, top], [246, top], [324, top], [38, bottom], [114, bottom], [190, bottom], [288, bottom], [362, bottom]].forEach(([x, y], n) => {
    write(c, String(n + 1), x!, y! + 12, "fffbe0");
  });
  soften(c, 0.22);
  return c;
}

/**
 * The compact station as it is, and with a control tower, a dish, tanks and a mart quay below it in its own
 * alloy: fuel pumps, ammunition, trade containers, ship parts and drones (owner, T286).
 */
function stations(seed: number): { before: Pixels; after: Pixels } {
  const before = station(seed);
  const alloy = stationAlloy(seed);
  const after = canvas(before.width, before.height + 98);
  platform(after, 16, 176, { w: 286, d: 90, alloy });
  // A covered way from the station down to the quay.
  block(after, 148, 184, { w: 18, h: 6, d: 34, alloy });
  paste(after, before, 0, 0);
  const plain = [...after.data];
  cylinder(after, 150, 62, { r: 7, h: 28, alloy, windows: true });
  block(after, 138, 33, { w: 24, h: 8, d: 12, alloy, windows: true, stripe: true });
  mast(after, 150, 16, { h: 13, alloy });
  dish(after, 222, 86, { r: 12, alloy });
  // Back of the quay: tanks, containers and the parts deck.
  for (const [x, h] of [[34, 22], [50, 28]] as const) cylinder(after, x, 204, { r: 7, h, alloy, stripe: true, ladder: true });
  containers(after, 66, 204, ["copper", "glacial"], 26);
  containers(after, 94, 206, ["harbor"], 26);
  block(after, 186, 214, { w: 66, h: 4, d: 30, alloy, bare: true });
  [[startingWeapons[0], 190, 196], [portShields[0]!, 218, 194], [startingReactors[0], 232, 212], [portThrusters[0]!, 196, 212]].forEach(([module, x, base]) =>
    partPallet(after, x as number, base as number, installedSprite(module as Module, 0, seed), alloy));
  for (const [x, base] of [[264, 198], [282, 198], [264, 214], [282, 214]] as const) ammoBox(after, x, base, "verdant");
  // Front: pumps with a ship filling up, and drones on their rack.
  for (const x of [36, 68]) fuelPump(after, x, 244, "harbor");
  block(after, 126, 244, { w: 34, h: 4, d: 20, alloy, bare: true });
  for (const [x, y] of [[135, 228], [151, 228], [135, 237], [151, 237]] as const) drone(after, x, y, "polar");
  // Each board stands clear of the goods it names: behind the back row, in front of the front one.
  for (const [text, x, base] of [["FUEL", 62, 264], ["TRADE", 92, 176], ["PARTS", 220, 174], ["AMMO", 280, 176], ["DRONES", 143, 264]] as const) {
    sign(after, x, base, { text, alloy: "solar", post: 3 });
  }
  figure(after, 102, 240, "polar");
  // Only what was added is softened: the station is the game's own.
  const added = canvas(after.width, after.height);
  added.data = after.data.map((colour, at) => colour === plain[at] ? null : colour);
  soften(added, 0.22);
  paste(after, added, 0, 0);
  ship(after, 232, 244, 250, true);
  return { before, after };
}

/** A port town on one great deck, seen from above at the station's angle: roofs first, walls under them. */
function city(seed: number): Pixels {
  const random = noise(seed);
  const int = (min: number, max: number) => min + Math.floor(random() * (max - min + 1));
  const pick = <T>(list: readonly T[]) => list[Math.floor(random() * list.length)]!;
  const alloys = ["harbor", "polar", "abyssal", "glacial", "ferric"] as const;
  const c = canvas(640, 360);
  platform(c, 12, 84, { w: 616, d: 256, alloy: "ferric" });

  // The far quarter: low sheds, dimmer for the distance.
  const far = canvas(640, 360);
  for (let x = 22; x < 590; x += int(34, 46)) {
    const alloy: Alloy = pick(alloys), w = int(22, 30);
    if (random() < 0.25) cylinder(far, x + 12, 138, { r: int(9, 12), h: int(14, 30), alloy, windows: true });
    else block(far, x, 138, { w, h: int(12, 26), alloy, windows: true });
  }
  far.data.forEach((colour, at) => {
    if (colour) c.data[at] = tone(colour, 0.72);
  });

  // The middle street: towers, domes and a relay.
  block(c, 30, 214, { w: 56, h: 30, alloy: "harbor", windows: true, stripe: true, door: true });
  containers(c, 96, 214, ["ferric", "solar"], 30);
  dome(c, 166, 214, { r: 30, alloy: "polar" });
  cylinder(c, 230, 214, { r: 20, h: 42, alloy: "harbor", windows: true });
  block(c, 262, 214, { w: 70, h: 22, alloy: "obsidian", windows: true, door: true });
  dome(c, 376, 214, { r: 27, alloy: "verdant", glazed: true });
  block(c, 418, 214, { w: 40, h: 52, alloy: "abyssal", windows: true, stripe: true });
  for (const [x, h] of [[478, 24], [500, 32]] as const) cylinder(c, x, 214, { r: 10, h, alloy: "copper", stripe: true, ladder: true });
  block(c, 528, 214, { w: 60, h: 24, alloy: "polar", windows: true, stripe: true });
  dish(c, 546, 162, { r: 12, alloy: "polar" });
  sign(c, 297, 168, { text: "BIG NOODLE", alloy: "obsidian", post: 4 });

  // The near street: the landing pads, a kiosk and the people.
  for (const [x, seedOfShip] of [[44, 58], [452, 193]] as const) {
    block(c, x, 326, { w: 144, h: 4, d: 62, alloy: "ferric", bare: true });
    // The painted landing circle.
    for (let a = 0; a < Math.PI * 2; a += 0.02) {
      if (Math.floor(a * 8) % 3 === 0) continue;
      set(c, Math.round(x + 72 + Math.cos(a) * 52), Math.round(291 + Math.sin(a) * 25), ink("solar", "light"));
    }
    ship(c, x + 72, 291, seedOfShip, x > 320);
    for (let i = 8; i < 138; i += 16) lamp(c, x + i, 323, "ferric");
  }
  block(c, 214, 300, { w: 46, h: 14, alloy: "candy", windows: true, stripe: true });
  sign(c, 237, 256, { text: "SNACKS", alloy: "candy", post: 3 });
  block(c, 286, 316, { w: 60, h: 18, alloy: "glacial", windows: true, door: true });
  containers(c, 362, 312, ["molten", "copper"], 30);
  cylinder(c, 414, 310, { r: 12, h: 30, alloy: "verdant", windows: true });
  for (const [x, y, alloy] of [[130, 236, "solar"], [200, 248, "glacial"], [268, 334, "candy"], [356, 244, "ferric"], [470, 238, "verdant"], [600, 250, "solar"], [356, 332, "polar"]] as const) {
    figure(c, x, y, alloy);
  }
  soften(c, 0.22);
  return c;
}

/** A barrier of red and white bars between two posts. */
function barrier(c: Pixels, x: number, from: number, to: number): void {
  stamp(c, layer => {
    for (let y = from; y < to; y++) {
      const red = Math.floor((y - from) / 5) % 2 === 0;
      set(layer, x, y, ink("ferric", "light"));
      for (const [i, shade] of [[0, 1.15], [1, 1], [2, 1], [3, 0.7]] as const) {
        set(layer, x + i, y, tone(ink("ferric", red ? "accent" : "light"), shade));
      }
    }
    for (let y = from + 4; y < to; y += 10) set(layer, x + 1, y, ink("ferric", "glowHi"));
  }, 2);
}

/** A booth that is only half up: a slumped, creased dome with its hose to a pump. */
function booth(c: Pixels, x: number, base: number): void {
  const alloy = "solar" as const;
  stamp(c, layer => {
    for (let i = -14; i <= 14; i++) {
      // Full on the left, still slack on the right.
      const full = Math.sqrt(1 - (i / 14.5) ** 2) * (i < 2 ? 15 : 15 - (i - 2) * 0.75) + Math.sin(i * 0.9) * (i > 2 ? 1.4 : 0);
      for (let j = 0; j < full; j++) {
        const crease = i > 3 && (i + j * 2) % 7 === 0;
        const name = crease ? "shadow" : j > full - 2.5 ? "light" : i < -8 ? "light" : i > 8 ? "shadow" : (i + 20) % 7 === 0 ? "mid" : "metal";
        set(layer, x + i, base - 3 - j, ink(alloy, name));
      }
    }
    for (let i = -15; i <= 15; i++) for (const [dy, name] of [[3, "light"], [2, "shadow"], [1, "deep"]] as const) set(layer, x + i, base - dy, ink(alloy, name));
    for (let j = 0; j < 7; j++) for (let i = 0; i < 6; i++) set(layer, x - 8 + i, base - 4 - j, ink(alloy, i === 0 || j === 6 ? "trim" : "deep"));
    set(layer, x - 4, base - 7, ink(alloy, "glowHi"));
  });
}

/** "A cutter blocks the lane. The captain is still inflating the little booth." */
function toll(): Pixels {
  const c = canvas(200, 112);
  platform(c, 74, 29, { w: 62, d: 12, alloy: "ferric" });
  platform(c, 68, 86, { w: 84, d: 16, alloy: "ferric" });
  pylon(c, 86, 39, { h: 22, alloy: "molten" });
  sign(c, 116, 39, { text: "TOLL", alloy: "molten", post: 6 });
  barrier(c, 85, 39, 74);
  pylon(c, 86, 99, { h: 22, alloy: "molten" });
  booth(c, 114, 100);
  figure(c, 137, 100, "candy");
  // The foot pump and its hose.
  block(c, 141, 100, { w: 8, h: 5, d: 3, alloy: "ferric" });
  stamp(c, layer => {
    for (let x = 129; x < 142; x++) set(layer, x, 101 - Math.round(Math.sin(((x - 129) / 13) * Math.PI) * 3), ink("ferric", "mech"));
  }, 0);
  soften(c, 0.22);
  ship(c, 36, 62, 193);
  ship(c, 170, 56, 401, true);
  return c;
}

/** A sealed crate: braced corners, two straps, a lock and its lot number. */
function lot(c: Pixels, x: number, base: number, alloy: Alloy, number: string): void {
  block(c, x, base, { w: 28, h: 22, d: 10, alloy });
  stamp(c, layer => {
    const paint = (name: Parameters<typeof ink>[1]) => ink(alloy, name);
    for (let y = base - 32; y < base - 22; y++) for (let i = 0; i < 28; i++) set(layer, x + i, y, paint(y === base - 32 || i === 0 ? "light" : "metal"));
    for (const at of [2, 23]) for (let y = base - 31; y < base - 22; y++) {
      set(layer, x + at, y, paint("light"));
      set(layer, x + at + 2, y, paint("shadow"));
    }
    for (let y = base - 22; y < base; y++) for (let i = 0; i < 28; i++) set(layer, x + i, y, paint("mid"));
    for (let i = 0; i < 28; i++) { set(layer, x + i, base - 22, paint("light")); set(layer, x + i, base - 1, paint("deep")); }
    for (const at of [2, 23]) for (let y = base - 22; y < base; y++) {
      set(layer, x + at, y, paint("light"));
      set(layer, x + at + 1, y, paint("metal"));
      set(layer, x + at + 2, y, paint("shadow"));
    }
    for (const cy of [base - 21, base - 4]) for (const cx of [0, 25]) for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) {
      set(layer, x + cx + i, cy + j, paint(i + j === 0 ? "light" : "mech"));
    }
    for (let j = 0; j < 11; j++) for (let i = 0; i < 11; i++) set(layer, x + 9 + i, base - 17 + j, i && j && i < 10 && j < 10 ? outline : paint("trim"));
    write(layer, number, x + 12, base - 15, "fffbe0");
    for (let i = 12; i < 17; i++) for (let j = 0; j < 3; j++) set(layer, x + i, base - 6 + j, paint(j ? "shadow" : "glow"));
  }, 0);
}

/** "Two sealed lots remain. The auctioneer refuses to open either." */
function auction(): Pixels {
  const c = canvas(200, 112);
  platform(c, 66, 72, { w: 130, d: 28, alloy: "ferric" });
  // The lamp rig behind the lots, with a shade hung over each.
  stamp(c, layer => {
    for (let x = 76; x < 164; x++) {
      for (const [dy, name] of [[0, "light"], [1, "metal"], [4, "shadow"], [5, "deep"]] as const) set(layer, x, 16 + dy, ink("ferric", name));
      set(layer, x, x % 4 === 2 ? 18 : 19, ink("ferric", "mid"));
      set(layer, x, 19, ink("ferric", "mid"));
    }
    for (let y = 22; y < 76; y++) for (const x of [78, 160]) {
      set(layer, x, y, ink("ferric", "light"));
      set(layer, x + 2, y, ink("ferric", "shadow"));
      set(layer, x + 1, y, ink("ferric", y % 5 ? "mid" : "light"));
    }
    for (const cx of [103, 137]) for (let j = 0; j < 6; j++) {
      for (let x = cx - 2 - j; x <= cx + 2 + j; x++) set(layer, x, 23 + j, ink("abyssal", j === 0 || x < cx - j ? "light" : x > cx + j ? "shadow" : "mid"));
    }
  });
  sign(c, 120, 15, { text: "LOTS", alloy: "abyssal", post: 0 });
  lot(c, 89, 90, "abyssal", "1");
  lot(c, 123, 90, "glacial", "2");
  // Light falling on each lot: dots in the air, brighter on whatever it reaches.
  for (const cx of [103, 137]) for (let y = 29; y < 96; y++) {
    const half = 7 + Math.floor((y - 29) * 0.17);
    for (let x = cx - half; x <= cx + half; x++) {
      const under = get(c, x, y);
      if (under) set(c, x, y, tone(under, 1.14));
      else if (y % 3 === 0 && (x + y / 3) % 4 === 0) set(c, x, y, "3a3650");
    }
  }
  // Lot 2 is rattling.
  for (const [x, y] of [[153, 66], [154, 67], [155, 72], [155, 73], [155, 74], [153, 79], [154, 78], [121, 64], [120, 65], [119, 70], [119, 71]] as const) set(c, x, y, "fffbe0");
  // The auctioneer at the rostrum, gavel up.
  figure(c, 178, 80, "candy");
  stamp(c, layer => {
    for (let t = 0; t < 4; t++) set(layer, 182 + t, 74 - t, ink("copper", "light"));
    for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) set(layer, 184 + i, 69 + j + i, ink("copper", j ? "shadow" : "metal"));
  }, 0);
  block(c, 170, 92, { w: 17, h: 13, d: 5, alloy: "copper", stripe: true });
  // Two bidders, and a rope to keep them off the goods.
  figure(c, 74, 98, "verdant");
  figure(c, 84, 100, "solar");
  stamp(c, layer => {
    for (const x of [92, 116, 140, 164]) for (let y = 93; y < 99; y++) set(layer, x, y, ink("solar", y === 93 ? "glowHi" : "metal"));
    for (let x = 93; x < 164; x++) if (![116, 140].includes(x)) set(layer, x, 94 + Math.round(Math.sin((((x - 92) % 24) / 24) * Math.PI) * 2), ink("molten", "metal"));
  }, 0);
  soften(c, 0.22);
  ship(c, 34, 60, 250);
  return c;
}

/** Two pictures side by side over the same piece of sky, `k` times the size of the second one's pixels. */
function compare(before: Pixels, after: Pixels, k: number, seed: number): Pixels {
  const one = (art: Pixels) => {
    const out = enlarge(sky(after.width * 2, after.height * 2, seed, 640 - after.width, 40), k / 2);
    paste(out, enlarge(art, k), 0, 0);
    return out;
  };
  const left = one(before), right = one(after);
  const out = canvas(left.width * 2 + 12, left.height, "5a6988");
  paste(out, left, 0, 0);
  paste(out, right, left.width + 12, 0);
  return out;
}

/** The game's picture is already doubled; take every other pixel to get its own grid back. */
function halved(c: Pixels): Pixels {
  const out = canvas(c.width / 2, c.height / 2);
  out.data = out.data.map((_, at) => c.data[Math.floor(at / out.width) * 2 * c.width + (at % out.width) * 2]!);
  return out;
}

export async function render() {
  const out = process.env.OUT!;
  const sheet = sky(1272, 720);
  paste(sheet, enlarge(objects(), 3), 0, 0);
  writePng(`${out}/t286-objects.png`, sheet, 1);
  const { before, after } = stations(91);
  writePng(`${out}/t286-station.png`, compare(before, after, 4, 91), 1);
  const port = sky(1280, 720, 7);
  paste(port, enlarge(city(1629), 2), 0, 0);
  writePng(`${out}/t286-city.png`, port, 1);
  writePng(`${out}/t286-toll-gate.png`, compare(halved(eventPicture("toll-gate")), toll(), 4, 193), 1);
  writePng(`${out}/t286-auction.png`, compare(halved(eventPicture("auction-pod")), auction(), 4, 250), 1);
}
