/**
 * The four factions' ships (T273): a generated hull, seen from above as fleets are in a fight, with its faction
 * built onto it. The owner approved these from the studies of T272, which `tools/art/factionStudy.ts` still draws
 * from here. No Phaser here.
 */
import type { Faction } from "../../game/factions";
import { GRID_W, MID, pressureHull, type Genes } from "../../game/hull";
import { Rng } from "../../game/rng";
import { opponentSprite } from "./generatedShip";
import { box, canvas, disc, paint, paste, poly, set, get, type Pixels, type Shape } from "./pixels";
import { edge, ink, lamp, raise, strut, tone } from "./relief";
import { cloud, orb, type Alloy } from "./sculpt";
import { PALETTES } from "./shipPalettes";

export const W = 108, H = 68, OX = 16, OY = 10;
const CY = OY + MID;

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

// ---- What differs between two ships of one class. ----

/** Ships that split from one encounter sit on consecutive seeds (T200), so the choices that show most turn on the
 * seed itself: no two of three match. */
const turn = <T>(seed: number, choices: readonly T[], from = 0) => choices[(seed + from) % choices.length]!;
/** A few pixels or one more or less of something, from -`by` to `by`. */
const nudge = (seed: number, salt: number, by: number) => new Rng(seed ^ salt).int(-by, by);
const side = (seed: number): 1 | -1 => turn<1 | -1>(seed, [-1, 1]);

// ---- Armrest Liberation Front: a junker flotilla with banners, megaphones and the armrest itself. ----

const scrap: readonly Alloy[] = ["harbor", "verdant", "glacial", "ferric", "solar"];
/** Scrap plates, in whatever colours this crew found and wherever they would stick. */
function patches(h: Hull, seed: number, spots: [number, number, number, number][]) {
  spots.forEach(([t, dy, w, d], i) => raise(h.c, box(h.at(t) + nudge(seed, 11 + i, 3), CY + dy + nudge(seed, 31 + i, 2), w, d),
    turn(seed, scrap, i * 2), { height: 1, rivets: true }));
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
  (seed: number) => {
    const h = hull(seed, { hull: 1, wing: 9, drive: 5, bridge: 1, livery: 5 }, "copper");
    patches(h, seed, [[0.3, 1, 8, 4], [0.66, -5, 7, 4]]);
    busWindows(h, h.at(0.2), h.at(0.85), 3);
    armrest(h, h.at(0.42) + nudge(seed, 1, 4), 18 + nudge(seed, 2, 3), turn(seed, [1, -4, 4]));
    banner(h, h.at(0.55) + nudge(seed, 3, 3), side(seed), 9, 20 + nudge(seed, 4, 3));
    megaphone(h, h.nose + 3, CY + turn(seed, [0, -5, 5]));
    return h.c;
  },
  (seed: number) => {
    const h = hull(seed, { hull: 2, wing: 2, drive: 1, bridge: 1, livery: 5 }, "copper");
    patches(h, seed, [[0.16, -9, 9, 6], [0.62, 3, 11, 6], [0.4, 6, 7, 4], [0.8, -7, 6, 6]]);
    busWindows(h, h.at(0.12), h.at(0.9), 3);
    armrest(h, h.at(0.26) + nudge(seed, 1, 3), 30 + nudge(seed, 2, 3), turn(seed, [-1, -5, 4]));
    pair(s => banner(h, h.at(s === side(seed) ? 0.62 : 0.74), s, 8 + nudge(seed, 5 + s, 1), 19 + nudge(seed, 3 + s, 3)));
    megaphone(h, h.nose + 2, CY + 9 * side(seed + 1));
    if (turn(seed, [true, false, true])) megaphone(h, h.nose + 4, CY - 8 * side(seed + 1));
    return h.c;
  },
  (seed: number) => {
    const h = hull(seed, { hull: 8, wing: 5, drive: 3, bridge: 2, livery: 5 }, "copper");
    patches(h, seed, [[0.1, -4, 9, 8], [0.7, -10, 10, 6], [0.72, 5, 9, 6], [0.34, 8, 8, 5], [0.46, -3, 7, 6]]);
    busWindows(h, h.at(0.1), h.at(0.92), 3);
    armrest(h, h.at(0.2) + nudge(seed, 1, 3), 32 + nudge(seed, 2, 3), -9);
    // Some crews only ever found the one armrest.
    if (turn(seed, [true, true, false])) armrest(h, h.at(0.26) + nudge(seed, 6, 3), 32 + nudge(seed, 7, 3), 9);
    else armrest(h, h.at(0.34), 22, 3);
    pair(s => { banner(h, h.at(0.3) + nudge(seed, 8 + s, 3), s, 9, 18); banner(h, h.at(0.72), s, 6, 16 + nudge(seed, 3 + s, 3)); });
    megaphone(h, h.nose + 2, CY);
    pair(s => { if (s === side(seed) || turn(seed, [true, false, true])) megaphone(h, h.nose + 6, CY + s * 13); });
    return h.c;
  },
];

// ---- Unflinching Dominion: all chest and chin at the bow, very little behind it. ----

const ribbons: Alloy[] = ["polar", "solar", "glacial", "verdant"];
/** The colour of a ship's dress: its plume and the jewel in its crown. */
const dress: readonly Alloy[] = ["polar", "glacial", "verdant"];
function medals(h: Hull, x: number, y: number, count: number, first = 0) {
  for (let i = 0; i < count; i++) {
    const at = x + i * 4;
    paint(h.c, edge(ink("solar", "mid")), box(at - 1, y - 1, 5, 7));
    paint(h.c, ink("polar", "accent"), box(at, y, 3, 2));
    const ribbon = (i + first) % ribbons.length;
    paint(h.c, ink(ribbons[ribbon]!, ribbon === 1 ? "mid" : "accent"), box(at, y + 2, 3, 1));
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

function crown(h: Hull, x: number, r: number, jewel: Alloy) {
  for (let i = 0; i < 7; i++) {
    const a = (-105 + i * 35) * Math.PI / 180;
    raise(h.c, poly([x - Math.cos(a) * 2 - Math.sin(a) * 2, CY + Math.sin(a) * (r - 2) + Math.cos(a) * 1],
      [x - Math.cos(a) * (r + 4), CY + Math.sin(a) * (r + 4)],
      [x - Math.cos(a) * 2 + Math.sin(a) * 2, CY + Math.sin(a) * (r - 2) - Math.cos(a) * 1]), "solar", { height: 1 });
  }
  raise(h.c, disc(x, CY, r - 1), "solar", { height: 3 });
  raise(h.c, disc(x, CY, r - 4), jewel, { face: "accent", height: 1 });
}

/** A dress plume: a quill with barbs that fan wider and ragged towards the end. */
function plume(h: Hull, from: number, length: number, thick: number, colour: Alloy) {
  const barb = (side: 1 | -1) => {
    for (let i = 3; i < length; i += 3) {
      const t = i / length, reach = 1.5 + thick * Math.sin(Math.PI * Math.min(1, t * 0.85 + 0.08)) * (0.5 + t);
      const wave = Math.sin(t * Math.PI * 1.6) * 3 * t;
      raise(h.c, poly([from + i - 3, CY + wave], [from + i + 2, CY + wave], [from + i + 7, CY + wave + side * reach], [from + i + 2, CY + wave + side * reach * 0.8]),
        colour, { face: "accent", height: 2 });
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
  (seed: number) => {
    const h = hull(seed, { hull: 0, wing: 9, drive: 0, bridge: 0, livery: 0 }, "obsidian");
    chest(h, h.at(0.28), 11, 8);
    chin(h, h.nose + 3, 6);
    medals(h, h.at(0.22), side(seed) < 0 ? CY - 9 : CY + 3, 3 + nudge(seed, 1, 1), seed);
    crown(h, h.at(0.45), 6 + nudge(seed, 2, 1), turn(seed, dress));
    plume(h, h.at(0.5), 30 + nudge(seed, 3, 4), 3, turn(seed, dress));
    return h.c;
  },
  (seed: number) => {
    const h = hull(seed, { hull: 0, wing: 9, drive: 5, bridge: 0, livery: 0 }, "obsidian");
    // The gun is not compensating for anything.
    raise(h.c, box(2, CY - 4, h.at(0.3) - 2, 8), "obsidian", { face: "metal", height: 3 });
    for (let x = 2; x < h.nose + 2; x += 6) raise(h.c, box(x, CY - 5, 3, 10), "solar", { height: 1 });
    paint(h.c, ink("obsidian", "mech"), ellipse(3, CY, 1.6, 2.4));
    chest(h, h.at(0.34), 15, 12);
    medals(h, h.at(0.26), CY - 14, turn(seed, [4, 3, 5]), seed);
    medals(h, h.at(0.26), CY + 7, turn(seed, [4, 5, 3]), seed + 2);
    crown(h, h.at(0.52), 7 + nudge(seed, 2, 1), turn(seed, dress));
    plume(h, h.at(0.58), 26 + nudge(seed, 3, 4), 4, turn(seed, dress));
    return h.c;
  },
  (seed: number) => {
    const h = hull(seed, { hull: 0, wing: 9, drive: 0, bridge: 0, livery: 0 }, "obsidian");
    chest(h, h.at(0.34), 19, 15);
    pair(s => epaulette(h, h.at(0.42) + turn(seed, [0, -5, 5]), s, 25));
    chin(h, h.nose + 7, 11 + nudge(seed, 4, 1));
    medals(h, h.at(0.24), CY - 18, turn(seed, [6, 5, 6]), seed);
    medals(h, h.at(0.24), CY - 10, turn(seed, [6, 4, 5]), seed + 1);
    medals(h, h.at(0.28), CY + 9, turn(seed, [5, 6, 3]), seed + 3);
    crown(h, h.at(0.56), 9 + nudge(seed, 2, 1), turn(seed, dress));
    plume(h, h.at(0.64), 36 + nudge(seed, 3, 4), 5, turn(seed, dress));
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

/** Other people's freight: no two ships hold the same lot. */
const freight: readonly Alloy[] = ["abyssal", "harbor", "solar", "copper", "glacial"];

const omnigraspShips = [
  (seed: number) => {
    const h = hull(seed, { hull: 2, wing: 9, drive: 5, bridge: 2, livery: 0 }, "verdant");
    ticker(h, h.at(0.08), h.at(0.9));
    container(h, h.at(0.36) + nudge(seed, 1, 3), CY - 8, 13 + nudge(seed, 2, 2), 9, turn(seed, freight));
    container(h, h.at(0.42) + nudge(seed, 3, 3), CY + 2, 13 + nudge(seed, 4, 2), 7, turn(seed, freight, 2));
    arm(h, side(seed + 1), h.at(0.1), 7, 16 + nudge(seed, 5, 2));
    return h.c;
  },
  (seed: number) => {
    const h = hull(seed, { hull: 8, wing: 9, drive: 1, bridge: 2, livery: 0 }, "verdant");
    ticker(h, h.at(0.08), h.at(0.92));
    const load = (i: number) => turn(seed, freight, i);
    container(h, h.at(0.24) + nudge(seed, 1, 2), CY - 11, 13, 10, load(2), turn(seed, [4, 6, 2]));
    container(h, h.at(0.24) + nudge(seed, 2, 2), CY + 1, 13, 10, load(0));
    container(h, h.at(0.5) + nudge(seed, 3, 2), CY - 9, 14, 8, load(3), turn(seed, [5, 2, 4]));
    container(h, h.at(0.5) + nudge(seed, 4, 2), CY + 1, 14, 9, load(1));
    if (turn(seed, [true, true, false])) container(h, h.at(0.76), CY - 6, 9, 12, load(4));
    pair(s => arm(h, s, h.at(0.1), 9, 15 + nudge(seed, 5 + s, 3)));
    return h.c;
  },
  (seed: number) => {
    const h = hull(seed, { hull: 2, wing: 9, drive: 3, bridge: 2, livery: 0 }, "verdant");
    ticker(h, h.at(0.06), h.at(0.94));
    // Quarterly results: each stack taller than the one behind it, so the shadows climb towards you.
    [[0.76, 2], [0.57, 4], [0.38, 6], [0.19, 8]].forEach(([t, tall], i) =>
      container(h, h.at(t!) + nudge(seed, 1 + i, 1), CY - 6 - i * 2, 11, 12 + i * 4, turn(seed, freight, 4 - i), tall!));
    // The arrow painted across them goes up.
    raise(h.c, strut(h.at(0.82), CY + 7, h.at(0.34), CY - 4, 3), "toxic", { height: 2 });
    raise(h.c, poly([h.at(0.34) + 2, CY - 9], [h.at(0.2), CY - 8], [h.at(0.34) - 3, CY + 1]), "toxic", { height: 2 });
    pair(s => { arm(h, s, h.at(0.08), 14, 16 + nudge(seed, 7 + s, 3)); arm(h, s, h.at(0.5), 17, 24 + nudge(seed, 9 + s, 3)); });
    return h.c;
  },
];

// ---- The Long Table: copper cookware, cloches, forks to the front and plenty of steam. ----

/** The colour of a lid's knob. */
const knobs: readonly Alloy[] = ["polar", "verdant", "glacial"];
function cloche(h: Hull, x: number, r: number, knob: Alloy) {
  // The lid's shadow on the hull.
  for (let y = CY - r; y <= CY + r + 6; y++) for (let at = x - r; at <= x + r + 4; at++) {
    const under = get(h.c, at, y);
    if (under && Math.hypot(at - x - 3, y - CY - 5) <= r) set(h.c, at, y, tone(under, 0.55));
  }
  raise(h.c, disc(x, CY, r + 2), "copper", { height: 0 });
  orb(h.c, x, CY, r, ["38474f", "5b6d7a", "8a9ba8", "cfd9e0", "f2fbff"], 4);
  raise(h.c, disc(x - 1, CY - 2, Math.max(2.5, r / 4)), knob, { face: "accent", height: 3 });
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
  (seed: number) => {
    const h = hull(seed, { hull: 5, wing: 9, drive: 5, bridge: 0, livery: 0 }, "copper");
    handle(h, h.tail - 4, 22 + nudge(seed, 1, 4));
    fork(h, h.nose - 11 + nudge(seed, 2, 2), CY + turn(seed, [0, -4, 4]), h.at(0.3));
    cloche(h, h.at(0.52) + nudge(seed, 3, 2), 9 + turn(seed, [0, 2, -1]), turn(seed, knobs));
    steam(h, h.at(0.62), CY + 14 * side(seed + 1), 4 + nudge(seed, 4, 1));
    return h.c;
  },
  (seed: number) => {
    const h = hull(seed, { hull: 5, wing: 9, drive: 1, bridge: 0, livery: 0 }, "copper");
    handle(h, h.tail - 4, 20 + nudge(seed, 1, 4));
    pair(s => fork(h, h.nose - 9 + nudge(seed, 2 + s, 3), CY + s * turn(seed, [9, 7, 11]), h.at(0.34)));
    cloche(h, h.at(0.5) + nudge(seed, 3, 2), 14 + turn(seed, [0, 2, -2]), turn(seed, knobs));
    steam(h, h.at(0.56) + nudge(seed, 4, 4), CY + 20 * side(seed), 5);
    steam(h, h.at(0.7) + nudge(seed, 5, 4), CY - 18 * side(seed), 4);
    return h.c;
  },
  (seed: number) => {
    const h = hull(seed, { hull: 5, wing: 5, drive: 3, bridge: 0, livery: 0 }, "copper");
    pair(s => fork(h, 4 + nudge(seed, 2 + s, 1), CY + s * turn(seed, [14, 12, 17]), h.at(0.4)));
    // A carving knife held ready along the keel.
    raise(h.c, poly([2, CY + 1], [10, CY - 4], [h.at(0.3), CY - 4], [h.at(0.3), CY + 4]), "ferric", { face: "metal", height: 3 });
    cloche(h, h.at(0.52) + nudge(seed, 3, 2), 20 + turn(seed, [0, 2, -2]), turn(seed, knobs));
    handle(h, h.tail - 4, 14 + nudge(seed, 1, 3));
    steam(h, h.at(0.3), CY + 26 * side(seed), 6);
    steam(h, h.at(0.66) + nudge(seed, 4, 3), CY - 25, 5);
    if (turn(seed, [true, false, true])) steam(h, h.at(0.66), CY + 25, 5);
    return h.c;
  },
];

/** Light, line and heavy of each faction. */
export const factionYards: Record<Faction["id"], readonly ((seed: number) => Pixels)[]> = {
  armrest: armrestShips, dominion: dominionShips, omnigrasp: omnigraspShips, "long-table": tableShips,
};

/** The picture cut down to what was drawn. */
export function trim(image: Pixels): Pixels {
  let left = image.width, right = 0, top = image.height, bottom = 0;
  image.data.forEach((colour, at) => {
    if (!colour) return;
    const x = at % image.width, y = Math.floor(at / image.width);
    left = Math.min(left, x);
    right = Math.max(right, x);
    top = Math.min(top, y);
    bottom = Math.max(bottom, y);
  });
  const cut = canvas(right - left + 1, bottom - top + 1);
  for (let y = top; y <= bottom; y++) {
    for (let x = left; x <= right; x++) cut.data[(y - top) * cut.width + x - left] = image.data[y * image.width + x]!;
  }
  return cut;
}

export function factionSprite(id: Faction["id"], size: "Light" | "Line" | "Heavy", seed: number): Pixels {
  return trim(factionYards[id][{ Light: 0, Line: 1, Heavy: 2 }[size]]!(seed));
}
