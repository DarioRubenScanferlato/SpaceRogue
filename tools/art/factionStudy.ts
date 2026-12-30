// node tools/art/render.mjs tools/art/factionStudy.ts draws the example fleets of the faction proposal (T272).
// Each ship is a generated hull, seen from above as fleets are in a fight, with its faction built onto it.
// Studies for review, not game assets: nothing in the game imports them.
import { betaRun } from "../../src/content/run";
import { GRID_W, MID, pressureHull, type Genes } from "../../src/game/hull";
import { createRun } from "../../src/game/run";
import { generateEnemy } from "../../src/game/variants";
import { fleetSprite } from "../../src/scenes/art/fleet";
import { opponentSprite, playerSprite } from "../../src/scenes/art/generatedShip";
import { box, canvas, disc, paint, paste, poly, set, get, type Pixels, type Shape } from "../../src/scenes/art/pixels";
import { edge, ink, lamp, raise, strut, tone } from "../../src/scenes/art/relief";
import { cloud, orb, type Alloy } from "../../src/scenes/art/sculpt";
import { PALETTES } from "../../src/scenes/art/shipPalettes";
import { writePng } from "./png";

const W = 108, H = 68, OX = 16, OY = 10, CY = OY + MID;

interface Hull {
  c: Pixels;
  /** The bow is on the left, as an enemy faces. */
  nose: number;
  tail: number;
  /** Half the hull's width at a column. */
  half: (x: number) => number;
  /** A column that far from the bow to the stern, 0 to 1. */
  at: (t: number) => number;
}

/** A generated enemy hull with room around it for what the faction bolts on. */
function hull(seed: number, genes: Genes, paintId: Alloy): Hull {
  const measured = pressureHull(seed, genes);
  const c = canvas(W, H);
  const palette = PALETTES.find(p => p.id === paintId)!;
  paste(c, opponentSprite(seed, { genes, palette, barrels: 1 }), OX, OY);
  // The hull is edged like what is bolted to it (owner, T272).
  const black = palette.c.outline.slice(1), soft = edge(palette.c.mid.slice(1));
  for (let i = 0; i < c.data.length; i++) if (c.data[i] === black) c.data[i] = soft;
  const mirrored = (x: number) => OX + GRID_W - 1 - x;
  const nose = mirrored(measured.noseX), tail = mirrored(measured.tailX);
  return {
    c, nose, tail,
    half: x => measured.hullHW[GRID_W - 1 - (Math.round(x) - OX)] ?? 0,
    at: t => Math.round(nose + (tail - nose) * t),
  };
}

/** The same piece on both sides of the keel. */
const pair = (draw: (side: 1 | -1) => void) => { draw(-1); draw(1); };
const flip = (side: 1 | -1, ...points: [number, number][]) => poly(...points.map(([x, y]): [number, number] => [x, CY + side * y]));
const ellipse = (cx: number, cy: number, rx: number, ry: number): Shape =>
  Object.assign((x: number, y: number) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1, { bounds: [cx - rx, cy - ry, cx + rx, cy + ry] as [number, number, number, number] });

// ---- Armrest Liberation Front: a junker flotilla with banners, megaphones and the armrest itself. ----

function patches(h: Hull, spots: [number, number, number, number, Alloy][]) {
  for (const [t, dy, w, d, alloy] of spots) raise(h.c, box(h.at(t), CY + dy, w, d), alloy, { height: 1, rivets: true });
}

function armrest(h: Hull, from: number, length: number, dy: number) {
  for (const x of [from + 3, from + length - 6]) raise(h.c, box(x, CY + dy - 1, 4, 6), "copper", { face: "metal", height: 1 });
  raise(h.c, box(from, CY + dy - 4, length, 8, 4), "polar", { face: "accent", height: 4 });
  // Stitched upholstery and a wooden end cap.
  for (let x = from + 4; x < from + length - 6; x += 3) set(h.c, x, CY + dy - 1, tone(ink("polar", "accent"), 1.5));
  raise(h.c, box(from + length - 5, CY + dy - 3, 4, 6, 1), "copper", { face: "shadow", height: 1 });
}

function banner(h: Hull, x: number, side: 1 | -1, reach: number, length: number) {
  const root = h.half(x) - 2, tip = root + reach;
  raise(h.c, strut(x, CY + side * root, x, CY + side * tip, 1.6), "ferric", { face: "metal", height: 1 });
  const cloth = flip(side, [x + 1, tip - 5], [x + length * 0.45, tip - 3], [x + length, tip - 6], [x + length - 4, tip - 1], [x + length, tip + 2], [x + length * 0.45, tip + 1], [x + 1, tip + 3]);
  raise(h.c, cloth, "polar", { face: "accent", height: 3 });
  for (let i = 3; i < length - 5; i++) if (i % 5 < 3) set(h.c, x + i, CY + side * (tip - 1 + (i > length * 0.45 ? -1 : 0)), ink("glacial", "light"));
}

function megaphone(h: Hull, x: number, y: number) {
  raise(h.c, box(x, y - 2, 6, 4), "copper", { face: "metal", height: 1 });
  raise(h.c, poly([x - 9, y - 5], [x, y - 2], [x, y + 2], [x - 9, y + 5]), "harbor", { height: 3 });
  paint(h.c, ink("harbor", "mech"), ellipse(x - 8, y, 1.4, 3.4));
}

function busWindows(h: Hull, from: number, to: number, inset: number) {
  pair(side => {
    for (let x = from; x < to; x += 4) {
      const y = CY + side * (h.half(x) - inset) - (side > 0 ? 1 : 0);
      if (get(h.c, x, y) && get(h.c, x, y + side)) { lamp(h.c, x, y, "harbor", "glass"); set(h.c, x + 1, y, ink("harbor", "glass")); }
    }
  });
}

const armrestShips = [
  () => {
    const h = hull(31, { hull: 1, wing: 9, drive: 5, bridge: 1, livery: 5 }, "copper");
    patches(h, [[0.3, 1, 8, 4, "harbor"], [0.66, -5, 7, 4, "verdant"]]);
    busWindows(h, h.at(0.2), h.at(0.85), 3);
    armrest(h, h.at(0.42), 18, 1);
    banner(h, h.at(0.55), -1, 9, 20);
    megaphone(h, h.nose + 3, CY);
    return h.c;
  },
  () => {
    const h = hull(12, { hull: 2, wing: 2, drive: 1, bridge: 1, livery: 5 }, "copper");
    patches(h, [[0.16, -9, 9, 6, "glacial"], [0.62, 3, 11, 6, "harbor"], [0.4, 6, 7, 4, "verdant"], [0.8, -7, 6, 6, "ferric"]]);
    busWindows(h, h.at(0.12), h.at(0.9), 3);
    armrest(h, h.at(0.26), 30, -1);
    pair(side => banner(h, h.at(side < 0 ? 0.62 : 0.74), side, 8, 19));
    megaphone(h, h.nose + 2, CY - 9);
    megaphone(h, h.nose + 4, CY + 8);
    return h.c;
  },
  () => {
    const h = hull(7, { hull: 8, wing: 5, drive: 3, bridge: 2, livery: 5 }, "copper");
    patches(h, [[0.1, -4, 9, 8, "harbor"], [0.7, -10, 10, 6, "glacial"], [0.72, 5, 9, 6, "verdant"], [0.34, 8, 8, 5, "ferric"], [0.46, -3, 7, 6, "solar"]]);
    busWindows(h, h.at(0.1), h.at(0.92), 3);
    armrest(h, h.at(0.2), 32, -9);
    armrest(h, h.at(0.26), 32, 9);
    pair(side => { banner(h, h.at(0.3), side, 9, 18); banner(h, h.at(0.72), side, 6, 16); });
    megaphone(h, h.nose + 2, CY);
    pair(side => megaphone(h, h.nose + 6, CY + side * 13));
    return h.c;
  },
];

// ---- Unflinching Dominion: all chest and chin at the bow, very little behind it. ----

const ribbons: Alloy[] = ["polar", "solar", "glacial", "verdant"];
function medals(h: Hull, x: number, y: number, count: number) {
  for (let i = 0; i < count; i++) {
    const at = x + i * 4;
    paint(h.c, edge(ink("solar", "mid")), box(at - 1, y - 1, 5, 7));
    paint(h.c, ink("polar", "accent"), box(at, y, 3, 2));
    paint(h.c, ink(ribbons[i % ribbons.length]!, i % 4 === 1 ? "mid" : "accent"), box(at, y + 2, 3, 1));
    paint(h.c, ink("solar", "mid"), box(at, y + 3, 3, 2));
    set(h.c, at + 1, y + 3, ink("solar", "light"));
  }
}

function chest(h: Hull, x: number, rx: number, ry: number) {
  pair(side => {
    raise(h.c, ellipse(x, CY + side * (ry - 1), rx, ry), "obsidian", { height: 4, seams: 7 });
    // Gold piping along the front of each plate.
    for (let a = 95; a <= 265; a += 3) {
      const px = Math.round(x + Math.cos(a * Math.PI / 180) * (rx - 2.5)), py = Math.round(CY + side * (ry - 1) + Math.sin(a * Math.PI / 180) * (ry - 2.5));
      set(h.c, px, py, ink("solar", py < CY + side * (ry - 1) ? "light" : "mid"));
    }
  });
}

function chin(h: Hull, x: number, size: number) {
  pair(side => raise(h.c, ellipse(x, CY + side * size * 0.45, size, size * 0.62), "obsidian", { face: "metal", height: 4 }));
  paint(h.c, ink("obsidian", "mech"), box(x - size + 1, CY - 0.5, size, 1));
}

function crown(h: Hull, x: number, r: number) {
  for (let i = 0; i < 7; i++) {
    const a = (-105 + i * 35) * Math.PI / 180;
    raise(h.c, poly([x - Math.cos(a) * 2 - Math.sin(a) * 2, CY + Math.sin(a) * (r - 2) + Math.cos(a) * 1],
      [x - Math.cos(a) * (r + 4), CY + Math.sin(a) * (r + 4)],
      [x - Math.cos(a) * 2 + Math.sin(a) * 2, CY + Math.sin(a) * (r - 2) - Math.cos(a) * 1]), "solar", { height: 1 });
  }
  raise(h.c, disc(x, CY, r - 1), "solar", { height: 3 });
  raise(h.c, disc(x, CY, r - 4), "polar", { face: "accent", height: 1 });
}

/** A dress plume: a quill with barbs that fan wider and ragged towards the end. */
function plume(h: Hull, from: number, length: number, thick: number) {
  const barb = (side: 1 | -1) => {
    for (let i = 3; i < length; i += 3) {
      const t = i / length, reach = 1.5 + thick * Math.sin(Math.PI * Math.min(1, t * 0.85 + 0.08)) * (0.5 + t);
      const wave = Math.sin(t * Math.PI * 1.6) * 3 * t;
      raise(h.c, poly([from + i - 3, CY + wave], [from + i + 2, CY + wave], [from + i + 7, CY + wave + side * reach], [from + i + 2, CY + wave + side * reach * 0.8]),
        "polar", { face: "accent", height: 2 });
    }
  };
  barb(-1);
  barb(1);
  for (let i = 0; i < length; i++) {
    const y = Math.round(CY + Math.sin(i / length * Math.PI * 1.6) * 3 * i / length);
    set(h.c, from + i, y, ink("solar", "mid"));
  }
}

function epaulette(h: Hull, x: number, side: 1 | -1, y: number) {
  raise(h.c, ellipse(x, CY + side * y, 7, 4), "solar", { height: 3 });
  for (let i = -5; i <= 5; i += 2) paint(h.c, ink("solar", "shadow"), box(x + i + 4, CY + side * y + (side > 0 ? 3 : -5), 1, 3));
}

const dominionShips = [
  () => {
    const h = hull(5, { hull: 0, wing: 9, drive: 0, bridge: 0, livery: 0 }, "obsidian");
    chest(h, h.at(0.28), 11, 8);
    chin(h, h.nose + 3, 6);
    medals(h, h.at(0.22), CY - 9, 3);
    crown(h, h.at(0.45), 6);
    plume(h, h.at(0.5), 30, 3);
    return h.c;
  },
  () => {
    const h = hull(9, { hull: 0, wing: 9, drive: 5, bridge: 0, livery: 0 }, "obsidian");
    // The gun is not compensating for anything.
    raise(h.c, box(2, CY - 4, h.at(0.3) - 2, 8), "obsidian", { face: "metal", height: 3 });
    for (let x = 2; x < h.nose + 2; x += 6) raise(h.c, box(x, CY - 5, 3, 10), "solar", { height: 1 });
    paint(h.c, ink("obsidian", "mech"), ellipse(3, CY, 1.6, 2.4));
    chest(h, h.at(0.34), 15, 12);
    medals(h, h.at(0.26), CY - 14, 4);
    medals(h, h.at(0.26), CY + 7, 4);
    crown(h, h.at(0.52), 7);
    plume(h, h.at(0.58), 26, 4);
    return h.c;
  },
  () => {
    const h = hull(3, { hull: 0, wing: 9, drive: 0, bridge: 0, livery: 0 }, "obsidian");
    chest(h, h.at(0.34), 19, 15);
    pair(side => epaulette(h, h.at(0.42), side, 25));
    chin(h, h.nose + 7, 11);
    medals(h, h.at(0.24), CY - 18, 6);
    medals(h, h.at(0.24), CY - 10, 6);
    medals(h, h.at(0.28), CY + 9, 5);
    crown(h, h.at(0.56), 9);
    plume(h, h.at(0.64), 36, 5);
    return h.c;
  },
];

// ---- Omnigrasp Holdings: other people's containers, a grabbing arm and a price ticker. ----

function container(h: Hull, x: number, y: number, w: number, d: number, alloy: Alloy, tall = 3) {
  raise(h.c, box(x, y, w, d), alloy, { height: tall, seams: 3 });
  raise(h.c, box(x + w - 3, y + 2, 2, d - 4), alloy, { face: "deep", height: 0 });
}

function arm(h: Hull, side: 1 | -1, fromX: number, fromY: number, reach: number) {
  const elbow: [number, number] = [fromX - reach * 0.5, CY + side * (fromY + 7)];
  const wrist: [number, number] = [fromX - reach, CY + side * fromY];
  raise(h.c, strut(fromX, CY + side * fromY, elbow[0], elbow[1], 4), "verdant", { face: "metal", height: 3 });
  raise(h.c, strut(elbow[0], elbow[1], wrist[0], wrist[1], 3), "verdant", { face: "metal", height: 3 });
  for (const [x, y] of [[fromX, CY + side * fromY], elbow] as const) raise(h.c, disc(x, y, 3), "solar", { height: 3 });
  for (const jaw of [-1, 1]) {
    raise(h.c, poly([wrist[0], wrist[1] + jaw * 1], [wrist[0] - 3, wrist[1] + jaw * 6], [wrist[0] - 9, wrist[1] + jaw * 3], [wrist[0] - 8, wrist[1] + jaw * 1],
      [wrist[0] - 3, wrist[1] + jaw * 3.5]), "solar", { height: 2 });
  }
  raise(h.c, disc(wrist[0], wrist[1], 2.5), "solar", { height: 2 });
}

function ticker(h: Hull, from: number, to: number) {
  pair(side => {
    for (let x = from; x < to; x++) {
      const y = CY + side * (h.half(x) - 4) - (side > 0 ? 1 : 0);
      for (const dy of [-1, 0, 1]) if (get(h.c, x, y + dy)) set(h.c, x, y + dy, ink("verdant", "mech"));
      const code = (x * 5) % 11;
      if (code < 3 && get(h.c, x, y)) set(h.c, x, y, ink("solar", "mid"));
      if (code === 7 && get(h.c, x, y)) { set(h.c, x, y, ink("toxic", "glass")); set(h.c, x, y - 1, ink("toxic", "glass")); }
    }
  });
}

const omnigraspShips = [
  () => {
    const h = hull(21, { hull: 2, wing: 9, drive: 5, bridge: 2, livery: 0 }, "verdant");
    ticker(h, h.at(0.08), h.at(0.9));
    container(h, h.at(0.36), CY - 8, 13, 9, "abyssal");
    container(h, h.at(0.42), CY + 2, 13, 7, "harbor");
    arm(h, 1, h.at(0.1), 7, 16);
    return h.c;
  },
  () => {
    const h = hull(14, { hull: 8, wing: 9, drive: 1, bridge: 2, livery: 0 }, "verdant");
    ticker(h, h.at(0.08), h.at(0.92));
    container(h, h.at(0.24), CY - 11, 13, 10, "solar", 4);
    container(h, h.at(0.24), CY + 1, 13, 10, "abyssal");
    container(h, h.at(0.5), CY - 9, 14, 8, "copper", 5);
    container(h, h.at(0.5), CY + 1, 14, 9, "harbor");
    container(h, h.at(0.76), CY - 6, 9, 12, "glacial");
    pair(side => arm(h, side, h.at(0.1), 9, 15));
    return h.c;
  },
  () => {
    const h = hull(2, { hull: 2, wing: 9, drive: 3, bridge: 2, livery: 0 }, "verdant");
    ticker(h, h.at(0.06), h.at(0.94));
    // Quarterly results: each stack taller than the one behind it, so the shadows climb towards you.
    [["glacial", 0.76, 2], ["abyssal", 0.57, 4], ["copper", 0.38, 6], ["solar", 0.19, 8]].forEach(([alloy, t, tall], i) =>
      container(h, h.at(t as number), CY - 6 - i * 2, 11, 12 + i * 4, alloy as Alloy, tall as number));
    // The arrow painted across them goes up.
    raise(h.c, strut(h.at(0.82), CY + 7, h.at(0.34), CY - 4, 3), "toxic", { height: 2 });
    raise(h.c, poly([h.at(0.34) + 2, CY - 9], [h.at(0.2), CY - 8], [h.at(0.34) - 3, CY + 1]), "toxic", { height: 2 });
    pair(side => { arm(h, side, h.at(0.08), 14, 16); arm(h, side, h.at(0.5), 17, 24); });
    return h.c;
  },
];

// ---- The Long Table: copper cookware, cloches, forks to the front and plenty of steam. ----

function cloche(h: Hull, x: number, r: number) {
  // The lid's shadow on the hull.
  for (let y = CY - r; y <= CY + r + 6; y++) for (let at = x - r; at <= x + r + 4; at++) {
    const under = get(h.c, at, y);
    if (under && Math.hypot(at - x - 3, y - CY - 5) <= r) set(h.c, at, y, tone(under, 0.55));
  }
  raise(h.c, disc(x, CY, r + 2), "copper", { height: 0 });
  orb(h.c, x, CY, r, ["38474f", "5b6d7a", "8a9ba8", "cfd9e0", "f2fbff"], 4);
  raise(h.c, disc(x - 1, CY - 2, Math.max(2.5, r / 4)), "polar", { face: "accent", height: 3 });
}

function handle(h: Hull, from: number, length: number) {
  raise(h.c, box(from - 3, CY - 4, 6, 8), "copper", { face: "metal", height: 2, rivets: true });
  raise(h.c, box(from + 2, CY - 3, length, 6, 3), "copper", { face: "shadow", height: 3 });
  paint(h.c, ink("copper", "deep"), ellipse(from + length - 2, CY, 1.5, 1.5));
}

function fork(h: Hull, tip: number, y: number, to: number) {
  raise(h.c, strut(tip + 10, y, to, y, 3), "ferric", { face: "metal", height: 2 });
  raise(h.c, poly([tip + 7, y - 4], [tip + 12, y - 1.5], [tip + 12, y + 1.5], [tip + 7, y + 4]), "ferric", { face: "metal", height: 2 });
  for (const dy of [-3, 0, 3]) raise(h.c, strut(tip, y + dy, tip + 8, y + dy, 1.8), "ferric", { face: "metal", height: 1 });
}

function steam(h: Hull, x: number, y: number, size: number) {
  const ramp = ["8a9ba8", "cfd9e0", "f2fbff"];
  cloud(h.c, x, y, size + 1, size, ramp, x + y);
  cloud(h.c, x + size + 3, y - 2, size - 1, size - 1, ramp, x * 3);
  cloud(h.c, x + size * 2 + 4, y - 3, Math.max(2, size - 2), Math.max(2, size - 2), ramp, y * 5);
}

const tableShips = [
  () => {
    const h = hull(17, { hull: 5, wing: 9, drive: 5, bridge: 0, livery: 0 }, "copper");
    handle(h, h.tail - 4, 22);
    fork(h, h.nose - 11, CY, h.at(0.3));
    cloche(h, h.at(0.52), 9);
    steam(h, h.at(0.62), CY - 14, 4);
    return h.c;
  },
  () => {
    const h = hull(8, { hull: 5, wing: 9, drive: 1, bridge: 0, livery: 0 }, "copper");
    handle(h, h.tail - 4, 20);
    pair(side => fork(h, h.nose - 9, CY + side * 9, h.at(0.34)));
    cloche(h, h.at(0.5), 14);
    steam(h, h.at(0.56), CY - 20, 5);
    steam(h, h.at(0.7), CY + 18, 4);
    return h.c;
  },
  () => {
    const h = hull(6, { hull: 5, wing: 5, drive: 3, bridge: 0, livery: 0 }, "copper");
    pair(side => fork(h, 3, CY + side * 14, h.at(0.4)));
    // A carving knife held ready along the keel.
    raise(h.c, poly([2, CY + 1], [10, CY - 4], [h.at(0.3), CY - 4], [h.at(0.3), CY + 4]), "ferric", { face: "metal", height: 3 });
    cloche(h, h.at(0.52), 20);
    handle(h, h.tail - 4, 14);
    steam(h, h.at(0.3), CY - 26, 6);
    steam(h, h.at(0.66), CY - 25, 5);
    steam(h, h.at(0.66), CY + 25, 5);
    return h.c;
  },
];

export const fleets = { armrest: armrestShips, dominion: dominionShips, omnigrasp: omnigraspShips, table: tableShips };

/** Light, line and heavy, left to right, all at one scale. */
function row(ships: Pixels[]): Pixels {
  const sheet = canvas(ships.length * W, H, "0b1626");
  ships.forEach((one, i) => paste(sheet, one, i * W, 0));
  return sheet;
}

export function render(): void {
  for (const [name, ships] of Object.entries(fleets)) writePng(`docs/design/pictures/t272-fleet-${name}.png`, row(ships.map(draw => draw())), 4);
  // The comparison the art rules ask for: a player's ship, today's enemy and a faction ship at the same scale.
  const run = createRun(betaRun, 3);
  if (run.stage.name !== "pickShip") throw new Error("Expected ship offers");
  const offer = run.stage.offers[1]!;
  const player = canvas(W, H);
  paste(player, playerSprite(offer), OX, OY);
  const today = canvas(W, H);
  paste(today, fleetSprite(generateEnemy(betaRun.enemies.find(enemy => enemy.id === "corsair-cutter")!, 216)), OX, OY);
  writePng("docs/design/pictures/t272-compare.png", row([player, today, omnigraspShips[1]!()]), 4);
}
