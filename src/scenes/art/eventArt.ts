/**
 * A picture for each random event (T194): its own situation, on a clear backdrop, built from the ship and station
 * generators. Scenes are composed on a half-size sheet and doubled, so their pixels match the ships in battle.
 */
import { auction, toll } from "./eventStages";
import { generatedSprite } from "./generatedShip";
import { hospital } from "./hospital";
import { write } from "./lettering";
import { block, containers, cylinder, dish, figure, platform, sign } from "./structures";
import { ammoBox, fuelPump } from "./yard";
import { box, canvas, disc, paint, paste, set, type Pixels } from "./pixels";
import { noise } from "./scenery";
import { beam, cloud, colours, halo, orb, sculptor, type Alloy } from "./sculpt";
import { berth, station } from "./station";

export const pictureSize = { width: 400, height: 224 };

function double(c: Pixels): Pixels {
  const big = canvas(c.width * 2, c.height * 2);
  big.data = big.data.map((_, at) => c.data[Math.floor(at / big.width / 2) * c.width + Math.floor((at % big.width) / 2)]!);
  return big;
}

const scene = (draw: (c: Pixels) => void) => (): Pixels => {
  const c = canvas(pictureSize.width / 2, pictureSize.height / 2);
  draw(c);
  return double(c);
};

/** A generated ship centred on a point. `dark` kills its lights and paint; `left` turns it round. */
function ship(c: Pixels, x: number, y: number, seed: number, { left = false, dark = false } = {}) {
  const art = generatedSprite(seed);
  const image = canvas(art.width, art.height);
  image.data = image.data.map((_, at) => {
    const column = at % art.width;
    const colour = art.data[at - column + (left ? art.width - 1 - column : column)]!;
    if (!colour || !dark) return colour;
    const grey = Math.round((parseInt(colour.slice(0, 2), 16) + parseInt(colour.slice(2, 4), 16) + parseInt(colour.slice(4), 16)) / 7);
    const hex = (n: number) => Math.min(255, n).toString(16).padStart(2, "0");
    return hex(grey) + hex(grey + 6) + hex(grey + 14);
  });
  paste(c, image, x - Math.floor(art.width / 2), y - Math.floor(art.height / 2));
}

const ink = (alloy: Alloy) => colours(alloy);
const hex = (colour: string) => colour.slice(1);
const gasRamp = ["1b1838", "262a5c", "353573", "4d3f86", "7563b0", "a48fd4"];
const rockRamp = ["1c1410", "3e2731", "5c3a32", "85553f", "b07a52", "d9a878"];
const greyRamp = ["141526", "252138", "3a3650", "575070", "7d7492", "a89fb8"];
const iceRamp = ["0d2b4a", "124e89", "1f7fb5", "55bde0", "a8ecf8", "ffffff"];
const sunRamp = ["a22633", "be4a2f", "f77622", "feae34", "fee761", "fffbe0"];
const seaRamp = ["0d1b22", "143230", "1f4a3a", "2f6b45", "4f9455", "8cc765"];

/** A half-size scene with a sheet of plates to build props on. `build` runs before anything painted over them. */
function stage(draw: (c: Pixels, s: ReturnType<typeof sculptor>) => void) {
  return scene(c => draw(c, sculptor(c.width, c.height)));
}

function sun(c: Pixels, x: number, y: number, r: number) {
  halo(c, x, y, Math.round(r * 1.5), hex("#feae34"), hex("#f77622"), hex("#feae34"));
  orb(c, x, y, r, sunRamp.slice(1), 5, 0.04);
  halo(c, x - r / 4, y - r / 4, Math.round(r / 2), "fee761", "feae34", "fffbe0");
}

/** A crate with strapped faces. */
function crate(s: ReturnType<typeof sculptor>, x: number, y: number, size: number, alloy: Alloy) {
  s.plate(x, y, size, size, 6, "shadow", alloy, 1);
  s.plate(x + 1, y + 1, size - 2, size - 2, 7, "mid", alloy, 1);
  s.plate(x + 2, y + size / 2 - 1, size - 4, 2, 8, "deep", alloy);
  s.plate(x + size / 2 - 1, y + 2, 2, size - 4, 8, "metal", alloy);
  s.plate(x + size / 2 - 1, y + size / 2 - 1, 2, 2, 9, "glow", alloy);
}

/** A shuttle pointing right: tapered nose, canopy, swept fins and twin engines. */
function pod(c: Pixels, s: ReturnType<typeof sculptor>, x: number, y: number, alloy: Alloy) {
  for (const side of [-1, 1]) {
    for (let i = 0; i < 4; i++) s.plate(x - 11 + i * 2, y + side * (8 - i) - 1, 8 - i, 3, 3, "shadow", alloy);
    s.plate(x - 15, y + side * 3 - 2, 6, 4, 5, "mech", alloy, 1);
  }
  s.plate(x - 11, y - 5, 16, 11, 5, "shadow", alloy, 2);
  for (let i = 0; i < 11; i++) s.plate(x + 4 + i, y - 5 + Math.ceil(i / 2.5), 1, 11 - Math.ceil(i / 2.5) * 2, 5, "shadow", alloy);
  s.plate(x - 9, y - 3, 17, 7, 7, "mid", alloy, 2);
  s.plate(x - 8, y - 1, 12, 2, 8, "trim", alloy);
  s.plate(x + 4, y - 2, 6, 4, 9, "glass", alloy, 1);
  s.plate(x + 5, y - 2, 3, 1, 10, "glassHi", alloy);
  s.bake(c);
  for (const side of [-1, 1]) halo(c, x - 18, y + side * 3 - 4, 3, "6ec7ff", "3a5f9a", "eafaff");
}

/** A space mine: a finned sphere with a live eye. */
function mine(c: Pixels, s: ReturnType<typeof sculptor>, x: number, y: number) {
  for (const [dx, dy] of [[0, -9], [0, 9], [-9, 0], [9, 0], [-6, -6], [6, 6], [-6, 6], [6, -6]] as const) {
    s.girder(x, y, x + dx, y + dy, 0, 3, "ferric");
    s.plate(x + dx - 1, y + dy - 1, 2, 2, 5, "metal", "ferric");
  }
  s.bake(c);
  orb(c, x, y - 3, 6, ["101c24", "2a3742", "38474f", "5b6d7a", "8a9ba8", "cfd9e0"], x * 7 + y);
  halo(c, x, y - 3, 4, "e5623f", "a22633", "ffd0b0");
}

function wave(c: Pixels, x: number, y: number, radii: readonly number[], colour: string) {
  for (const r of radii) for (let a = Math.PI * 1.15; a < Math.PI * 1.85; a += 1 / r) {
    set(c, Math.round(x + r * Math.cos(a)), Math.round(y + r * Math.sin(a)), colour);
  }
}

/** A dashed orbit, fainter at the back. */
function orbit(c: Pixels, x: number, y: number, rx: number, ry: number, near: string, far: string, dash = 4) {
  for (let a = 0, i = 0; a < Math.PI * 2; a += 1 / rx, i++) {
    if (i % (dash * 2) >= dash) continue;
    set(c, Math.round(x + rx * Math.cos(a)), Math.round(y + ry * Math.sin(a)), Math.sin(a) > 0 ? near : far);
  }
}

function bolt(c: Pixels, points: readonly (readonly [number, number])[], seed: number) {
  const random = noise(seed);
  points.slice(1).forEach(([x, y], i) => {
    const [px, py] = points[i]!;
    const mx = Math.round((px + x) / 2 + random() * 8 - 4), my = Math.round((py + y) / 2 + random() * 6 - 3);
    beam(c, px, py, mx, my, "eafaff", "6ec7ff");
    beam(c, mx, my, x, y, "eafaff", "6ec7ff");
    if (i % 2) beam(c, mx, my, mx + Math.round(random() * 24 - 6), my + Math.round(random() * 14), "6ec7ff", "3a5f9a");
  });
}

function fire(c: Pixels, x: number, y: number, r: number) {
  halo(c, x, y, r, "feae34", "be4a2f", "fee761");
  halo(c, x - r / 2, y + 1, Math.round(r / 2), "f77622", "a22633", "feae34");
}

function research(): Pixels {
  const c = canvas(pictureSize.width, pictureSize.height);
  paste(c, station(91), 40, 22);
  const x = 40 + berth.x, y = 22 + berth.y;
  paste(c, generatedSprite(511), x - 38, y - 24);
  // Opposed scanning heads and their beams across the berth.
  const s = sculptor(c.width, c.height);
  for (const offset of [-22, 16]) {
    for (const side of [-1, 1]) {
      const row = y + side * 34;
      s.block(x + offset - 10, row - 7, 20, 14, 5, "glacial");
    }
  }
  s.bake(c);
  for (const offset of [-22, 16]) for (const dx of [-4, 0, 4]) beam(c, x + offset + dx, y - 26, x + offset + dx, y + 26, "d6f6ff", "63c7e8");
  // The previous test ship punched through the roof.
  paste(c, generatedSprite(23), 172, 12);
  containers(c, 185, 66, ["ferric", "ferric"]);
  for (let i = 0; i < 6; i++) fire(c, 179 + i * 8, 41 + i % 3, 5);
  figure(c, 223, 53, "solar");
  return c;
}

/** A station seen through frost or half faded, with a ship drawn up to it. */
function depot(seed: number, shipSeed: number, finish: (c: Pixels, s: ReturnType<typeof sculptor>) => void): Pixels {
  const c = canvas(pictureSize.width, pictureSize.height);
  paste(c, station(seed), 56, 14);
  paste(c, generatedSprite(shipSeed), 14, 160);
  finish(c, sculptor(c.width, c.height));
  return c;
}

/** Creased paper, with alternating folds and short printed lines. */
function paper(c: Pixels, x: number, y: number, folds: number) {
  for (let i = 0; i < folds; i++) {
    const left = x + i * 6, top = y + i % 2;
    paint(c, i % 2 ? "c0cbdc" : "fffbe0", box(left, top, 6, 10));
    for (let j = 2; j < 9; j += 3) paint(c, "575070", box(left + 1, top + j, 4, 1));
  }
}

const events: Record<string, () => Pixels> = {
  "surgical-drones": () => {
    const c = hospital();
    // A cough from the exhaust into an implausibly large tissue.
    for (const [x, y, r] of [[83, 106, 3], [73, 110, 6], [60, 106, 9]] as const) {
      orb(c, x, y, r, greyRamp, x);
    }
    paper(c, 34, 101, 3);
    figure(c, 40, 120, "polar");
    return c;
  },
  "research-outpost": research,
  "silent-freighter": stage((c, s) => {
    // A long hauler with its lights out, holed amidships.
    s.girder(62, 50, 176, 50, 3, 3, "obsidian");
    for (let i = 0; i < 5; i++) if (i !== 2) s.block(70 + i * 21, 36, 18, 28, 4, "obsidian");
    s.block(172, 40, 20, 20, 6, "obsidian");
    s.drum(62, 50, 11, 6, "obsidian", "mech");
    for (const [x, y] of [[112, 30], [118, 74], [128, 24], [108, 66]] as const) s.plate(x, y, 6, 4, 2, "shadow", "obsidian", 1);
    s.bake(c);
    c.data = c.data.map(colour => colour === hex(ink("obsidian").glow) || colour === hex(ink("obsidian").trim) ? hex(ink("obsidian").mech) : colour);
    halo(c, 119, 47, 6, "e5623f", "5a2a2a", "feae34");
    pod(c, s, 40, 90, "molten");
    beam(c, 50, 84, 80, 58, "eafaff", "6ec7ff");
    // Six unanswered hails and one lit window with a hand on the blind.
    for (let i = 0; i < 6; i++) paint(c, "63c7e8", box(74 + i * 3, 47, 1, 4));
    paint(c, "fee761", box(157, 41, 12, 9));
    figure(c, 163, 51, "obsidian");
    for (let y = 40; y < 46; y += 2) paint(c, "575070", box(156, y, 14, 2));
  }),
  "ion-squall": stage(c => {
    for (const [x, y, rx, ry, seed] of [[150, 26, 46, 22, 3], [164, 70, 34, 24, 4], [128, 92, 40, 18, 5], [118, 20, 28, 15, 6]] as const) {
      cloud(c, x, y, rx, ry, gasRamp, seed);
    }
    ship(c, 46, 60, 193);
    bolt(c, [[118, 6], [106, 30], [122, 42], [104, 68], [116, 82], [100, 104]], 11);
    bolt(c, [[160, 14], [146, 38], [160, 56], [140, 78], [150, 100]], 12);
    bolt(c, [[190, 30], [172, 52], [184, 70], [168, 96]], 13);
    for (const [x, y] of [[88, 40], [92, 72]] as const) halo(c, x, y, 4, "a0d8ff", "433974");
    platform(c, 110, 80, { w: 60, d: 12, alloy: "ferric" });
    block(c, 119, 89, { w: 23, h: 12, alloy: "harbor", windows: true });
    dish(c, 131, 69, { r: 10, alloy: "solar" });
    figure(c, 153, 89, "solar");
    for (const x of [126, 130, 138]) {
      paint(c, "feae34", box(x, 58, 2, x - 110));
      paint(c, "f77622", disc(x, x - 52, 2));
    }
  }),
  "fuel-peddler": stage((c, s) => {
    ship(c, 46, 34, 29);
    s.girder(98, 74, 184, 74, 2, 2, "copper");
    for (const x of [104, 134, 164]) s.drum(x, 74, 14, 5, "molten", "trim");
    s.block(78, 66, 16, 20, 4, "copper");
    s.bake(c);
    beam(c, 82, 66, 58, 40, "fee761", "be4a2f");
    for (let i = 0; i < 6; i++) halo(c, 70 - i * 2, 54 - i * 3, 2, "feae34", "be4a2f", "fee761");
    platform(c, 74, 37, { w: 82, d: 16, alloy: "copper" });
    fuelPump(c, 85, 49, "molten");
    figure(c, 112, 50, "solar");
    paint(c, "85553f", box(110, 41, 5, 4));
    paint(c, "c0cbdc", disc(123, 46, 5));
    paint(c, "3a3650", box(118, 41, 11, 5, 2));
    paint(c, "feae34", box(119, 44, 9, 2));
    containers(c, 132, 51, ["ferric", "solar"], 16);
  }),
  "ore-rich-asteroid": stage(c => {
    orb(c, 132, 58, 40, greyRamp, 8, 0.32);
    for (const [x, y, h] of [[112, 48, 18], [122, 60, 12], [146, 66, 15], [156, 52, 9], [134, 34, 8], [104, 66, 8]] as const) {
      halo(c, x, y - h / 2, Math.round(h * 0.7), "785da4", "3a2a55", "c29be4");
      for (let j = 0; j < h; j++) {
        const w = Math.max(1, Math.round((h / 4) * (j < h / 3 ? (j + 1) / (h / 3) : 1)));
        for (let i = -w; i <= w; i++) set(c, x + i + Math.round(j / 5), y - h + j, i === -w || i === w ? "392d58" : i < 0 ? "eee0ff" : i === 0 ? "c29be4" : "785da4");
      }
    }
    orb(c, 182, 100, 8, greyRamp, 3, 0.4);
    orb(c, 80, 96, 5, greyRamp, 4, 0.4);
    ship(c, 40, 50, 61);
    beam(c, 70, 50, 104, 52, "d6f6ff", "63c7e8");
    fire(c, 104, 52, 5);
    for (let i = -36; i <= 36; i++) {
      if (Math.abs(i) % 7 < 4) paint(c, "fffbe0", box(132 + i, 75 - Math.round(i * i / 120), 1, 2));
    }
    write(c, "TEAR HERE", 107, 79, "fffbe0");
  }),
  "toll-gate": scene(c => {
    toll(c);
    ship(c, 30, 56, 9);
    ship(c, 174, 52, 19, { left: true });
  }),
  "glass-forge": stage((c, s) => {
    sun(c, 166, 38, 24);
    s.block(96, 58, 58, 40, 5, "copper");
    s.drum(140, 78, 13, 8, "copper", "trim");
    s.block(102, 66, 24, 24, 9, "ferric");
    s.girder(124, 58, 150, 40, 1, 4, "ferric");
    s.bake(c);
    fire(c, 113, 70, 9);
    beam(c, 154, 44, 120, 68, "fffbe0", "feae34");
    ship(c, 46, 62, 12);
    for (let i = 0; i < 5; i++) halo(c, 80 + i * 5, 66 + (i % 2) * 6, 2, "d6f6ff", "63c7e8");
    // A customer waves from under the transparent inspection deck.
    platform(c, 91, 83, { w: 72, d: 13, alloy: "copper" });
    paint(c, "124e89", box(110, 84, 36, 11));
    figure(c, 127, 94, "polar");
    for (let i = 0; i < 10; i++) for (const x of [112, 117, 129]) set(c, x + i, 84 + i, "a8ecf8");
    figure(c, 102, 94, "solar");
  }),
  "funeral-orbit": stage((c, s) => {
    sun(c, 176, 56, 18);
    orbit(c, 112, 58, 68, 40, "8a9ba8", "38474f");
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2 + 0.6;
      const x = Math.round(112 + 68 * Math.cos(a)), y = Math.round(58 + 40 * Math.sin(a));
      s.plate(x - 12, y - 2, 7, 5, 2, "glass", "ferric");
      s.plate(x + 6, y - 2, 7, 5, 2, "glass", "ferric");
      s.girder(x - 6, y, x + 6, y, 0, 3, "ferric");
      s.drum(x, y, 5, 4, "polar", "trim");
    }
    s.bake(c);
    ship(c, 70, 58, 88);
    // A family watching one light break away from the procession.
    platform(c, 12, 82, { w: 54, d: 12, alloy: "abyssal" });
    for (const x of [24, 35, 44]) figure(c, x, 91, "polar");
    for (const x of [52, 56, 60]) halo(c, x, 86, 3, "fee761", "be4a2f", "fffbe0");
    beam(c, 156, 49, 171, 53, "fee761", "be4a2f");
  }),
  "cold-storage": () => depot(17, 33, (c, s) => {
    const n = noise(77);
    // Frost settles on the upper faces.
    c.data = c.data.map((colour, at) => {
      if (!colour) return colour;
      const above = c.data[at - c.width * 2];
      return !above && n() < 0.75 ? "d6f6ff" : n() < 0.06 ? "9fd8ff" : colour;
    });
    s.block(268, 118, 70, 56, 7, "glacial");
    s.plate(282, 130, 42, 34, 12, "glass", "glacial", 3);
    s.plate(301, 130, 3, 34, 13, "mech", "glacial");
    s.bake(c);
    halo(c, 303, 134, 18, "d6f6ff", "63c7e8");
    block(c, 278, 194, { w: 47, h: 14, d: 6, alloy: "ferric" });
    write(c, "BOTH", 284, 182, "fffbe0");
    for (let i = 0; i < 27; i++) set(c, 282 + i, 190 - Math.floor(i / 3), "e5623f");
    halo(c, 318, 185, 4, "fee761", "be4a2f");
    figure(c, 333, 194, "solar");
  }),
  "mine-choir": stage((c, s) => {
    for (const [x, y] of [[98, 26], [128, 56], [112, 92], [156, 24], [168, 74], [150, 98]] as const) mine(c, s, x, y);
    for (const [x, y] of [[98, 23], [128, 53], [112, 89]] as const) wave(c, x, y, [12, 16], "e5623f");
    ship(c, 40, 56, 144);
    platform(c, 31, 82, { w: 49, d: 12, alloy: "harbor" });
    figure(c, 64, 91, "candy");
    for (let i = 0; i < 10; i++) set(c, 68 + i, 86 - i, "fffbe0");
    paper(c, 49, 80, 2);
    for (const [x, y] of [[78, 42], [139, 34], [180, 53]] as const) {
      paint(c, "fee761", disc(x, y, 2));
      paint(c, "fee761", box(x + 2, y - 9, 1, 10));
      paint(c, "fee761", box(x + 3, y - 9, 3, 2));
    }
  }),
  "sun-sail": stage((c, s) => {
    sun(c, 178, 24, 15);
    // Gilded foil stretched in four panels between spars.
    const [cx, cy] = [126, 58];
    for (let j = -48; j <= 48; j++) for (let i = -44; i <= 44; i++) {
      const d = Math.abs(i) / 44 + Math.abs(j) / 48;
      if (d > 1) continue;
      const fold = Math.sin((i + j) / 5) * 0.4 + Math.sin((i - j * 2) / 9) * 0.3;
      const light = 2.2 - (i * 0.02 - j * 0.035) + fold + (i > 0 !== j > 0 ? -0.5 : 0.3);
      const ramp = ["6b3a1f", "a35b36", "d9903a", "feae34", "fee761", "fffbe0"];
      const level = Math.max(0, Math.min(5, Math.floor(light + ((cx + i + cy + j) % 2 ? 0.3 : 0))));
      set(c, cx + i, cy + j, d > 0.96 || i === 0 || j === 0 ? "3e2731" : ramp[level]!);
    }
    for (const [dx, dy] of [[0, -48], [44, 0], [0, 48], [-44, 0]] as const) s.drum(cx + dx, cy + dy, 3, 2, "ferric");
    s.drum(cx, cy, 8, 4, "ferric");
    s.bake(c);
    ship(c, 38, 82, 57);
    beam(c, 66, 78, 116, 60, "d6f6ff", "63c7e8");
    platform(c, 16, 36, { w: 60, d: 11, alloy: "copper" });
    figure(c, 27, 44, "candy");
    paper(c, 30, 33, 7);
  }),
  "ghost-market": () => depot(57, 96, (c, s) => {
    // The place is half there: its lower half thins away.
    c.data = c.data.map((colour, at) => {
      const x = at % c.width, y = Math.floor(at / c.width);
      return colour && x > 56 && y < 196 && ((x + y) % 2) && y > 90 ? null : colour;
    });
    pod(c, s, 196, 176, "abyssal");
    for (const [x, y] of [[154, 182], [236, 190], [262, 170]] as const) crate(s, x, y, 14, "abyssal");
    s.bake(c);
    for (const [x, y] of [[196, 150], [161, 166], [243, 174], [269, 154]] as const) halo(c, x, y, 9, "c29be4", "785da4");
    platform(c, 276, 174, { w: 75, d: 20, alloy: "abyssal" });
    ammoBox(c, 287, 189, "glacial");
    figure(c, 324, 189, "glacial");
    sign(c, 315, 171, { text: "RIP", alloy: "abyssal" });
    for (let y = 143; y < 208; y += 3) for (let x = 274; x < 355; x++) c.data[y * c.width + x] = null;
  }),
  "racing-beacon": stage((c, s) => {
    orbit(c, 104, 58, 84, 34, "63c74d", "265c42", 7);
    orbit(c, 104, 58, 62, 22, "63c74d", "265c42", 7);
    for (const [x, y] of [[22, 58], [186, 58], [104, 26], [104, 92]] as const) {
      s.plate(x - 2, y - 8, 4, 14, 3, "metal", "verdant");
      s.drum(x, y + 6, 6, 3, "verdant");
    }
    for (let i = 0; i < 16; i++) s.plate(92 + (i % 8) * 3, 6 + Math.floor(i / 8) * 3, 3, 3, 2, (i + Math.floor(i / 8)) % 2 ? "light" : "outline", "ferric");
    s.bake(c);
    for (const [x, y] of [[22, 50], [186, 50], [104, 18]] as const) halo(c, x, y, 7, "8cc765", "265c42");
    for (let i = 0; i < 40; i++) halo(c, 92 - i * 2, 85 - Math.round((i * i) / 90), Math.max(1, 4 - Math.floor(i / 10)), "6ec7ff", "3a5f9a", i < 8 ? "eafaff" : "6ec7ff");
    ship(c, 122, 85, 205);
    // A grandstand missing most of its safety rail.
    platform(c, 42, 40, { w: 46, d: 13, alloy: "molten" });
    for (const x of [50, 58, 68, 78]) figure(c, x, 50, "solar");
    for (const x of [43, 82]) paint(c, "c0cbdc", box(x, 48, 5, 2));
    for (let i = 0; i < 5; i++) set(c, 47 + i, 49 + i, "c0cbdc");
  }),
  "black-box": stage((c, s) => {
    s.block(106, 44, 40, 32, 6, "molten");
    for (const x of [112, 122, 132]) s.plate(x, 46, 5, 26, 10, "mech", "obsidian");
    s.plate(124, 26, 3, 20, 9, "metal", "ferric");
    s.drum(126, 26, 4, 10, "molten", "accent");
    for (const [x, y] of [[152, 88], [94, 92], [170, 44], [164, 66]] as const) s.plate(x, y, 9, 6, 2, "shadow", "obsidian", 3);
    s.bake(c);
    halo(c, 126, 16, 6, "e5623f", "a22633", "ffd0b0");
    wave(c, 126, 18, [9, 15], "e5623f");
    ship(c, 46, 58, 19);
    paint(c, "141526", box(109, 52, 34, 14));
    write(c, "1 2 3", 112, 55, "fee761");
    paper(c, 133, 71, 2);
    paper(c, 139, 81, 2);
    paper(c, 145, 91, 2);
  }),
  "ice-comet": stage(c => {
    const random = noise(9);
    for (let i = 0; i < 260; i++) {
      const t = random();
      const x = Math.round(134 - t * 112), y = Math.round(38 + t * 42 + (random() - 0.5) * (6 + t * 30));
      const colour = t < 0.3 ? "eafaff" : t < 0.65 ? "6ec7ff" : "1f7fb5";
      for (let k = 0; k < (1 - t) * 6 + 1; k++) set(c, x - k, y + Math.round(k / 3), k < 2 ? colour : "1f7fb5");
    }
    halo(c, 146, 34, 30, "55bde0", "124e89", "55bde0");
    orb(c, 146, 34, 18, iceRamp, 6, 0.35);
    ship(c, 56, 82, 71);
    for (const [x, y] of [[76, 68], [92, 76]] as const) halo(c, x, y, 3, "a8ecf8", "1f7fb5");
    // The greasy ring on Nell’s chart, complete with drips.
    orbit(c, 108, 57, 48, 21, "d9a878", "85553f", 1);
    for (const x of [98, 102, 130]) paint(c, "b07a52", disc(x, 77 + x % 9, 2));
  }),
  "mirror-array": stage((c, s) => {
    orb(c, 164, 80, 30, seaRamp, 2, 0.12, 3);
    s.girder(70, 16, 144, 46, 1, 2, "ferric");
    for (let i = 0; i < 4; i++) {
      const x = 68 + i * 22, y = 10 + i * 9;
      s.plate(x, y, 17, 26, 4, "shadow", "ferric", 2);
      s.plate(x + 1, y + 1, 15, 24, 5, "glass", "glacial", 1);
      for (let k = 2; k < 15; k += 2) s.plate(x + k, y + 1 + k, 2, 3, 5, "glassHi", "glacial");
      s.plate(x + 8, y + 1, 1, 24, 5, "mech", "glacial");
    }
    s.bake(c);
    for (const x of [98, 120, 142]) beam(c, x, Math.round(x / 3), 160, 70, "fffbe0", "feae34");
    halo(c, 160, 70, 6, "fee761", "be4a2f");
    ship(c, 38, 86, 120);
    platform(c, 128, 83, { w: 62, d: 11, alloy: "verdant" });
    for (const x of [131, 146]) block(c, x, 92, { w: 13, h: x - 118, d: 5, alloy: "harbor", windows: true });
    figure(c, 168, 92, "solar");
    for (let i = 0; i < 16; i++) {
      const y = 76 + Math.round(2 * Math.sin(i / 2));
      paint(c, "fffbe0", box(171 + i, y, 1, 9));
      set(c, 171 + i, y + 6, "55bde0");
    }
  }),
  "auction-pod": scene(c => {
    auction(c);
    ship(c, 39, 50, 250);
  }),
  "gravity-well": stage((c, s) => {
    for (const [rx, near, far] of [[58, "392d58", "251e40"], [46, "785da4", "392d58"], [34, "c29be4", "785da4"], [23, "eee0ff", "c29be4"]] as const) {
      orbit(c, 136, 60, rx, Math.round(rx * 0.55), near, far, 9);
      orbit(c, 136, 61, rx - 2, Math.round(rx * 0.55) - 1, far, far, 3);
    }
    halo(c, 136, 60, 20, "785da4", "392d58", "0d0a18");
    orb(c, 136, 60, 9, ["05040a", "0d0a18", "181425"], 4);
    s.plate(114, 28, 14, 7, 2, "glass", "glacial");
    s.plate(146, 28, 14, 7, 2, "glass", "glacial");
    s.girder(126, 32, 148, 32, 0, 3, "ferric");
    s.drum(137, 32, 8, 5, "ferric");
    s.bake(c);
    ship(c, 40, 60, 310);
    beam(c, 70, 56, 124, 36, "d6f6ff", "3a5f9a");
    // The receipt is already spiralling into the well.
    for (let i = 0; i < 6; i++) paper(c, 150 + Math.round(19 * Math.sin(i * 0.7)), 36 + i * 6, 1);
  }),
  "red-crossing": stage((c, s) => {
    ship(c, 64, 28, 501);
    ship(c, 48, 86, 502);
    pod(c, s, 94, 60, "polar");
    // The hospital flag: a red cross on a white board above the courier.
    for (let y = 36; y <= 50; y++) for (let x = 87; x <= 101; x++) {
      const red = (Math.abs(x - 94) < 2 && Math.abs(y - 43) < 6) || (Math.abs(y - 43) < 2 && Math.abs(x - 94) < 6);
      set(c, x, y, x === 87 || x === 101 || y === 36 || y === 50 ? "101c24" : red ? "e5433f" : "eafaff");
    }
    ship(c, 160, 36, 77, { left: true });
    ship(c, 164, 88, 90, { left: true });
    for (const [y, x] of [[30, 106], [52, 118], [84, 110]] as const) beam(c, x, y, x + 16, y, "ffd0b0", "a22633");
    fire(c, 112, 70, 6);
    // The blockade keeps count on the hull.
    paint(c, "141526", box(146, 25, 21, 12));
    for (const x of [149, 153, 157, 161]) paint(c, "fffbe0", box(x, 27, 1, 8));
    for (let i = 0; i < 17; i++) set(c, 147 + i, 34 - Math.floor(i / 2), "feae34");
  }),
  "static-garden": stage((c, s) => {
    const random = noise(31);
    const heads: [number, number][] = [];
    for (let i = 0; i < 6; i++) {
      const x = 86 + i * 19, y = 26 + Math.floor(random() * 40);
      s.girder(x, 106, x + 6, 78, 1, 2, "verdant");
      s.girder(x + 6, 78, x, y, 1, 2, "verdant");
      for (const side of [-1, 1]) {
        const leaf = 84 + side * 5 + (i % 3) * 3;
        for (let k = 0; k < 3; k++) s.plate(x + 4 + side * (k * 3 + 1), leaf - k * 2, 4, 3, 3, "mid", "verdant", 1);
      }
      for (let p = 0; p < 6; p++) {
        const a = (p / 6) * Math.PI * 2;
        s.plate(Math.round(x + Math.cos(a) * 8) - 2, Math.round(y + Math.sin(a) * 8) - 2, 5, 5, 4, "metal", "verdant", 2);
      }
      s.drum(x, y, 6, 5, "verdant", "trim");
      heads.push([x, y]);
    }
    s.bake(c);
    for (const [x, y] of heads) halo(c, x, y - 5, 4, "fee761", "8cc765");
    bolt(c, [heads[1]!, heads[2]!, heads[3]!], 8);
    ship(c, 40, 52, 410);
    platform(c, 30, 81, { w: 54, d: 13, alloy: "verdant" });
    cylinder(c, 65, 92, { r: 9, h: 15, alloy: "glacial", windows: true });
    paint(c, "8cc765", box(65, 80, 2, 8));
    halo(c, 62, 79, 5, "fee761", "8cc765", "fffbe0");
    figure(c, 43, 92, "polar");
  }),
  "lifeboat": stage((c, s) => {
    pod(c, s, 92, 68, "molten");
    s.block(164, 14, 28, 86, 6, "ferric");
    for (const y of [30, 57, 84]) s.drum(172, y, 7, 10, "verdant");
    s.bake(c);
    halo(c, 92, 52, 5, "e5623f", "a22633", "ffd0b0");
    wave(c, 92, 54, [9, 14], "e5623f");
    ship(c, 40, 68, 133);
    for (let x = 114; x < 162; x += 11) for (const y of [59, 77]) halo(c, x, y, 3, "8cc765", "265c42", "eaffd0");
    platform(c, 100, 79, { w: 52, d: 12, alloy: "ferric" });
    block(c, 112, 87, { w: 23, h: 14, d: 6, alloy: "copper", windows: true });
    figure(c, 124, 81, "polar");
    paper(c, 118, 78, 2);
    dish(c, 142, 87, { r: 6, alloy: "ferric" });
  }),
  "scrap-press": stage((c, s) => {
    for (const x of [88, 172]) s.block(x, 8, 16, 98, 4, "copper");
    s.block(100, 14, 76, 28, 7, "harbor");
    for (let x = 108; x < 170; x += 14) s.plate(x, 40, 7, 8, 9, "metal", "ferric", 3);
    s.block(100, 84, 76, 20, 5, "obsidian");
    for (const [x, y, alloy] of [[108, 72, "ferric"], [128, 68, "copper"], [150, 74, "glacial"]] as const) {
      s.plate(x, y, 16, 9, 4, "mid", alloy, 4);
      s.plate(x + 3, y - 3, 7, 6, 6, "metal", alloy, 2);
    }
    s.bake(c);
    fire(c, 137, 62, 10);
    for (let i = 0; i < 14; i++) set(c, 118 + (i * 17) % 42, 50 + (i * 11) % 20, "fee761");
    ship(c, 42, 56, 222);
    platform(c, 39, 82, { w: 55, d: 12, alloy: "ferric" });
    figure(c, 48, 91, "solar");
    paint(c, "c0cbdc", box(60, 86, 34, 2));
    for (const y of [84, 88]) paint(c, "fffbe0", box(56, y, 7, 2));
  }),
  "distress-decoy": stage((c, s) => {
    orb(c, 165, 52, 28, rockRamp, 12, 0.3);
    ship(c, 156, 62, 305, { left: true, dark: true });
    s.plate(114, 44, 4, 30, 6, "metal", "ferric");
    s.drum(116, 74, 10, 4, "ferric");
    s.drum(116, 42, 4, 8, "molten", "accent");
    crate(s, 96, 86, 16, "harbor");
    crate(s, 118, 90, 13, "glacial");
    s.bake(c);
    halo(c, 116, 34, 7, "e5623f", "a22633", "ffd0b0");
    wave(c, 116, 34, [13, 20], "e5623f");
    halo(c, 138, 60, 3, "e5623f", "a22633");
    ship(c, 40, 56, 66);
    // Two recorded sneezes played back through a pair of speakers.
    platform(c, 99, 81, { w: 40, d: 12, alloy: "harbor" });
    for (const x of [108, 127]) {
      cylinder(c, x, 90, { r: 6, h: 9, alloy: "molten" });
      wave(c, x, 73, [8, 10], "feae34");
    }
  }),
  "storm-chaser": stage((c, s) => {
    for (const [x, y, rx, ry, seed] of [[38, 18, 36, 16, 8], [162, 22, 36, 20, 9], [164, 94, 34, 16, 10]] as const) {
      cloud(c, x, y, rx, ry, gasRamp, seed);
    }
    ship(c, 92, 68, 193);
    s.girder(92, 54, 92, 24, 1, 3, "ferric");
    s.drum(92, 22, 6, 5, "glacial");
    s.bake(c);
    halo(c, 92, 17, 10, "6ec7ff", "3a5f9a");
    bolt(c, [[140, 6], [118, 14], [126, 20], [96, 17]], 21);
    bolt(c, [[40, 6], [62, 12], [58, 16], [88, 17]], 22);
    bolt(c, [[182, 34], [156, 48], [170, 60], [150, 94]], 23);
    pod(c, s, 34, 96, "abyssal");
    for (let i = 0; i < 15; i++) for (const x of [84 + i, 98 - i]) paint(c, "fffbe0", box(x, 54 + i, 2, 2));
    platform(c, 18, 30, { w: 41, d: 12, alloy: "harbor" });
    dish(c, 31, 39, { r: 7, alloy: "glacial" });
    figure(c, 49, 39, "polar");
  }),
  "sealed-crates": stage((c, s) => {
    ship(c, 42, 56, 511);
    s.girder(94, 32, 184, 32, 2, 2, "ferric");
    s.girder(94, 80, 184, 80, 2, 2, "ferric");
    for (let i = 0; i < 8; i++) crate(s, 98 + (i % 4) * 22, 36 + Math.floor(i / 4) * 22, 19, i === 3 ? "ferric" : "copper");
    // One crate has a porthole, and someone looking out of it.
    s.drum(174, 45, 9, 10, "ferric", "glass");
    s.bake(c);
    halo(c, 174, 38, 7, "fee761", "be4a2f", "fffbe0");
    for (const [y, w] of [[35, 1], [36, 2], [37, 2], [38, 1], [39, 1], [40, 3], [41, 4]] as const) {
      for (let x = -w; x <= w; x++) set(c, 174 + x, y, "181425");
    }
    // A single porthole on the crate with a preference.
    paint(c, "c0cbdc", disc(152, 40, 7));
    paint(c, "124e89", disc(152, 40, 5));
    paint(c, "a8ecf8", disc(150, 38, 2));
    figure(c, 177, 82, "solar");
  }),
  "recut-hull": stage((c, s) => {
    // The tailor's cradle holds a fresh plate over the ship, chalked where it is to be cut.
    s.girder(16, 24, 188, 24, 2, 2, "ferric");
    s.girder(126, 24, 126, 42, 1, 2, "ferric");
    s.plate(108, 42, 36, 26, 5, "metal", "polar", 3);
    s.plate(150, 58, 24, 20, 4, "mid", "copper", 2);
    s.drum(188, 24, 8, 8, "copper");
    s.bake(c);
    ship(c, 46, 62, 815);
    for (let x = 112; x < 140; x += 6) for (const y of [46, 63]) for (let i = 0; i < 3; i++) set(c, x + i, y, "fee761");
    for (let y = 46; y < 64; y += 6) for (const x of [112, 139]) for (let i = 0; i < 3; i++) set(c, x, y + i, "fee761");
    for (let i = 0; i < 18; i++) {
      set(c, 156 + i, 82 + Math.floor(i / 2), "c0cbdc");
      set(c, 156 + i, 91 - Math.floor(i / 2), "c0cbdc");
    }
    for (const y of [82, 91]) halo(c, 154, y, 3, "fee761", "be4a2f", "fffbe0");
    platform(c, 81, 82, { w: 67, d: 12, alloy: "ferric" });
    figure(c, 94, 91, "candy");
    paint(c, "fee761", box(102, 85, 40, 5));
    for (let i = 0; i < 40; i += 3) paint(c, "3e2731", box(102 + i, 85, 1, i % 9 ? 2 : 4));
  }),
  "passenger": stage((c, s) => {
    // The courier's cutter has set them down on a landing stage with their chair and trunk.
    s.block(92, 70, 88, 26, 4, "harbor");
    s.drum(104, 82, 6, 8, "verdant");
    crate(s, 150, 52, 18, "copper");
    // A high-backed chair, and the courier standing beside it in a pressure suit.
    s.plate(132, 46, 12, 18, 5, "shadow", "copper", 3);
    s.plate(134, 48, 8, 12, 6, "trim", "molten", 2);
    s.plate(130, 62, 16, 4, 7, "mid", "copper", 1);
    for (const x of [131, 143]) s.plate(x, 66, 2, 5, 3, "mech", "copper");
    s.drum(114, 41, 7, 9, "polar", "glass");
    s.plate(109, 48, 11, 14, 8, "metal", "polar", 2);
    s.plate(112, 51, 5, 4, 9, "trim", "molten");
    for (const x of [105, 120]) s.plate(x, 50, 4, 10, 7, "mid", "polar", 1);
    for (const x of [109, 115]) s.plate(x, 62, 5, 9, 6, "shadow", "polar", 1);
    pod(c, s, 178, 32, "polar");
    ship(c, 42, 56, 640);
    for (let x = 72; x < 92; x += 8) halo(c, x, 70, 3, "8cc765", "265c42", "eaffd0");
    // Waiting room seats bolted to the deck, all occupied by luggage.
    for (const x of [122, 140, 158]) {
      block(c, x, 90, { w: 14, h: 5, d: 6, alloy: "harbor" });
      containers(c, x + 1, 84, ["copper"], 11);
    }
  }),
  "drift-trader": stage((c, s) => {
    ship(c, 40, 56, 705);
    s.girder(86, 58, 190, 58, 1, 2, "abyssal");
    for (const [x, alloy] of [[104, "solar"], [132, "glacial"], [160, "candy"]] as const) {
      s.girder(x, 58, x, 76, 0, 2, "abyssal");
      crate(s, x - 9, 74, 18, alloy);
    }
    pod(c, s, 166, 32, "abyssal");
    for (const x of [104, 132, 160]) halo(c, x, 46, 5, "fee761", "be4a2f", "fffbe0");
    platform(c, 82, 30, { w: 63, d: 12, alloy: "harbor" });
    sign(c, 111, 39, { text: "RETURNS", alloy: "copper", post: 4 });
    figure(c, 139, 40, "solar");
    for (let i = 0; i < 4; i++) set(c, 147 + 3 * i, 38 + i * i, "fee761");
  }),
  "derelict-tender": stage((c, s) => {
    // A broken-backed tender: two halves, open holds and one lamp still lit.
    for (const x of [96, 120]) s.block(x, 30, 22, 46, 5, "obsidian");
    for (const x of [156, 176]) s.block(x, 46, 18, 40, 4, "obsidian");
    s.girder(142, 52, 156, 60, 2, 3, "ferric");
    s.plate(100, 46, 16, 18, 7, "shadow", "copper", 2);
    s.drum(131, 36, 8, 9, "glacial", "trim");
    crate(s, 146, 88, 11, "copper");
    crate(s, 140, 26, 9, "harbor");
    s.bake(c);
    halo(c, 108, 54, 7, "fee761", "be4a2f", "fffbe0");
    for (const [x, y] of [[148, 44], [152, 72]] as const) halo(c, x, y, 3, "e5623f", "a22633");
    ship(c, 42, 66, 818);
    sign(c, 121, 37, { text: "BACK IN 5", alloy: "copper", post: 4 });
    containers(c, 151, 92, ["ferric", "solar"], 16);
  }),
  "stranded-pilot": stage((c, s) => {
    pod(c, s, 114, 60, "harbor");
    for (const side of [-1, 1]) {
      s.girder(110, 60, 92, 60 + side * 28, 0, 3, "copper");
      s.plate(84, 60 + side * 30 - 5, 14, 10, 4, "mid", "copper", 4);
    }
    s.block(172, 34, 22, 48, 5, "ferric");
    s.drum(180, 58, 6, 9, "verdant");
    s.bake(c);
    for (const [x, y] of [[74, 30], [68, 86], [78, 94]] as const) halo(c, x, y, 4, "d6f6ff", "3a5f9a");
    halo(c, 116, 42, 3, "fee761", "be4a2f");
    ship(c, 40, 24, 88);
    platform(c, 142, 81, { w: 51, d: 13, alloy: "ferric" });
    fuelPump(c, 151, 92, "molten");
    figure(c, 176, 92, "solar");
    figure(c, 109, 57, "candy");
  }),
  "wired-weapon-rack": stage((c, s) => {
    ship(c, 38, 52, 42, { dark: true });
    for (const y of [20, 92]) s.block(86, y - 6, 102, 13, 3, "obsidian");
    for (const x of [94, 118, 142, 166]) {
      s.block(x, 34, 16, 50, 6, "ferric");
      s.plate(x + 5, 16, 6, 22, 7, "metal", "ferric");
      s.plate(x + 4, 16, 8, 3, 8, "trim", "molten");
    }
    s.plate(68, 66, 18, 16, 7, "mid", "molten", 3);
    s.plate(72, 70, 6, 4, 9, "glow", "molten");
    s.bake(c);
    beam(c, 84, 74, 186, 58, "ffd0b0", "a22633");
    halo(c, 77, 72, 7, "e5623f", "a22633", "ffd0b0");
    paint(c, "141526", box(67, 68, 17, 12));
    write(c, "01", 70, 70, "ff7251");
    for (let i = 0; i < 42; i++) set(c, 76 + i, 80 + Math.round(8 * Math.sin(i / 13)), "feae34");
  }),
  "foundry-twins": stage((c, s) => {
    // Two barrels in one jig, under the press that is about to make them one.
    ship(c, 42, 60, 230);
    s.block(92, 76, 92, 20, 5, "obsidian");
    for (const y of [56, 66]) {
      s.plate(108, y, 60, 6, 6, "metal", "ferric", 1);
      s.plate(160, y + 1, 18, 4, 7, "mid", "ferric");
      s.plate(108, y - 1, 12, 8, 8, "shadow", "copper", 2);
    }
    for (const x of [126, 150]) s.plate(x, 52, 5, 24, 9, "trim", "molten", 1);
    s.girder(100, 8, 186, 8, 2, 3, "ferric");
    s.girder(138, 8, 138, 36, 1, 4, "ferric");
    s.plate(122, 34, 32, 12, 8, "mid", "obsidian", 2);
    s.bake(c);
    for (const [x, y, r] of [[138, 52, 6], [129, 49, 3], [149, 50, 3]] as const) halo(c, x, y, r, "feae34", "be4a2f", "fffbe0");
    for (let i = 0; i < 9; i++) set(c, 118 + i * 5, 46 + (i * 7) % 9, "fee761");
    sign(c, 170, 40, { text: "TWINS", alloy: "copper", post: 4 });
    figure(c, 180, 90, "solar");
  }),
  "sealed-gallery": stage((c, s) => {
    // A broken wall of the old station, its round door held a little open on a lit hoard.
    for (const [x, y, w, h] of [[94, 8, 90, 24], [94, 76, 90, 28], [94, 30, 24, 48], [166, 24, 26, 54]] as const) s.block(x, y, w, h, 6, "obsidian");
    s.drum(142, 54, 23, 23, "ferric", "shadow");
    s.bake(c);
    paint(c, "141526", disc(142, 54, 18));
    halo(c, 148, 54, 15, "feae34", "be4a2f", "fee761");
    containers(c, 144, 66, ["solar"], 9);
    const door = sculptor(c.width, c.height);
    door.drum(122, 54, 12, 21, "glacial", "metal");
    door.plate(119, 50, 6, 8, 9, "trim", "molten", 2);
    door.girder(128, 70, 148, 66, 6, 3, "copper");
    door.bake(c);
    ship(c, 42, 56, 377);
    for (const [x, y] of [[96, 34], [188, 82], [176, 20]] as const) halo(c, x, y, 3, "e5623f", "a22633");
    figure(c, 108, 92, "polar");
    halo(c, 116, 78, 4, "6ec7ff", "3a5f9a", "eafaff");
  }),
  "shipwrights-crate": stage((c, s) => {
    ship(c, 42, 56, 958);
    s.block(88, 82, 100, 18, 4, "harbor");
    // Three cells of crate, in the shape it takes on a deck, with its owner sitting on top.
    crate(s, 114, 40, 26, "copper");
    crate(s, 140, 40, 26, "copper");
    crate(s, 114, 66, 26, "copper");
    s.bake(c);
    figure(c, 152, 38, "candy");
    // Stencilled on the lower crate.
    paint(c, "fee761", box(117, 77, 20, 9));
    write(c, "UP", 122, 79, "3e2731");
    for (let i = 0; i < 9; i++) set(c, 127, 45 + i, "fee761");
    for (let i = -3; i <= 3; i++) set(c, 127 + i, 45 + Math.abs(i), "fee761");
    dish(c, 100, 70, { r: 6, alloy: "glacial" });
  }),
  "stowaway-tinker": stage((c, s) => {
    ship(c, 42, 56, 123);
    // A length of your own ducting, opened up: someone has set up house inside.
    s.plate(90, 26, 98, 62, 4, "shadow", "harbor", 6);
    s.plate(96, 32, 86, 50, 3, "deep", "harbor", 3);
    for (let x = 98; x < 182; x += 12) s.plate(x, 26, 3, 6, 6, "metal", "harbor");
    crate(s, 100, 62, 18, "copper");
    s.drum(162, 66, 9, 10, "ferric");
    s.plate(169, 60, 9, 3, 7, "mid", "ferric");
    s.girder(150, 42, 176, 42, 1, 2, "copper");
    for (const x of [154, 162, 170]) s.plate(x, 42, 3, 12, 6, "metal", "polar", 1);
    s.bake(c);
    halo(c, 108, 44, 8, "fee761", "be4a2f", "fffbe0");
    for (let i = 0; i < 9; i++) set(c, 161 + (i % 3), 52 - i, "c0cbdc");
    figure(c, 136, 80, "verdant");
    paint(c, "c0cbdc", box(142, 68, 12, 2));
    paint(c, "c0cbdc", disc(155, 69, 3));
    paint(c, "1b1838", box(155, 68, 4, 2));
    for (let x = 96; x < 182; x += 7) paint(c, "3a3650", box(x, 90, 4, 6));
  }),
  "vow-of-one-gun": stage((c, s) => {
    // One barrel laid on the altar, and the rest of the armoury stacked by the door.
    ship(c, 42, 56, 264);
    s.block(104, 70, 60, 22, 5, "obsidian");
    s.plate(108, 58, 46, 9, 7, "metal", "polar", 2);
    s.plate(152, 60, 20, 5, 6, "mid", "polar");
    s.plate(116, 66, 8, 6, 8, "shadow", "copper", 2);
    s.plate(140, 66, 8, 6, 8, "shadow", "copper", 2);
    for (let i = 0; i < 3; i++) s.plate(96 + i * 7, 14 + i * 2, 5, 30, 4, "shadow", "ferric", 2);
    for (const x of [168, 182]) s.plate(x, 30, 4, 40, 3, "deep", "copper");
    s.bake(c);
    for (const x of [170, 184]) halo(c, x, 26, 5, "fee761", "be4a2f", "fffbe0");
    halo(c, 132, 46, 9, "a8ecf8", "3a5f9a", "ffffff");
    // The monk, hooded and humming.
    for (let y = 0; y < 26; y++) paint(c, "a22633", box(181 - Math.floor(y / 3), 66 + y, 6 + Math.floor(y / 3) * 2, 1));
    paint(c, "e5623f", disc(184, 66, 6));
    paint(c, "1b1838", disc(183, 67, 3));
    for (let i = 0; i < 3; i++) set(c, 170 - i * 6, 52 - (i % 2) * 4, "fee761");
  }),
  "loaned-legend": stage((c, s) => {
    // A warhead too good to be honest, on a rental stand with a ticket tied to it.
    ship(c, 42, 56, 731);
    s.block(98, 74, 86, 18, 5, "harbor");
    s.plate(110, 42, 50, 22, 7, "metal", "molten", 3);
    s.plate(158, 46, 14, 14, 8, "trim", "molten", 2);
    s.plate(170, 50, 12, 6, 7, "glow", "molten", 2);
    for (const x of [118, 148]) s.plate(x, 36, 6, 34, 8, "shadow", "obsidian", 1);
    for (const x of [120, 150]) s.plate(x, 68, 3, 8, 3, "mech", "ferric");
    s.bake(c);
    halo(c, 134, 53, 8, "fee761", "be4a2f", "fffbe0");
    for (let i = 0; i < 10; i++) set(c, 168 + i, 62 + Math.floor(i / 2), "c0cbdc");
    paint(c, "eaffd0", box(168, 66, 27, 10));
    write(c, "RENT", 170, 68, "3e2731");
    figure(c, 100, 72, "candy");
  }),
  "grafting-table": stage((c, s) => {
    // The patient is a gun, the lamp is bright and the saw is out.
    ship(c, 42, 56, 586);
    s.block(94, 68, 82, 12, 5, "polar");
    for (const x of [102, 164]) s.plate(x, 80, 5, 18, 3, "mech", "polar");
    s.plate(108, 56, 40, 11, 7, "metal", "ferric", 2);
    s.plate(146, 59, 24, 5, 6, "mid", "ferric");
    s.plate(114, 52, 8, 6, 8, "trim", "molten", 1);
    s.girder(186, 10, 144, 24, 1, 3, "ferric");
    s.drum(140, 28, 11, 8, "glacial", "trim");
    s.bake(c);
    halo(c, 140, 36, 10, "fee761", "be4a2f", "fffbe0");
    // A tray of what might be grafted on: three glowing parts.
    for (const [x, glow, edge] of [[108, "8cc765", "265c42"], [122, "e5623f", "a22633"], [136, "6ec7ff", "3a5f9a"]] as const) halo(c, x, 90, 4, glow, edge, "ffffff");
    figure(c, 184, 92, "verdant");
    for (let i = 0; i < 12; i++) set(c, 168 + i, 54 - Math.floor(i / 3), "c0cbdc");
    for (let i = 0; i < 12; i += 2) set(c, 168 + i, 55 - Math.floor(i / 3), "c0cbdc");
  }),
};

/** The tinker's visits show where they live. */
const shared: Record<string, string> = { "tinker-work": "stowaway-tinker" };

export function eventPicture(id: string): Pixels {
  const draw = events[shared[id] ?? id];
  if (!draw) throw new Error(`No drawing for ${id}`);
  return draw();
}
