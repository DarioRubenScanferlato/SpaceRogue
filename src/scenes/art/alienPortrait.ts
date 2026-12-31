/**
 * Talking characters of The Long Table (T298), the gourmet civilisation of docs/content/factions.md. All of them
 * have heavy lids, a broad lipped mouth and two tasting feelers. The head, eyes, crest, side frills, skin, table
 * dress, eyewear and jewels differ, and a few have a scar or a tattoo. Crest, frills and feelers move with the
 * mood, so an expression changes the outline too.
 */
import type { HullRng } from "../../game/hull";
import {
  CX, SIZE, at, both, clampTone, curve, dot, either, ellipse, except, fill, finish, layer, over, polygon, profile, rect,
  shade, squircle, stream, stroke, type Area, type Expression, type Layer, type Point, type Portrait, type Pose,
} from "./portrait";

/** Half widths from crown to chin: crown, temples, eyes, cheeks, jowls, chin; then top and bottom. */
const heads = {
  pear: [9, 13, 18, 24, 29, 15, 16, 73],
  dome: [23, 30, 27, 17, 15, 7, 12, 72],
  tureen: [19, 25, 30, 33, 30, 16, 27, 72],
  carafe: [15, 17, 15, 12, 18, 8, 10, 76],
  wedge: [28, 31, 27, 19, 12, 4, 20, 74],
  bell: [14, 20, 21, 23, 28, 26, 17, 68],
} as const;

const eyeSets = ["two", "three", "four", "stalks"] as const;
const pupils = ["bar", "slit", "round"] as const;
const feelerKinds = ["whiskers", "bulbed", "curled", "forked", "fringe"] as const;
const crests = ["fan", "sprigs", "horns", "sail", "locks", "bare"] as const;
const frills = ["fins", "lobes", "pods", "none"] as const;
const patterns = ["plain", "spots", "bands", "speckles", "ridges", "mask"] as const;
const dresses = ["ruff", "napkin", "banquet collar", "kitchen jacket", "cutlery sash", "cape"] as const;
const hats = ["none", "cloche", "toque", "skullcap"] as const;
type Jewel = "feeler rings" | "frill rings" | "beads" | "brow studs" | "pendant" | "lip ring" | "nose ring";
const scars = ["brow scar", "jowl scar"] as const;
const tattoos = ["cheek dots", "brow glyph"] as const;

export interface AlienLook {
  head: keyof typeof heads;
  eyes: (typeof eyeSets)[number];
  eyeSize: number;
  eyeGap: number;
  /** A bright eye with a dark iris, or a dark one with a bright ring. */
  eyeTone: "pale" | "dark";
  pupil: (typeof pupils)[number];
  feelers: (typeof feelerKinds)[number];
  feelerLength: number;
  /** How far they swing out and hang down at rest. */
  feelerSweep: [out: number, down: number];
  feelerShade: -1 | 0 | 1;
  crest: (typeof crests)[number];
  frill: (typeof frills)[number];
  pattern: (typeof patterns)[number];
  skin: "pale" | "dusky";
  muzzle: boolean;
  mouth: { width: number; lip: number; tusks: boolean };
  dress: (typeof dresses)[number];
  hat: (typeof hats)[number];
  lens: "none" | "monocle" | "pince-nez" | "spectacles" | "goggles" | "eyepatch";
  jewels: Jewel[];
  scar: "none" | (typeof scars)[number];
  tattoo: "none" | (typeof tattoos)[number];
  side: -1 | 1;
}

const one = <T>(rng: HullRng, items: readonly T[]): T => items[rng.int(0, items.length - 1)]!;

export function alienLook(seed: number): AlienLook {
  const body = stream(seed, "alien body");
  const face = stream(seed, "alien face");
  const crown = stream(seed, "alien crown");
  const wear = stream(seed, "alien wear");
  const head = one(body, Object.keys(heads) as (keyof typeof heads)[]);
  const eyes = face.weighted([["two", 5], ["three", 2], ["four", 2], ["stalks", 1.5]] as const);
  // Stalks leave no room for a hat.
  const hat = eyes === "stalks" ? "none" : wear.weighted<AlienLook["hat"]>([["none", 7], ["cloche", 2], ["toque", 1.5], ["skullcap", 1.5]]);
  // A tall hat and a tall crest would fight over the same space.
  const crest = one(crown, hat === "none" ? crests : ["locks", "bare"] as const);
  const feelers = one(face, feelerKinds);
  const frill = one(crown, frills);
  const dress = one(wear, dresses);
  const worn = stream(seed, "alien accessories");
  // Only what this one has somewhere to wear.
  const jewels: Jewel[] = [];
  const offer = (jewel: Jewel, chance: number, room = true) => { if (worn.chance(chance) && room) jewels.push(jewel); };
  offer("feeler rings", 0.25, feelers !== "fringe");
  // A banquet collar stands in front of the ends of lobes and locks.
  const low = dress !== "banquet collar";
  offer("frill rings", 0.4, frill === "lobes" && low);
  offer("beads", 0.5, crest === "locks" && low);
  offer("brow studs", 0.15, hat === "none");
  offer("pendant", 0.3, dress !== "ruff" && dress !== "napkin");
  offer("lip ring", 0.1);
  offer("nose ring", 0.1);
  // There is no brow to scar below eyes on stalks, and no room for a glyph under a third eye or among the pits.
  const scar = worn.chance(0.04) ? one(worn, eyes === "stalks" ? ["jowl scar"] as const : scars) : "none";
  const tattoo = worn.chance(0.03) ? one(worn, eyes === "two" || eyes === "four" ? tattoos : ["cheek dots"] as const) : "none";
  return {
    head,
    eyes,
    eyeSize: face.pick([5, 6, 6, 7]),
    eyeGap: face.int(10, 14),
    pupil: one(face, pupils),
    eyeTone: face.chance(0.35) ? "dark" : "pale",
    feelers,
    feelerLength: face.pick([0.7, 0.9, 1, 1.15]),
    feelerSweep: [face.pick([0.65, 0.9, 1, 1.2]), face.pick([0.5, 0.9, 1.1, 1.3])],
    feelerShade: face.pick([-1, 0, 0, 1]),
    crest,
    frill,
    // With the eyes up on stalks, a mask would leave a blank dark face.
    pattern: one(body, eyes === "stalks" ? patterns.filter((pattern) => pattern !== "mask") : patterns),
    skin: body.chance(0.5) ? "pale" : "dusky",
    muzzle: body.chance(0.3),
    mouth: { width: face.int(18, 30), lip: face.pick([1, 2, 3]), tusks: face.chance(0.3) },
    dress,
    hat,
    lens: worn.weighted([["none", 64], ["monocle", 7], ["pince-nez", 7], ["spectacles", 8], ["goggles", 7], ["eyepatch", 7]] as const),
    jewels,
    scar,
    tattoo,
    side: body.chance(0.5) ? -1 : 1,
  };
}

export const alienTraits = (look: AlienLook): string[] => [
  `${look.skin} skin`, `${look.head} head`, look.eyes === "stalks" ? "eyes on stalks" : `${look.eyes} eyes`,
  `${look.pupil} pupils`, `${look.feelers} feelers`,
  ...(look.crest === "bare" ? [] : [`${look.crest} crest`]),
  ...(look.frill === "none" ? [] : [`side ${look.frill}`]),
  ...(look.pattern === "plain" ? [] : [look.pattern]),
  ...(look.mouth.tusks ? ["tusks"] : []),
  look.dress, ...(look.hat === "none" ? [] : [look.hat]), ...(look.lens === "none" ? [] : [look.lens]), ...look.jewels,
  ...(look.scar === "none" ? [] : [look.scar]), ...(look.tattoo === "none" ? [] : [`${look.tattoo} tattoo`]),
];

const moods: Record<Expression, {
  /** How far crest and frills stand up. */
  raise: number; upper: number; lower: number; slant: number; iris: number; corners: number; gap: number; width: number; ridge: [inner: number, outer: number];
}> = {
  calm: { raise: 1, upper: 0.34, lower: 0.08, slant: 0, iris: 1, corners: 1, gap: 0, width: 0.92, ridge: [0, 0] },
  pleased: { raise: 1.1, upper: 0.2, lower: 0.52, slant: -0.1, iris: 1.05, corners: -4.5, gap: 0, width: 1.14, ridge: [-1, 0.5] },
  wary: { raise: 0.4, upper: 0.52, lower: 0.2, slant: 0.28, iris: 0.9, corners: 2.5, gap: 0, width: 0.74, ridge: [3, -1] },
  alarmed: { raise: 1.45, upper: 0, lower: 0, slant: 0, iris: 0.66, corners: 2, gap: 4, width: 0.62, ridge: [-3.5, -2] },
};

interface Head {
  top: number; chin: number; eyeY: number; mouthY: number;
  half: (y: number) => number;
  area: Area;
  /** The widest point of the skull above the eyes. */
  skull: number;
}

function headOf(look: AlienLook, drop: number): Head {
  const [crown, temple, eyes, cheek, jowl, chinHalf, high, bottom] = heads[look.head];
  // Eyes on stalks need the room above, so those heads sit lower.
  const top = look.eyes === "stalks" ? Math.max(19, high) : high;
  const chin = bottom + drop;
  const height = bottom - top;
  const eyeY = Math.round(top + height * 0.42);
  const mouthY = Math.round(top + height * 0.77);
  const width = profile([
    [top, crown * 0.45], [top + 2, crown * 0.75], [top + 5, crown], [top + height * 0.22, temple], [eyeY, eyes],
    [top + height * 0.6, cheek], [mouthY, jowl], [chin - 5, (jowl + chinHalf) / 2], [chin - 2, chinHalf], [chin, chinHalf * 0.6],
  ]);
  const half = (y: number) => (y < top || y > chin ? 0 : width(y));
  return { top, chin, eyeY, mouthY, half, skull: Math.max(temple, eyes), area: (x, y) => y >= top && y <= chin && Math.abs(x - CX) <= half(y) };
}

const tonesOf = (look: AlienLook) => (look.skin === "pale" ? { base: 3, shadow: 2, light: 4, deep: 1 } : { base: 2, shadow: 1, light: 3, deep: 0 });
type Tones = ReturnType<typeof tonesOf>;

const edgeCurve = profile([[-1, 0.4], [-0.6, 0.72], [-0.1, 0.8], [0.3, 0.74], [0.65, 0.62], [1, 0.3]]);

function drawSkin(l: Layer, look: AlienLook, head: Head, skin: Tones, rng: HullRng, still: Head): void {
  // Shading and markings are measured on the resting head, so only the jaw moves when talking.
  const middle = (still.top + still.chin) / 2;
  const tall = (still.chin - still.top) / 2;
  fill(l, head.area, (x, y) => {
    const u = (x - CX) / Math.max(1, head.half(y));
    const past = u - edgeCurve((y - middle) / tall);
    if (past > 0 || u < -0.93) return skin.shadow;
    if (past > -0.08) return (skin.shadow + skin.base) / 2;
    return skin.base;
  });
  const marked = (tone: number, mark: number) => (tone <= skin.shadow ? Math.max(0, mark - 1) : mark);
  const paint = (area: Area, mark: number) => shade(l, both(area, head.area), (tone) => marked(tone, mark));
  const { top, eyeY, mouthY, chin } = head;
  if (look.muzzle) paint(ellipse(CX, mouthY + 3, still.half(mouthY) * 0.7, (chin - mouthY) + 2), skin.light);
  // A dark marking is a step under the skin, a light one a step over it.
  const dark = skin.base - 1, light = skin.light;
  if (look.pattern === "spots") {
    for (let i = 0; i < 9; i++) {
      const x = rng.int(3, 24), y = rng.int(top + 3, eyeY + 14), r = rng.range(1.2, 3);
      const side = i % 2 ? 1 : -1;
      if (Math.abs(y - eyeY) > look.eyeSize + 1 || x > look.eyeGap + look.eyeSize + 2) paint(ellipse(CX + side * x, y, r, r * 0.85), dark);
    }
  }
  if (look.pattern === "bands") {
    for (let n = 0; n < 3; n++) {
      const y = top + 5 + n * 5;
      paint((x, py) => py >= y + Math.abs(x - CX) ** 1.5 * 0.035 && py < y + 2.2 + Math.abs(x - CX) ** 1.5 * 0.035, dark);
    }
    for (const side of [-1, 1] as const) for (const drop of [0, 5]) paint(polygon([CX + side * 32, eyeY + 6 + drop], [CX + side * 13, eyeY + 11 + drop], [CX + side * 32, eyeY + 9 + drop]), dark);
  }
  if (look.pattern === "speckles") {
    for (let i = 0; i < 90; i++) {
      // Placed by the resting head, so that they don't jump about as the jaw drops.
      const x = CX + rng.int(-28, 27), y = rng.int(top, mouthY + 2);
      paint(rect(x, y, x + 1, y + 1), i % 4 ? dark : light);
    }
  }
  if (look.pattern === "ridges") {
    for (let n = -1; n <= 1; n++) {
      const x = CX + n * 7;
      stroke(l, [[x, top + 2 + Math.abs(n) * 2], [x - n, eyeY - look.eyeSize - 6]], 2.4, light);
      stroke(l, [[x + 2, top + 3 + Math.abs(n) * 2], [x + 2 - n, eyeY - look.eyeSize - 6]], 1, dark);
    }
  }
  if (look.pattern === "mask") {
    paint((x, y) => y > eyeY - look.eyeSize - 3 - Math.abs(x - CX) * 0.12 && y < eyeY + look.eyeSize + 1 - Math.max(0, 5 - Math.abs(x - CX)) * 1.4 + Math.abs(x - CX) * 0.05, dark);
  }
  // With the eyes up on stalks the forehead has a row of scent pits, so it isn't left blank.
  if (look.eyes === "stalks") {
    for (const [x, y] of [[-8, 2], [0, 0], [8, 2]] as const) {
      paint(ellipse(CX + x, eyeY + y, 2.4, 3), skin.deep);
      paint(ellipse(CX + x - 0.5, eyeY + y - 0.5, 1, 1.2), light);
    }
  }
  // Folds under the jowls.
  for (const side of [-1, 1] as const) {
    stroke(l, curve([[CX + side * (head.half(mouthY) - 2), mouthY - 5], [CX + side * (head.half(mouthY) - 6), mouthY + 3], [CX + side * (head.half(mouthY) - 12), chin - 4]], 8).filter(([x, y]) => head.area(x, y)), 1, side < 0 ? skin.shadow : skin.deep);
  }
}

/** Where each eye sits: its centre, size and which side it leans to. */
function eyesOf(look: AlienLook, head: Head): { x: number; y: number; r: number; side: -1 | 0 | 1 }[] {
  const { eyeY, top } = head;
  const r = look.eyeSize;
  const gap = Math.min(look.eyeGap, head.half(eyeY) - r);
  const pair = (y: number, spread: number, size: number) => ([-1, 1] as const).map((side) => ({ x: CX + side * spread, y, r: size, side }));
  if (look.eyes === "two") return pair(eyeY, gap, r);
  if (look.eyes === "three") return [...pair(eyeY + 2, gap, r), { x: CX, y: Math.max(top + 7, eyeY - r - 6), r: r - 2, side: 0 }];
  if (look.eyes === "four") return [...pair(eyeY, Math.max(8, gap - 1), r - 1), ...pair(eyeY - r - 4, Math.min(gap + 6, head.skull - 4), Math.max(3, r - 3))];
  return pair(top - 3, Math.min(17, gap + 4), Math.min(r, 6));
}

function drawEyes(l: Layer, look: AlienLook, head: Head, skin: Tones, pose: Pose): void {
  const mood = moods[pose.expression];
  for (const eye of eyesOf(look, head)) {
    const { x: cx, y: cy, side } = eye;
    const rx = eye.r + (pose.expression === "alarmed" ? 1 : 0);
    const ry = Math.max(2, Math.round(eye.r * 0.82) + (pose.expression === "alarmed" ? 1 : 0));
    const socket = ellipse(cx, cy, rx + 1.6, ry + 1.6);
    if (look.eyes === "stalks") {
      stroke(l, curve([[CX + side * 11, head.top + 9], [CX + side * 15, head.top + 1], [cx, cy]], 8), 8, skin.shadow, 6);
      stroke(l, curve([[CX + side * 10, head.top + 8], [CX + side * 14, head.top], [cx - 1, cy]], 8), 2, skin.base);
      fill(l, ellipse(cx, cy, rx + 2.6, ry + 2.6), skin.base);
    }
    const dark = look.eyeTone === "dark";
    fill(l, socket, dark ? skin.deep : skin.shadow);
    fill(l, ellipse(cx, cy, rx, ry), dark ? 1 : 4);
    const iris = Math.max(2, eye.r * 0.72 * mood.iris);
    const gaze = pose.expression === "wary" ? look.side * Math.round(rx * 0.34) : -side * 0.5;
    const ix = cx + gaze, iy = cy + (pose.expression === "pleased" ? -1 : 0.5);
    const eyeball = ellipse(cx, cy, rx, ry);
    fill(l, both(eyeball, ellipse(ix, iy, iris, iris)), dark ? 3 : 2);
    fill(l, both(eyeball, except(ellipse(ix, iy, iris, iris), ellipse(ix, iy, iris - 1, iris - 1))), dark ? 4 : 1);
    const narrow = pose.expression === "wary" ? 0.6 : 1;
    if (look.pupil === "bar") fill(l, both(eyeball, squircle(ix, iy, iris * 0.8, Math.max(1, iris * 0.32 * narrow), 4)), 0);
    else if (look.pupil === "slit") fill(l, both(eyeball, ellipse(ix, iy, Math.max(1, iris * 0.32 * narrow), iris * 0.95)), 0);
    else fill(l, both(eyeball, ellipse(ix, iy, iris * 0.55, iris * 0.55)), 0);
    fill(l, rect(Math.floor(ix - iris * 0.6), Math.floor(iy - iris * 0.6), Math.floor(ix - iris * 0.6) + (eye.r > 4 ? 2 : 1), Math.floor(iy - iris * 0.6) + 1), 4);

    // Lids. They meet across the middle in a blink.
    const lean = mood.slant * (side || 0);
    const closing = pose.lids === "shut" ? 1 : pose.lids === "half" ? 0.62 : mood.upper;
    const rising = pose.lids === "shut" ? (pose.expression === "pleased" ? 0.7 : 0.25) : mood.lower;
    const upperEdge = (x: number) => cy - ry + closing * ry * 2 - (x - cx) * lean - Math.max(0, 1 - ((x - cx) / rx) ** 2) * (closing < 0.9 ? 1.2 : -0.8);
    const lowerEdge = (x: number) => cy + ry - rising * ry * 2 + Math.max(0, 1 - ((x - cx) / rx) ** 2) * (pose.expression === "pleased" ? -1.6 : 0.6);
    const lid = ellipse(cx, cy, rx + 0.6, ry + 0.6);
    const overTop: Area = (x, y) => lid(x, y) && y < upperEdge(x);
    const underneath: Area = (x, y) => lid(x, y) && y > lowerEdge(x) && !overTop(x, y);
    if (closing > 0) {
      fill(l, overTop, (x, y) => (y < upperEdge(x) - 2.5 && x < cx + 2 ? skin.light : skin.base));
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const y = Math.floor(upperEdge(x + 0.5));
        if (lid(x + 0.5, y + 0.5)) dot(l, x, y, skin.deep);
      }
    }
    if (rising > 0) {
      fill(l, underneath, skin.base);
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const y = Math.ceil(lowerEdge(x + 0.5) - 0.5);
        if (lid(x + 0.5, y + 0.5) && !overTop(x + 0.5, y + 0.5)) dot(l, x, y, skin.deep);
      }
    }
  }
}

/** The brow ridge over each eye: its inner end drops to frown. Over any eyewear, so it takes no expression away. */
function drawRidges(l: Layer, look: AlienLook, head: Head, skin: Tones, pose: Pose): void {
  const mood = moods[pose.expression];
  for (const eye of eyesOf(look, head)) {
    const { x: cx, y: cy, side } = eye;
    const rx = eye.r + (pose.expression === "alarmed" ? 1 : 0);
    const ry = Math.max(2, Math.round(eye.r * 0.82) + (pose.expression === "alarmed" ? 1 : 0));
    const [inner, outer] = mood.ridge;
    const toward = side || 1;
    const lift = pose.expression === "wary" && side === look.side ? -2 : 0;
    if (side !== 0 || look.eyes === "three") {
      const ridge = curve([
        [cx - toward * rx, cy - ry - 2.5 + (side ? inner : inner * 0.5) + lift],
        [cx, cy - ry - 3.8 + (side ? (inner + outer) / 2 : outer) + lift],
        [cx + toward * (rx + 1), cy - ry - 1.5 + (side ? outer : inner * 0.5) + lift],
      ], 10);
      stroke(l, ridge.map(([x, y]) => [x, y + 1.4] as Point), eye.r > 4 ? 1.6 : 1, skin.deep);
      stroke(l, ridge, eye.r > 4 ? 2.6 : 1.4, skin.base);
      // Only the lit side catches it.
      if (toward < 0) stroke(l, ridge.map(([x, y]) => [x - 0.5, y - 1] as Point), 1, skin.light);
    }
  }
}

function drawNose(l: Layer, head: Head, skin: Tones, pose: Pose): void {
  const y = head.mouthY - 9;
  const flare = pose.expression === "alarmed" ? 1.5 : 0;
  for (const side of [-1, 1] as const) {
    stroke(l, [[CX + side * 2.5, y], [CX + side * (4 + flare), y + 4]], 1.6 + flare * 0.5, skin.deep);
    stroke(l, [[CX + side * 2, y - 2], [CX + side * 4.5, y + 1]], 1, skin.light);
  }
  stroke(l, [[CX, y - 6], [CX, y - 1]], 1, skin.shadow);
}

function mouthOf(look: AlienLook, pose: Pose) {
  const mood = moods[pose.expression];
  const round = pose.mouth === 3;
  const spread = round ? 0.5 : mood.width * (pose.mouth === 2 ? 0.9 : 1);
  const half = Math.round((look.mouth.width * spread) / 2);
  const gap = [mood.gap, Math.max(3, mood.gap * 0.7), Math.max(7, mood.gap + 2.5), 6.5][pose.mouth]!;
  return { half, gap, round: round || pose.expression === "alarmed", corners: mood.corners };
}

function drawMouth(l: Layer, look: AlienLook, head: Head, skin: Tones, pose: Pose): void {
  const { half, gap, round, corners } = mouthOf(look, pose);
  const lip = look.mouth.lip;
  const cy = head.mouthY;
  // The lower lip of a dark skin is lighter than the face, and of a pale one darker.
  const full = skin.base === 3 ? 2 : 3;
  for (let x = CX - half; x < CX + half; x++) {
    const s = (x + 0.5 - CX) / half;
    // A small peak in the middle: the lip of someone used to tasting things.
    const wave = Math.abs(s) < 0.2 ? -0.6 : 0;
    const line = Math.round(cy + corners * s * s + (pose.expression === "wary" ? s * look.side * 1.5 : wave) - (corners < 0 ? -2 : 0));
    const open = gap > 0 ? gap * (round ? Math.sqrt(Math.max(0, 1 - s * s)) : 1 - s * s) : 0;
    const rows = Math.round(open);
    const top = Math.round(line - lip * (1 - s * s * 0.7) - (Math.abs(s) > 0.1 && Math.abs(s) < 0.55 ? 1 : 0));
    dot(l, x, top - 1, skin.shadow);
    for (let y = top; y < line; y++) dot(l, x, y, skin.base === 3 ? 2 : 1);
    if (rows === 0) dot(l, x, line, 0);
    else {
      for (let y = line; y < line + rows; y++) dot(l, x, y, 0);
      // Small flat teeth with gaps, made for chewing.
      if (rows >= 3 && !round && Math.abs(s) < 0.8 && (x - CX + 30) % 3 !== 2) dot(l, x, line, 4);
      if (rows >= 5 && Math.abs(s) < 0.45) for (let y = line + rows - 2; y < line + rows; y++) dot(l, x, y, 2);
    }
    const under = line + Math.max(1, rows);
    const thick = Math.round((lip + 1.6) * Math.sqrt(Math.max(0, 1 - s * s)));
    for (let y = under; y < under + thick; y++) dot(l, x, y, y === under && s < 0.3 ? full + 1 : full);
    dot(l, x, under + thick, skin.deep);
  }
  if (look.jewels.includes("lip ring")) {
    // Round the lower lip to one side, so it moves with every word.
    const s = look.side * 0.5;
    const x = CX + s * half;
    const rows = Math.round(gap > 0 ? gap * (round ? Math.sqrt(1 - s * s) : 1 - s * s) : 0);
    const y = Math.round(cy + corners * s * s - (corners < 0 ? -2 : 0)) + Math.max(1, rows);
    const loop = curve([[x - 2, y], [x - 2, y + lip + 1], [x, y + lip + 3], [x + 2, y + lip + 1], [x + 2, y]], 6);
    stroke(l, loop.map(([px, py]) => [px, py + 1] as Point), 1, 0);
    stroke(l, loop, 1, 4);
  }
  for (const side of [-1, 1] as const) {
    const x = side < 0 ? CX - half - 1 : CX + half;
    const y = Math.round(cy + corners + (pose.expression === "wary" ? side * look.side * 1.5 : 0) + (corners < 0 ? 2 : 0));
    dot(l, x, y, 0);
    dot(l, x + side, y + (corners < 0 ? -1 : 1), 0);
    if (look.mouth.tusks) {
      const tx = CX + side * (half - 3);
      const base = Math.round(cy + corners * 0.55 + (corners < 0 ? 2 : 0) + gap * 0.8 + 2);
      fill(l, polygon([tx - 2.2, base + 1], [tx + 2.2, base + 1], [tx + side * 1.5, base - 7]), 4);
      stroke(l, [[tx + side * 2.5, base], [tx + side * 2, base - 5]], 1, 1);
    }
  }
}

/** A feeler's path from beside the nose, by mood. Offsets are outwards and downwards. */
const feelerPaths: Record<Expression, Point[]> = {
  calm: [[0, 0], [8, 0], [14, 6], [16, 15], [15, 22]],
  pleased: [[0, 0], [9, 1], [18, 0], [23, -5], [20, -9], [16, -7]],
  wary: [[0, 0], [6, 4], [8, 13], [6, 22], [7, 28]],
  alarmed: [[0, 0], [9, -5], [18, -9], [25, -17], [29, -27]],
};

function drawFeelers(l: Layer, look: AlienLook, head: Head, skin: Tones, pose: Pose): void {
  const rootY = head.mouthY - 6;
  // They jog with the voice and sway with the breath.
  const jog = [0, 1, 2, 1][pose.mouth]!;
  const length = look.feelerLength;
  const tone = skin.base + look.feelerShade;
  const [sweepOut, sweepDown] = look.feelerSweep;
  // From just beyond the corners of the mouth, so they frame it.
  const from = Math.max(8, Math.min(head.half(rootY) - 5, look.mouth.width / 2 - 1));
  for (const side of [-1, 1] as const) {
    const root: Point = [CX + side * from, rootY];
    const points = feelerPaths[pose.expression].map(([out, down], i, all) => {
      const t = i / (all.length - 1);
      const x = root[0] + side * out * length * sweepOut;
      return [Math.max(11, Math.min(SIZE - 11, x)), Math.max(12, root[1] + down * length * sweepDown + (jog - pose.bob) * t * t * 1.5)] as Point;
    });
    const path = curve(points, 10);
    const tip = path[path.length - 1]!;
    const draw = (width: number, end: number, value: number, dx = 0, dy = 0) => stroke(l, path.map(([x, y]) => [x + dx, y + dy] as Point), width, value, end);
    if (look.feelers === "fringe") {
      // Several short ones instead of one long one.
      for (const [n, reach] of [[0, 0.55], [1, 0.45], [2, 0.34]] as const) {
        const short = curve(points.map(([x, y]) => [root[0] + (x - root[0]) * reach + side * n * 1.5, root[1] + (y - root[1]) * reach + n * 3.5] as Point), 8);
        stroke(l, short, 4.4, skin.deep, 2.4);
        stroke(l, short, 2.6, tone, 1.2);
      }
      continue;
    }
    draw(5.4, 2.6, skin.deep);
    draw(3.4, 1.4, tone);
    if (side < 0) draw(1, 1, clampTone(tone + 1), 0, -1);
    if (look.feelers === "bulbed") {
      fill(l, ellipse(tip[0], tip[1], 4.6, 4.6), skin.deep);
      fill(l, ellipse(tip[0], tip[1], 3.4, 3.4), tone);
      fill(l, ellipse(tip[0] - 1, tip[1] - 1, 1.2, 1.2), 4);
    }
    if (look.feelers === "forked") {
      const before = path[path.length - 8]!;
      const vx = tip[0] - before[0], vy = tip[1] - before[1];
      const reach = Math.hypot(vx, vy) || 1;
      for (const spread of [-0.8, 0.8]) {
        const end: Point = [tip[0] + ((vx - vy * spread) / reach) * 6, tip[1] + ((vy + vx * spread) / reach) * 6];
        stroke(l, [tip, end], 3, skin.deep);
        stroke(l, [tip, end], 1.4, tone);
      }
    }
    if (look.feelers === "curled") {
      const turn = side * (pose.expression === "alarmed" ? -1 : 1);
      const coil: Point[] = [];
      for (let n = 0; n <= 14; n++) {
        const angle = (n / 14) * Math.PI * 1.7;
        const radius = 4.5 - (n / 14) * 2.5;
        coil.push([Math.max(3, Math.min(SIZE - 3, tip[0] - turn * (4.5 - Math.cos(angle) * radius))), tip[1] + Math.sin(angle) * radius]);
      }
      stroke(l, coil, 3, skin.deep);
      stroke(l, coil, 1.4, tone);
    }
    if (look.jewels.includes("feeler rings")) {
      const at = path[Math.floor(path.length * 0.45)]!;
      fill(l, ellipse(at[0], at[1], 2.8, 2.8), 4);
      fill(l, ellipse(at[0], at[1], 1.2, 1.2), 1);
    }
  }
}

/** Crest parts drawn behind the head. */
function drawBehind(l: Layer, look: AlienLook, head: Head, skin: Tones, pose: Pose): void {
  const raise = moods[pose.expression].raise;
  const { top, eyeY, skull, chin } = head;
  const held = (x: number) => Math.max(7, Math.min(SIZE - 7, x));
  const within = (points: Point[]) => points.map(([x, y]) => [held(x), y] as Point);
  if (look.crest === "fan") {
    const centre: Point = [CX, eyeY + 4];
    const reach = Math.min(centre[1] - 4, (eyeY - top) + 5 + 9 * raise);
    const wide = skull + 5 + 6 * raise;
    const spread = 0.45 + 0.2 * raise;
    const tips: Point[] = [];
    for (let i = 0; i <= 8; i++) {
      const angle = -Math.PI / 2 + (i - 4) * spread * 0.52;
      tips.push([held(centre[0] + Math.cos(angle) * wide), centre[1] + Math.sin(angle) * reach]);
    }
    const web: Point[] = [centre];
    tips.forEach((tip, i) => {
      if (i) web.push([(tip[0] + tips[i - 1]![0]) / 2 * 0.9 + centre[0] * 0.1, (tip[1] + tips[i - 1]![1]) / 2 * 0.9 + centre[1] * 0.1]);
      web.push(tip);
    });
    fill(l, polygon(...web), (x, y) => (Math.hypot(x - centre[0], (y - centre[1]) * (wide / reach)) > wide - 7 ? skin.base : skin.shadow));
    for (const tip of tips) {
      stroke(l, [centre, tip], 2.4, skin.base, 1.2);
      fill(l, ellipse(tip[0], tip[1], 1.6, 1.6), skin.light);
    }
  }
  if (look.crest === "locks") {
    const lift = Math.max(0, raise - 1) * 18;
    const press = Math.max(0, 1 - raise) * 4;
    for (let n = 0; n < 8; n++) {
      const side = n % 2 ? 1 : -1;
      const rank = Math.floor(n / 2);
      const path = curve(within([
        [CX + side * (4 + rank * 3), top + 5],
        [CX + side * (skull + 1 + rank * 2.6 - press), top + 10 + rank * 4],
        [CX + side * (skull + 3 + rank * 3 + lift * 0.5 - press), eyeY + 12 + rank * 6 - lift * 0.4],
        [CX + side * (skull - 1 + rank * 4 + lift - press), chin - 6 + rank * 5 - lift],
      ]), 8);
      stroke(l, path, 7, skin.deep, 4);
      stroke(l, path, 5, skin.shadow, 2.4);
      for (let i = 4; i < path.length; i += 5) fill(l, ellipse(path[i]![0], path[i]![1], 2.4, 1.3), skin.base);
      if (look.jewels.includes("beads")) fill(l, ellipse(path[path.length - 3]![0], path[path.length - 3]![1], 2.4, 2.4), 4);
    }
  }
  if (look.frill === "fins") {
    for (const side of [-1, 1] as const) {
      const root: Point = [CX + side * (head.half(eyeY + 6) - 4), eyeY + 8];
      const tips: Point[] = [-1, 0, 1].map((n) => {
        const angle = (n * 0.62 - (raise - 1) * 0.55 + (raise < 1 ? 0.45 : 0));
        const long = (16 - Math.abs(n) * 3) * (0.75 + raise * 0.28);
        return [held(root[0] + side * Math.cos(angle) * long), root[1] + Math.sin(angle) * long] as Point;
      });
      fill(l, polygon(root, [root[0], root[1] - 9], tips[0]!, [(tips[0]![0] + tips[1]![0]) / 2 - side * 3, (tips[0]![1] + tips[1]![1]) / 2], tips[1]!,
        [(tips[1]![0] + tips[2]![0]) / 2 - side * 3, (tips[1]![1] + tips[2]![1]) / 2], tips[2]!, [root[0], root[1] + 9]), side < 0 ? skin.base : skin.shadow);
      for (const tip of tips) stroke(l, [root, tip], 2, side < 0 ? skin.light : skin.base, 1);
    }
  }
  if (look.frill === "lobes") {
    for (const side of [-1, 1] as const) {
      const root: Point = [CX + side * (head.half(eyeY) - 4), eyeY - 2];
      const lift = (raise - 1) * 20 - (raise < 1 ? 3 : 0);
      const path = curve(within([root, [root[0] + side * 13, root[1] - 3 - lift * 0.5], [root[0] + side * (16 + Math.max(0, lift) * 0.6), root[1] + 13 - lift], [root[0] + side * (13 + Math.max(0, lift)), root[1] + 26 - lift * 1.6]]), 10);
      stroke(l, path, 8, side < 0 ? skin.base : skin.shadow, 6);
      stroke(l, path.slice(8), 3, side < 0 ? skin.shadow : skin.deep, 2);
      if (look.jewels.includes("frill rings")) {
        const end = path[path.length - 1]!;
        fill(l, except(ellipse(end[0], end[1] + 4, 3, 3), ellipse(end[0], end[1] + 4, 1.5, 1.5)), 4);
      }
    }
  }
  if (look.frill === "pods") {
    for (const side of [-1, 1] as const) {
      const x = held(CX + side * (head.half(eyeY) + 1));
      const y = eyeY + 1 - (raise - 1) * 5;
      fill(l, ellipse(x, y, 6.5 + (raise - 1) * 2, 8.5 + (raise - 1) * 3), side < 0 ? skin.base : skin.shadow);
      fill(l, ellipse(x + side, y, 3.5 + (raise - 1) * 2, 5 + (raise - 1) * 3), skin.deep);
      fill(l, ellipse(x + side, y, 1.4, 2), skin.shadow);
    }
  }
}

/** Crest parts that stand on the head. */
function drawCrown(l: Layer, look: AlienLook, head: Head, skin: Tones, pose: Pose, rng: HullRng): void {
  const raise = moods[pose.expression].raise;
  const { top } = head;
  if (look.crest === "sprigs") {
    const count = rng.pick([3, 4, 5] as const);
    const long = rng.int(10, 14);
    for (let i = 0; i < count; i++) {
      const n = i - (count - 1) / 2;
      const lean = (n / Math.max(1, count - 1)) * (raise < 1 ? 2.6 : 1.5);
      const reach = long * (0.5 + raise * 0.5) - Math.abs(n) * 1.2;
      const root: Point = [CX + n * 5.5, top + 3 + Math.abs(n)];
      const mid: Point = [root[0] + Math.sin(lean) * reach * 0.45, root[1] - Math.cos(lean) * reach * 0.6];
      const end: Point = [root[0] + Math.sin(lean) * reach * 1.15, Math.max(5, root[1] - Math.cos(lean) * reach) + (raise < 1 ? 4 : 0)];
      stroke(l, curve([root, mid, end], 8), 3.4, skin.base, 1.6);
      fill(l, ellipse(end[0], end[1], 3, 3), skin.light === 4 ? 4 : 3);
      fill(l, ellipse(end[0] + 0.8, end[1] + 0.8, 1.6, 1.6), skin.base);
    }
  }
  if (look.crest === "horns") {
    const count = rng.pick([1, 2, 3] as const);
    const curveOut = rng.range(-3, 7);
    const long = rng.int(9, 14);
    for (const side of [-1, 1] as const) {
      for (let i = 0; i < count; i++) {
        const x = CX + side * (6 + i * 7);
        const y = top + 4 + i * 2.5;
        const reach = long - i * 3;
        const path = curve([[x, y], [x + side * curveOut * 0.3, y - reach * 0.6], [x + side * curveOut, Math.max(5, y - reach)]], 8);
        stroke(l, path, 7 - i, skin.deep, 2.5);
        stroke(l, path, 5 - i, skin.base === 3 ? 4 : 3, 1.2);
        for (let k = 4; k < path.length - 3; k += 4) stroke(l, [[path[k]![0] - 2, path[k]![1]], [path[k]![0] + 2, path[k]![1] + 1]], 1, skin.shadow);
      }
    }
  }
  if (look.crest === "sail") {
    const high = 5 + 10 * raise;
    const path = curve([[CX - 10, top + 6], [CX - 5 * look.side, Math.max(3, top - high)], [CX + 10, top + 6]], 14);
    fill(l, polygon(...path), skin.shadow);
    for (let i = 3; i < path.length - 2; i += 4) stroke(l, [[CX + (path[i]![0] - CX) * 0.3, top + 9], path[i]!], 1.6, skin.light, 1);
    stroke(l, path, 1.6, skin.base);
    stroke(l, [[CX, top + 2], [CX, top + 12]], 2.4, skin.base);
  }
}

function drawHat(l: Layer, look: AlienLook, head: Head, skin: Tones, rng: HullRng): void {
  const { top } = head;
  const lean = look.side;
  if (look.hat === "cloche") {
    // The serving dome, worn as a hat.
    const cy = top + 7;
    const rx = Math.max(13, head.half(top + 8) - 1);
    const high = Math.min(cy - 7, 15);
    const dome = both(ellipse(CX + lean * 2, cy, rx, high), rect(0, 0, SIZE, cy));
    fill(l, dome, (x, y) => {
      const u = (x - CX - lean * 2) / rx, v = (y - cy) / 15;
      const light = -u * 0.75 - v * 0.65;
      return light > 0.9 ? 4 : light > 0.62 ? 3 : light > 0.2 ? 2 : 1;
    });
    stroke(l, [[CX + lean * 2 - rx * 0.6, cy - 4], [CX + lean * 2 - rx * 0.35, cy - 9]], 2, 4);
    fill(l, squircle(CX + lean * 2, cy + 1, rx + 4, 2.2, 4), 3);
    stroke(l, [[CX - rx - 1, cy + 3], [CX + rx + 2, cy + 3]], 1, 0);
    fill(l, ellipse(CX + lean * 2, cy - high - 1, 3.4, 2.8), 3);
    dot(l, CX + lean * 2 - 1, cy - high - 2, 4);
  }
  if (look.hat === "toque") {
    const base = top + 8;
    const rx = Math.max(10, head.half(top + 7) * 0.85);
    const puff = either(ellipse(CX - rx * 0.6, 10, rx * 0.7, 7), ellipse(CX + lean * 2, 8, rx * 0.8, 6), ellipse(CX + rx * 0.6, 10, rx * 0.7, 7), rect(CX - rx, 10, CX + rx, base));
    fill(l, puff, (x) => (x > CX + rx * 0.4 ? 3 : 4));
    for (let x = Math.ceil(CX - rx + 3); x < CX + rx - 1; x += 5) stroke(l, [[x, 10], [x + 0.5, base - 6]], 1, 2);
    fill(l, rect(CX - rx, base - 5, CX + rx, base), (x) => (x > CX + rx * 0.4 ? 2 : 3));
    stroke(l, [[CX - rx, base - 6], [CX + rx, base - 6]], 1, 1);
    stroke(l, [[CX - rx, base], [CX + rx, base]], 1, 0);
  }
  if (look.hat === "skullcap") {
    const tone = rng.pick([1, 3, 4] as const);
    const rx = Math.max(12, head.half(top + 7) + 2);
    const cap = both(ellipse(CX, top + 7, rx, 11), (x, y) => y < top + 7 - ((x - CX) ** 2) / 110);
    fill(l, cap, (x) => (x > CX + 6 ? clampTone(tone - 1) : tone));
    stroke(l, curve([[CX - rx + 2, top + 3], [CX, top + 7], [CX + rx - 2, top + 3]], 10), 1.6, tone >= 3 ? 1 : 4);
    for (let x = CX - 14; x <= CX + 14; x += 5) if (cap(x + 0.5, top + 1.5)) fill(l, rect(x, top + 1, x + 2, top + 3), tone > 1 ? 1 : 3);
    const knot: Point = [CX + lean * 6, top - 2];
    stroke(l, curve([knot, [knot[0] + lean * 11, top + 2], [knot[0] + lean * 13, top + 14]], 8), 1.4, skin.base === 3 ? 4 : 3);
    fill(l, ellipse(knot[0], knot[1], 2.4, 2), tone);
    fill(l, rect(knot[0] + lean * 13 - 2, top + 13, knot[0] + lean * 13 + 2, top + 19), skin.base === 3 ? 4 : 3);
  }
}

/** Lenses, goggles or a patch, on the main pair of eyes. */
function drawEyewear(l: Layer, look: AlienLook, head: Head, skin: Tones): void {
  if (look.lens === "none") return;
  const eyes = eyesOf(look, head);
  const pair = eyes.slice(0, 2);
  const mine = pair.find((eye) => eye.side === look.side)!;
  const [left, right] = [pair[0]!, pair[1]!];
  if (look.lens === "monocle") {
    fill(l, except(ellipse(mine.x, mine.y, mine.r + 3.5, mine.r + 3.5), ellipse(mine.x, mine.y, mine.r + 2, mine.r + 2)), 4);
    stroke(l, curve([[mine.x + look.side * (mine.r + 2), mine.y + 4], [mine.x + look.side * (mine.r + 6), mine.y + 18], [CX + look.side * 14, 86]], 10), 1, 3);
  }
  if (look.lens === "pince-nez") {
    for (const eye of pair) {
      const lens = squircle(eye.x, eye.y + eye.r - 1, eye.r + 1.5, 3.6, 2.4);
      fill(l, except(lens, squircle(eye.x, eye.y + eye.r - 1, eye.r + 0.3, 2.4, 2.4)), 4);
      stroke(l, [[eye.x - 2, eye.y + eye.r], [eye.x + 1, eye.y + eye.r - 2]], 1, 4);
    }
    stroke(l, curve([[left.x + left.r, left.y + left.r - 3], [CX, left.y + left.r - 6], [right.x - right.r, right.y + right.r - 3]], 8), 1, 4);
  }
  // Big enough to take the eye at its widest.
  const rx = mine.r + 3, ry = Math.round(mine.r * 0.82) + 3;
  const rims = (thick: number, tone: number) => {
    stroke(l, [[left.x + rx, left.y], [right.x - rx, right.y]], thick, tone);
    for (const { x, y } of pair) fill(l, except(ellipse(x, y, rx + thick, ry + thick), ellipse(x, y, rx, ry)), tone);
  };
  if (look.lens === "spectacles") rims(1.2, 4);
  if (look.lens === "goggles") {
    for (const eye of pair) stroke(l, [[eye.x + eye.side * (rx + 1), eye.y], [CX + eye.side * (head.half(eye.y) + 3), eye.y - 3]], 3.6, 0);
    rims(2.4, skin.base === 3 ? 4 : 3);
    for (const { x, y } of pair) stroke(l, [[x - rx + 1.5, y - 1], [x - rx * 0.4, y - ry + 1.5]], 1, 4);
  }
  if (look.lens === "eyepatch") {
    const { x, y } = mine, s = look.side;
    stroke(l, [[x, y - ry + 1], [CX - s * head.half(head.top + 8), head.top + 8]], 2.6, 0);
    stroke(l, [[x, y], [CX + s * (head.half(y) + 2), y - 3]], 2.6, 0);
    fill(l, ellipse(x, y, rx + 1, ry + 1), 0);
    fill(l, except(ellipse(x, y, rx - 0.5, ry - 0.5), ellipse(x, y, rx - 2, ry - 2)), (px, py) => (px - x + (py - y) < 0 ? 4 : 2));
  }
}

/** A scar or a tattoo, on bare skin only. */
function drawInk(l: Layer, look: AlienLook, head: Head, skin: Tones, bare: Area): void {
  const s = look.side;
  const { eyeY, mouthY, top } = head;
  const only = (tone: number) => (x: number, y: number, under: number) => (bare(x, y) ? tone : under);
  if (look.scar !== "none") {
    // A pale ridge with its shadow beside it.
    const cut = (...points: Point[]) => {
      stroke(l, points.map(([x, y]) => [x + 1.5, y] as Point), 1.6, only(0));
      stroke(l, points, 1.6, only(4));
    };
    const eye = eyesOf(look, head).find((one) => one.side === s)!;
    if (look.scar === "brow scar") {
      cut([eye.x - s * 4, eyeY - eye.r - 11], [eye.x, eyeY - eye.r - 1]);
      cut([eye.x + s, eyeY + eye.r + 1], [eye.x + s * 4, eyeY + eye.r + 9]);
    } else {
      const edge = head.half(mouthY - 5);
      cut([CX + s * (edge - 2), mouthY - 12], [CX + s * (edge - 11), mouthY + 2]);
    }
  }
  if (look.tattoo === "none") return;
  const ink = only(skin.base === 3 ? 1 : 0);
  // Whichever side the scar and the patch are not.
  const side = look.scar !== "none" || look.lens === "eyepatch" ? -s : s;
  if (look.tattoo === "cheek dots") {
    // Close under the eye: the feelers would hide anything lower.
    const x = CX + side * Math.min(look.eyeGap, head.half(eyeY) - look.eyeSize);
    for (let n = -1; n <= 1; n++) fill(l, ellipse(x + n * 5, eyeY + look.eyeSize + 3.5 - n * n, 2.1, 2.1), ink);
  }
  if (look.tattoo === "brow glyph") {
    const y = Math.max(top + 9, eyeY - look.eyeSize - 9);
    stroke(l, [[CX - 5, y - 4], [CX, y + 4], [CX + 5, y - 4]], 2, ink);
    stroke(l, [[CX, y - 6], [CX, y + 4]], 1.6, ink);
    fill(l, ellipse(CX, y + 8, 1.6, 1.6), ink);
  }
}

/** Metal on the face, over everything else on it. */
function drawJewels(l: Layer, look: AlienLook, head: Head, skin: Tones, pose: Pose): void {
  if (look.jewels.includes("brow studs")) {
    for (const side of [-1, 1] as const) for (let i = 0; i < 3; i++) {
      const x = CX + side * (3 + i * 3.5), y = head.top + 8 + i * 1.2 + (pose.expression === "alarmed" ? -1 : 0);
      if (at(l, Math.floor(x), Math.floor(y)) >= 0) {
        fill(l, rect(x - 1, y - 1, x + 1, y + 1), 4);
        dot(l, x, y + 1, skin.deep);
      }
    }
  }
  if (look.jewels.includes("nose ring")) {
    const y = head.mouthY - 6;
    const loop = layer();
    fill(loop, except(ellipse(CX, y, 4, 3.6), either(ellipse(CX, y - 0.5, 2.4, 2.1), rect(CX - 1.5, y - 5, CX + 1.5, y - 1))), 4);
    over(l, loop, 0, 0, 0);
  }
}

/** A tasting stone on a chain, over the dress. */
function drawPendant(l: Layer, look: AlienLook, dy: number): void {
  if (!look.jewels.includes("pendant")) return;
  const chain = curve([[CX - 13, 78 + dy], [CX - 6, 87 + dy], [CX, 89 + dy], [CX + 6, 87 + dy], [CX + 13, 78 + dy]], 10);
  stroke(l, chain.map(([x, y]) => [x, y + 1] as Point), 1, 0);
  stroke(l, chain, 1, 4);
  const stone = layer();
  fill(stone, ellipse(CX, 91.5 + dy, 3.6, 4.2), 4);
  fill(stone, ellipse(CX + 0.5, 92 + dy, 1.6, 2), 2);
  over(l, stone, 0, 0, 0);
}

function drawBody(l: Layer, look: AlienLook, head: Head, skin: Tones, dy: number, rng: HullRng): void {
  const wide = rng.int(36, 46);
  const neck = rng.int(10, 15);
  const collar = 77 + dy;
  // A tall banquet collar stands behind the neck.
  if (look.dress === "banquet collar") {
    for (const side of [-1, 1] as const) {
      const wing = polygon([CX + side * 6, 84 + dy], [CX + side * 40, 46 + dy], [CX + side * 43, 70 + dy], [CX + side * 36, 90 + dy]);
      fill(l, wing, side < 0 ? 3 : 2);
      fill(l, polygon([CX + side * 8, 82 + dy], [CX + side * 37, 53 + dy], [CX + side * 38, 70 + dy], [CX + side * 32, 85 + dy]), 1);
    }
  }
  fill(l, polygon([CX - neck, 58], [CX + neck, 58], [CX + neck + 3, collar + 5], [CX - neck - 3, collar + 5]), (x, y) => (y < head.chin + 3 - ((x - CX) ** 2) / 30 || x > CX + neck * 0.3 ? skin.shadow : skin.base));
  for (let y = head.chin + 5; y < collar + 2; y += 3) stroke(l, curve([[CX - neck, y - 1], [CX, y + 1], [CX + neck, y - 1]], 8), 1, skin.shadow);

  const torso = polygon([CX - neck - 3, collar], [CX - wide + 9, collar + 6], [CX - wide, collar + 12], [CX - wide - 3, SIZE], [CX + wide + 3, SIZE], [CX + wide, collar + 12], [CX + wide - 9, collar + 6], [CX + neck + 3, collar]);
  const tones: Record<AlienLook["dress"], number> = { ruff: 1, napkin: 2, "banquet collar": 1, "kitchen jacket": 3, "cutlery sash": 2, cape: 1 };
  const tone = tones[look.dress];
  fill(l, torso, (x, y) => clampTone(tone + (x > CX + wide * 0.35 + (SIZE - y) * 0.7 ? -1 : y < collar + 7 + (CX - neck - x) * 0.45 && x < CX - neck ? 1 : 0)));
  const piece = (area: Area, value: number) => fill(l, (x, y) => area(x, y - dy), value);
  const line = (points: Point[], value: number, width = 1) => stroke(l, points.map(([x, y]) => [x, y + dy] as Point), width, value);
  const button = (x: number, y: number) => {
    piece(ellipse(x, y, 2, 2), 4);
    piece(rect(x, y, x + 1, y + 1), 2);
  };
  /** A spoon standing on its handle. */
  const spoon = (x: number, y: number, value: number) => {
    piece(ellipse(x, y, 2.6, 3.4), value);
    line([[x, y + 2], [x, y + 9]], value, 1.6);
    piece(ellipse(x - 0.6, y - 1, 1, 1.4), 2);
  };
  switch (look.dress) {
    case "ruff": {
      for (const x of [-12, 12]) line([[CX + x, 96], [CX + x * 0.7, 90]], 2);
      // A wide pleated ruff: folds fan out from the neck, light and dark by turns, with a scalloped rim.
      const rx = neck + 19, ry = 11, cy = 79;
      const angleOf = (x: number, y: number) => Math.atan2((y - cy) / ry, (x - CX) / rx);
      const scallop = (x: number, y: number) => 1 + Math.abs(Math.sin(angleOf(x, y) * 11)) * 0.09;
      const ruff: Area = (x, y) => Math.hypot((x - CX) / rx, (y - cy) / ry) <= scallop(x, y) && y > cy - 3;
      fill(l, (x, y) => ruff(x, y - dy - 1.5), 0);
      fill(l, (x, y) => ruff(x, y - dy), (x, y) => {
        const fold = ((angleOf(x, y - dy) * 11) / Math.PI + 40) % 2;
        return x > CX + rx * 0.5 ? (fold < 1 ? 3 : 1) : fold < 1 ? 4 : 2;
      });
      piece(both(ellipse(CX, cy - 2, neck + 3, 5), (_, y) => y > cy - 3), skin.shadow);
      line(curve([[CX - neck - 3, cy - 2], [CX, cy + 3], [CX + neck + 3, cy - 2]], 10), 0);
      return;
    }
    case "napkin": {
      const bib = polygon([CX - neck - 3, 77], [CX + neck + 3, 77], [CX + neck + 9, 85], [CX + 2, 96], [CX - 2, 96], [CX - neck - 9, 85]);
      piece(bib, 4);
      piece(polygon([CX + 3, 78], [CX + neck + 3, 77], [CX + neck + 9, 85], [CX + 2, 96]), 3);
      line([[CX - neck - 2, 81], [CX - 2, 93]], 2);
      line([[CX + neck + 2, 81], [CX + 2, 93]], 1);
      for (const side of [-1, 1] as const) piece(polygon([CX + side * (neck + 1), 78], [CX + side * (neck + 11), 71], [CX + side * (neck + 9), 79]), side < 0 ? 4 : 3);
      // Somebody's lunch.
      piece(ellipse(CX - 6, 87, 1.8, 1.4), 2);
      piece(ellipse(CX - 3, 89, 0.9, 0.9), 2);
      return;
    }
    case "banquet collar": {
      piece(polygon([CX - neck - 4, 75], [CX - 3, 85], [CX - 6, 89], [CX - neck - 8, 80]), 3);
      piece(polygon([CX + neck + 4, 75], [CX + 3, 85], [CX + 6, 89], [CX + neck + 8, 80]), 2);
      line([[CX, 86], [CX, 96]], 2);
      spoon(CX - 20, 86, 4);
      for (const y of [90, 95]) button(CX + 4, y);
      return;
    }
    case "kitchen jacket": {
      piece(polygon([CX - neck - 3, 75], [CX + neck + 3, 75], [CX + neck + 1, 81], [CX - neck - 1, 81]), 4);
      line([[CX - neck - 1, 81], [CX + neck + 1, 81]], 1);
      line([[CX - 13, 83], [CX - 16, 96]], 1);
      line([[CX + 13, 83], [CX + 16, 96]], 1);
      for (const y of [86, 93]) for (const side of [-1, 1] as const) button(CX + side * 8, y);
      piece(rect(CX + 21, 88, CX + 31, 90), 1);
      spoon(CX + 25, 82, 4);
      return;
    }
    case "cutlery sash": {
      const sash = polygon([CX - wide + 8, 82], [CX - wide + 22, 80], [CX + 30, 96], [CX + 12, 96]);
      piece(sash, 1);
      line([[CX - wide + 9, 83], [CX + 13, 96]], 4);
      line([[CX - wide + 22, 80], [CX + 29, 96]], 4);
      spoon(CX - 18, 83, 4);
      for (let t = -1; t <= 1; t++) line([[CX - 7 + t * 2, 85], [CX - 7 + t * 2, 89]], 3);
      line([[CX - 9, 89], [CX - 5, 89]], 3);
      line([[CX - 7, 89], [CX - 7, 95]], 3, 1.6);
      piece(polygon([CX - neck - 3, 76], [CX, 84], [CX + neck + 3, 76], [CX, 79]), 3);
      return;
    }
    case "cape": {
      for (const side of [-1, 1] as const) {
        piece(polygon([CX + side * (neck + 1), 75], [CX + side * (neck + 13), 79], [CX + side * 9, 96], [CX + side * 3, 84]), side < 0 ? 3 : 2);
        line([[CX + side * (wide - 12), 96], [CX + side * (wide - 17), 84]], 2);
      }
      line([[CX - 6, 85], [CX + 6, 85]], 4, 1.4);
      for (const side of [-1, 1] as const) {
        piece(ellipse(CX + side * 7, 85, 3.6, 3.6), 4);
        piece(ellipse(CX + side * 7, 85, 1.4, 1.4), 1);
      }
      return;
    }
  }
}

export function drawAlien(seed: number, look: AlienLook, pose: Pose): Portrait {
  const skin = tonesOf(look);
  const still = headOf(look, 0);
  const head = headOf(look, pose.mouth === 2 ? 2 : pose.mouth === 3 ? 1 : 0);
  const lift = pose.expression === "alarmed" ? -1 : 0;
  const dy = pose.bob + lift;

  const behind = layer();
  drawBehind(behind, look, still, skin, pose);

  const body = layer();
  drawBody(body, look, still, skin, lift, stream(seed, "alien dress"));
  drawPendant(body, look, lift);

  const face = layer();
  drawSkin(face, look, head, skin, stream(seed, "alien skin"), still);
  if (look.eyes !== "stalks") drawEyes(face, look, head, skin, pose);
  drawNose(face, head, skin, pose);
  drawMouth(face, look, head, skin, pose);
  drawCrown(face, look, still, skin, pose, stream(seed, "alien horns"));
  drawHat(face, look, still, skin, stream(seed, "alien hat"));
  if (look.eyes === "stalks") drawEyes(face, look, head, skin, pose);
  const specs = layer();
  drawEyewear(specs, look, head, skin);
  // A dark line round heavy frames and leather, so they show on either skin.
  over(face, specs, 0, 0, look.lens === "monocle" || look.lens === "pince-nez" ? undefined : 0);
  drawRidges(face, look, head, skin, pose);
  drawInk(face, look, head, skin, both(head.area, (x, y) => at(specs, Math.floor(x), Math.floor(y)) < 0));
  drawJewels(face, look, head, skin, pose);

  const feelers = layer();
  drawFeelers(feelers, look, head, skin, pose);

  const out = layer();
  over(out, behind, 0, dy);
  over(out, body, 0, 0, 0);
  over(out, face, 0, dy, 0);
  over(out, feelers, 0, dy);
  return finish(out);
}
