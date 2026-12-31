/**
 * Human talking characters (T298): a head built from a few measurements, features drawn row by row so that a
 * pixel either way changes the look on purpose, then hair, headwear and kit. Every choice comes from the seed.
 */
import type { HullRng } from "../../game/hull";
import {
  CX, SIZE, at, both, clampTone, curve, dot, either, ellipse, except, fill, finish, layer, over, polygon, profile, rect,
  shade, squircle, stream, stroke, type Area, type Expression, type Layer, type Point, type Portrait, type Pose,
} from "./portrait";

const skins = {
  // Skin is a brightness, the only thing one colour has to tell skins apart. `line` is the darkest mark on it
  // and `shine` how much of it catches the light. Large areas stay on whole steps: dither there reads as rash.
  fair: { base: 3, shadow: 2, light: 4, line: 1, white: 4, shine: true },
  tan: { base: 3, shadow: 2, light: 4, line: 0, white: 4, shine: false },
  deep: { base: 2, shadow: 1, light: 3, line: 0, white: 4, shine: false },
} as const;
type Skin = (typeof skins)[keyof typeof skins];

/** Half widths at the skull, temples, cheekbones, jaw and chin, and the height from crown to chin. */
const heads = {
  oval: [20, 20, 19, 14, 6, 52],
  round: [23, 24, 23.5, 19, 9, 47],
  square: [22, 22, 21.5, 21, 13, 50],
  long: [17.5, 17.5, 17, 14, 7, 58],
  heart: [23.5, 22, 19, 10.5, 4, 51],
  diamond: [17, 19.5, 23, 13, 4.5, 53],
  broad: [22, 23.5, 24.5, 23, 14, 49],
  gaunt: [20.5, 18, 19.5, 11.5, 6.5, 55],
} as const;

const eyeStyles = {
  // width, lid above the centre, below it, outer corner lift, whether the lid has a crease
  almond: [11, 2.6, 1.8, 0.4, 1],
  round: [10, 3.2, 2.2, 0, 1],
  narrow: [11, 1.9, 1.4, 0.2, 1],
  hooded: [10, 2.2, 1.8, 0, 2],
  downturned: [10, 2.6, 1.8, -1, 1],
  upturned: [11, 2.5, 1.6, 1.1, 1],
  monolid: [11, 2.2, 1.5, 0.5, 0],
} as const;

const noseStyles = {
  // half width of the bridge, of the nostrils, of the tip, and extra length
  straight: [2.5, 5, 2.5, 0],
  broad: [3.5, 7.5, 3.5, -0.5],
  aquiline: [2.5, 5, 2, 2],
  button: [2, 3.8, 2.5, -3],
  long: [2.5, 4.5, 2, 3],
  round: [3, 6.5, 4.5, 0],
} as const;

const hairStyles = [
  "bald", "buzz", "crop", "side part", "swept back", "bob", "curls", "afro", "long", "waves", "locs", "braids",
  "ponytail", "bun", "mohawk", "receding",
] as const;
type Hair = (typeof hairStyles)[number];
const hairTones = { black: 1, brown: 2, fair: 3, grey: 3, white: 4 } as const;
/** Hair's brightness against a skin: never the same step as the face, or the hairline would vanish. */
const hairOn = (tone: keyof typeof hairTones, skin: Skin): number =>
  hairTones[tone] !== skin.base ? hairTones[tone] : skin.base === 2 ? 1 : 4;

const headwears = ["none", "peaked cap", "beanie", "flight helmet", "hood", "headwrap", "hard hat", "brimmed hat", "goggles", "welding mask"] as const;
type Headwear = (typeof headwears)[number];
const clothing = ["flight jacket", "pressure suit", "coveralls", "rollneck", "officer coat", "scarf", "poncho", "apron"] as const;
type Clothes = (typeof clothing)[number];
type Facial = "none" | "stubble" | "moustache" | "handlebar" | "goatee" | "beard" | "long beard" | "sideburns";

export const genders = ["woman", "man", "nonbinary"] as const;
type Gender = (typeof genders)[number];
/**
 * What a gender leans towards. None of it is a rule of its own: each face draws from these ranges and then from
 * the same head shapes, eyes and noses as everyone else, so there are soft men and square-jawed women.
 */
const builds = {
  woman: {
    jaw: [0.8, 0.85, 0.9], chin: [0.65, 0.75, 0.85], neck: [7, 8, 9], shoulders: [33, 40], lashes: 0.97, tinted: 0.85,
    brow: { weight: [1.2, 1.2, 2], arch: [1.5, 2, 2.5], lift: [0.5, 1, 1.5] },
    mouth: { width: [14, 14, 16, 18], upper: [2, 2, 3], lower: [3, 3, 4] },
    nose: { size: [0.8, 0.85, 0.95], length: [-1, -1, 0] }, eyeWidth: [0, 0, 1], cleft: 0.02,
  },
  man: {
    jaw: [1.04, 1.1, 1.16], chin: [1.15, 1.3, 1.45], neck: [11, 12, 13], shoulders: [41, 46], lashes: 0, tinted: 0,
    brow: { weight: [2, 2.8, 3.4], arch: [0, 0, 1, 1.5], lift: [-0.5, 0, 0] },
    mouth: { width: [14, 16, 18, 20], upper: [1, 2, 2], lower: [2, 2, 3] },
    nose: { size: [1, 1.08, 1.15], length: [0, 0, 1] }, eyeWidth: [-1, 0, 0], cleft: 0.25,
  },
  nonbinary: {
    jaw: [0.9, 0.95, 1.02], chin: [0.85, 0.95, 1.1], neck: [9, 10, 11], shoulders: [36, 43], lashes: 0.5, tinted: 0.3,
    brow: { weight: [1.2, 2, 2.8], arch: [0, 1, 2], lift: [0, 0.5, 1] },
    mouth: { width: [12, 14, 16, 18], upper: [2, 2, 3], lower: [2, 3, 4] },
    nose: { size: [0.9, 1, 1.05], length: [-1, 0, 0] }, eyeWidth: [-1, 0, 1], cleft: 0.1,
  },
} as const;
/** How often each gender wears each hair style. Any gender can have any of them, bar a woman's receding line. */
const hairWeights: Record<Hair, [woman: number, man: number, nonbinary: number]> = {
  bald: [0.2, 2, 0.6], buzz: [0.8, 2.5, 1.2], crop: [1.2, 3, 1.5], "side part": [1, 2.5, 1.5], "swept back": [1, 2, 1.2],
  bob: [3, 0.2, 1], curls: [2, 1.5, 1.5], afro: [1.5, 1.2, 1.2], long: [3, 0.8, 1], waves: [3, 0.8, 1], locs: [1.5, 1, 1.2],
  braids: [2.5, 0.4, 1], ponytail: [2.5, 0.8, 1], bun: [2.5, 0.8, 1], mohawk: [0.4, 0.8, 1.2], receding: [0, 2.5, 0.3],
};

const earrings = ["ear studs", "hoop earrings", "drop earrings"] as const;
type Jewel = (typeof earrings)[number] | "pendant" | "nose stud" | "septum ring" | "brow ring" | "lip ring";
const scars = ["brow scar", "cheek scar", "nose scar"] as const;
const tattoos = ["cheek stripes", "eye dots", "brow sigil", "tear lines", "cheek diamond"] as const;
/** A pendant would be lost under a suit's neck ring or a scarf. */
const pendantClothes: readonly Clothes[] = ["flight jacket", "coveralls", "rollneck", "officer coat", "poncho", "apron"];

export interface HumanLook {
  gender: Gender;
  skin: keyof typeof skins;
  age: "young adult" | "middle-aged" | "old";
  head: keyof typeof heads;
  /** Shares of the head shape's own jaw and chin widths. */
  jaw: number;
  chin: number;
  /** How far down from the crown the eyes sit, as a share of the head's height. */
  eyeLine: number;
  eyes: keyof typeof eyeStyles;
  eyeGap: number;
  /** Pixels wider or narrower than the eye style. */
  eyeWidth: number;
  iris: "dark" | "light";
  lashes: boolean;
  /** `lift` is how much higher than usual it sits. */
  brow: { weight: number; arch: number; lift: number };
  nose: keyof typeof noseStyles;
  noseSize: number;
  noseLength: number;
  mouth: { width: number; upper: number; lower: number; grin: boolean; tinted: boolean };
  hair: Hair;
  hairTone: keyof typeof hairTones;
  facial: Facial;
  headwear: Headwear;
  eyewear: "none" | "round glasses" | "square glasses" | "goggles" | "eyepatch" | "monocle" | "implant";
  jewels: Jewel[];
  scar: "none" | (typeof scars)[number];
  tattoo: "none" | (typeof tattoos)[number];
  clothes: Clothes;
  shoulders: number;
  neck: number;
  marks: ("freckles" | "cleft chin" | "beauty spot" | "headset")[];
  /** Which side a lopsided detail or look goes to: -1 is the left of the picture. */
  side: -1 | 1;
}

export function humanLook(seed: number): HumanLook {
  const body = stream(seed, "body");
  const face = stream(seed, "face");
  const hairRng = stream(seed, "hair");
  const wear = stream(seed, "wear");
  const extra = stream(seed, "extra");
  const worn = stream(seed, "accessories");
  const gender = stream(seed, "gender").weighted<Gender>([["woman", 9], ["man", 9], ["nonbinary", 2]]);
  const build = builds[gender];
  const age = body.weighted([["young adult", 4], ["middle-aged", 4], ["old", 2]] as const);
  const headwear = wear.weighted<Headwear>([
    ["none", 11], ["peaked cap", 2], ["beanie", 2], ["flight helmet", 3], ["hood", 2], ["headwrap", 2],
    ["hard hat", 2], ["brimmed hat", 1], ["goggles", 2], ["welding mask", 1],
  ]);
  // Big hair can't go under most hats, and a helmet leaves room for little of it.
  const fits: readonly Hair[] = headwear === "none" || headwear === "goggles" ? hairStyles
    : headwear === "flight helmet" || headwear === "hood" ? ["bald", "buzz", "crop", "side part", "curls", "receding", "bob"]
    : ["bald", "buzz", "crop", "side part", "bob", "curls", "long", "waves", "locs", "braids", "ponytail", "receding"];
  const hair = hairRng.weighted(fits
    .filter((style) => age !== "young adult" || style !== "receding")
    .map((style) => [style, hairWeights[style][genders.indexOf(gender)]!] as [Hair, number]));
  const hairTone = age === "old" ? hairRng.weighted([["grey", 5], ["white", 4], ["black", 1]] as const)
    : hairRng.weighted([["black", 5], ["brown", 4], ["fair", 3], ["grey", age === "middle-aged" ? 1.5 : 0.3]] as const);
  const facial: Facial = gender === "nonbinary" ? (body.chance(0.08) ? "stubble" : "none")
    : gender === "woman" || !body.chance(0.55) ? "none"
    : body.weighted<Facial>([["stubble", 3], ["moustache", 2], ["handlebar", 1], ["goatee", 2], ["beard", 3], ["long beard", 1], ["sideburns", 1]]);
  const clothes = wear.pick(clothing);
  const skinTone = body.weighted([["fair", 4], ["tan", 3], ["deep", 3]] as const);

  const covered = headwear === "flight helmet" || headwear === "hood";
  let eyewear = worn.weighted<HumanLook["eyewear"]>([
    ["none", 66], ["round glasses", 8], ["square glasses", 8], ["goggles", 6], ["eyepatch", 8], ["monocle", 2], ["implant", 3],
  ]);
  // One pair of goggles is enough.
  if (eyewear === "goggles" && headwear === "goggles") eyewear = "none";
  const jewels: Jewel[] = [];
  // A hood or a helmet hides the ears.
  if (!covered && worn.chance({ woman: 0.55, man: 0.2, nonbinary: 0.45 }[gender])) jewels.push(worn.pick(earrings));
  if (pendantClothes.includes(clothes) && facial !== "long beard" && worn.chance(0.22)) jewels.push("pendant");
  if (worn.chance(0.08)) jewels.push("nose stud");
  // A moustache would cover a ring through the nose or the lip.
  else if (facial === "none" && worn.chance(0.06)) jewels.push("septum ring");
  if (worn.chance(0.07)) jewels.push("brow ring");
  if (facial === "none" && worn.chance(0.05)) jewels.push("lip ring");

  const marks: HumanLook["marks"] = [];
  if (extra.chance(0.12) && skinTone !== "deep") marks.push("freckles");
  if (extra.chance(build.cleft) && facial === "none") marks.push("cleft chin");
  if (extra.chance(0.07)) marks.push("beauty spot");
  if (!covered && extra.chance(0.18)) marks.push("headset");
  return {
    gender,
    skin: skinTone,
    age,
    head: face.weighted([["oval", 3], ["round", 2], ["square", 2], ["long", 2], ["heart", 2], ["diamond", 1.5], ["broad", 1.5], ["gaunt", 1]] as const),
    jaw: face.pick(build.jaw),
    chin: face.pick(build.chin),
    eyeLine: face.pick([0.47, 0.49, 0.5, 0.51, 0.52]),
    eyes: face.pick(Object.keys(eyeStyles) as [keyof typeof eyeStyles]),
    eyeGap: face.pick([9, 10, 10, 11, 12]),
    eyeWidth: face.pick(build.eyeWidth),
    iris: face.chance(0.3) ? "light" : "dark",
    lashes: face.chance(build.lashes),
    brow: { weight: face.pick(build.brow.weight), arch: face.pick(build.brow.arch), lift: face.pick(build.brow.lift) },
    nose: face.pick(Object.keys(noseStyles) as [keyof typeof noseStyles]),
    noseSize: face.pick(build.nose.size),
    noseLength: face.pick(build.nose.length),
    mouth: {
      width: face.pick(build.mouth.width), upper: face.pick(build.mouth.upper), lower: face.pick(build.mouth.lower),
      grin: face.chance(0.45), tinted: face.chance(build.tinted),
    },
    hair,
    hairTone,
    facial,
    headwear,
    eyewear,
    jewels,
    // Rarer than any accessory.
    scar: worn.chance(0.04) ? worn.pick(scars) : "none",
    tattoo: worn.chance(0.03) ? worn.pick(tattoos) : "none",
    clothes,
    shoulders: body.int(build.shoulders[0], build.shoulders[1]),
    neck: body.pick(build.neck),
    marks,
    side: body.chance(0.5) ? -1 : 1,
  };
}

/** A few words on who this is, for the browsing page. */
export const humanTraits = (look: HumanLook): string[] => [
  look.gender, look.age, `${look.skin} skin`, `${look.head} head`, `${look.eyes} eyes`, `${look.nose} nose`,
  look.hair === "bald" ? "bald" : `${look.hairTone} hair: ${look.hair}`,
  ...(look.facial === "none" ? [] : [look.facial]),
  ...(look.headwear === "none" ? [] : [look.headwear]),
  ...(look.eyewear === "none" ? [] : [look.eyewear]),
  look.clothes, ...look.jewels, ...look.marks,
  ...(look.scar === "none" ? [] : [look.scar]),
  ...(look.tattoo === "none" ? [] : [`${look.tattoo} tattoo`]),
];

/** The measurements of one head in one pose. */
interface Head {
  top: number; chin: number; eyeY: number; noseY: number; mouthY: number;
  skull: number;
  half: (y: number) => number;
  area: Area;
}

function headOf(look: HumanLook, drop: number): Head {
  const [skull, temple, cheek, jawWidth, chinWidth, height] = heads[look.head];
  // A broad jaw stays fairly broad even on a head that tapers, such as a heart.
  const jaw = Math.min(cheek, Math.max(jawWidth * look.jaw, cheek * (look.jaw - 0.3)));
  const chinHalf = chinWidth * look.chin;
  const top = Math.round(45 - height / 2);
  const chin = top + height + drop;
  const eyeY = top + Math.round(height * look.eyeLine);
  const noseY = eyeY + Math.round(height * 0.23);
  // However low the eyes, there is a chin under the mouth.
  const mouthY = Math.min(noseY + Math.round(height * 0.12), top + height - 7);
  const width = profile([
    [top, skull * 0.34], [top + 1.5, skull * 0.56], [top + 4, skull * 0.75], [top + 8, skull * 0.91], [top + 14, skull],
    [eyeY, temple], [noseY - 4, cheek], [mouthY + drop, jaw], [chin - 4, (jaw + chinHalf * 2) / 3], [chin - 1.5, chinHalf * 1.1],
    // A wide chin ends squarer.
    [chin, chinHalf * Math.min(0.95, 0.7 * look.chin)],
  ]);
  const half = (y: number) => (y < top || y > chin ? 0 : width(y));
  return { top, chin, eyeY, noseY, mouthY, skull, half, area: (x, y) => y >= top && y <= chin && Math.abs(x - CX) <= half(y) };
}

/**
 * The light comes from the upper left, so the right of a face turns away from it. Where the shadow starts is
 * given from crown (-1) to chin (1): it dips at the eye socket, swings out round the cheekbone and takes in the jaw.
 */
const shadowEdge = profile([[-1, 0.5], [-0.7, 0.74], [-0.25, 0.8], [0, 0.76], [0.25, 0.79], [0.55, 0.68], [0.8, 0.54], [1, 0.35]]);
function drawSkin(l: Layer, head: Head, skin: Skin, still: Head): void {
  const middle = (still.top + still.chin) / 2;
  const tall = (still.chin - still.top) / 2;
  fill(l, head.area, (x, y) => {
    const u = (x - CX) / Math.max(1, head.half(y));
    const past = u - shadowEdge((y - middle) / tall);
    // Light thrown back onto a dark face keeps its far edge apart from dark hair and the black behind.
    if (skin.base === 2 && u > 0.8 && u < 0.94 && y > (still.eyeY + still.top) / 2) return skin.base;
    // The left edge turns away a little too.
    if (past > 0 || u < -0.93) return skin.shadow;
    if (past > -0.07) return (skin.shadow + skin.base) / 2;
    return skin.base;
  });
}

function drawPlanes(l: Layer, look: HumanLook, head: Head, skin: Skin, dx: number): void {
  const onSkin = (area: Area, tone: number) => shade(l, both(area, head.area), () => tone);
  const { noseY, chin, top } = head;
  // Where the face catches the light. Only the fairest skin shows broad patches of it.
  if (skin.shine) {
    onSkin(ellipse(CX - 7 + dx, top + 11, 6.5, 2.4), skin.light);
    onSkin(ellipse(CX - 1.5 + dx, chin - 4, 3, 1.3), skin.light);
  }
  if (look.head === "gaunt") {
    for (const side of [-1, 1] as const) {
      stroke(l, [[CX + side * 15 + dx, noseY - 3], [CX + side * 12 + dx, noseY + 4]], side < 0 ? 1.4 : 2.4, skin.shadow);
    }
  }
  if (look.age === "old") {
    stroke(l, [[CX - 7 + dx, top + 13.5], [CX - 2 + dx, top + 12.5], [CX + 3 + dx, top + 12.5], [CX + 7 + dx, top + 13.5]], 1, skin.shadow);
  }
}

/** How far the lids, brows and mouth move for each expression. */
const moods: Record<Expression, {
  lidTop: number; lidBottom: number; smileEye: number; iris: number;
  brow: [inner: number, middle: number, outer: number]; corners: number; gap: number; width: number;
}> = {
  calm: { lidTop: 1, lidBottom: 1, smileEye: 0, iris: 0, brow: [0, 0, 0], corners: 0, gap: 0, width: 1 },
  pleased: { lidTop: 0.95, lidBottom: 0.6, smileEye: 1.2, iris: 0, brow: [-0.5, -1.5, 0], corners: -3, gap: 0, width: 1.18 },
  wary: { lidTop: 0.55, lidBottom: 0.75, smileEye: 0, iris: 0, brow: [3, 1, -0.5], corners: 1.5, gap: 0, width: 0.82 },
  alarmed: { lidTop: 1.5, lidBottom: 1.5, smileEye: 0, iris: -0.6, brow: [-4.5, -3.5, -1.5], corners: 1.5, gap: 3, width: 0.78 },
};

function drawEye(l: Layer, look: HumanLook, head: Head, skin: Skin, pose: Pose, side: -1 | 1, dx: number): void {
  const [styled, up, down, lift, crease] = eyeStyles[look.eyes];
  const width = styled + look.eyeWidth;
  const mood = moods[pose.expression];
  const cx = CX + side * look.eyeGap + dx;
  const cy = head.eyeY;
  const a = width / 2;
  const openUp = up * (look.lashes ? 1.12 : 0.95) * mood.lidTop * (pose.lids === "half" ? 0.3 : 1);
  const openDown = down * mood.lidBottom;
  const low = skin.shadow;
  const gaze = pose.expression === "wary" ? look.side * 2 : 0;
  const irisR = 2.6 + mood.iris;
  for (let i = 0; i < width; i++) {
    const x = Math.floor(cx - a) + i;
    const s = (i + 0.5 - a) / a;
    const outer = s * side;
    const slant = -lift * outer;
    const arc = Math.sqrt(Math.max(0, 1 - s * s));
    // A frown pulls the inner end of the upper lid down.
    const frown = pose.expression === "wary" ? Math.max(0, -outer) * 1.2 : 0;
    const top = Math.round(cy - openUp * arc + slant + frown);
    let bottom = Math.round(cy + openDown * arc ** 1.4 + slant - mood.smileEye * arc);
    // An open eye never narrows to nothing.
    if (Math.abs(s) < 0.65 && openUp >= 1) bottom = Math.max(bottom, top + 2);
    if (pose.lids === "shut") {
      const line = Math.round(cy + 0.4 + arc * (pose.expression === "pleased" ? -1.4 : 0.9) + slant);
      dot(l, x, line, skin.line);
      if (look.lashes) {
        if (outer > -0.3) dot(l, x, line + 1, skin.line);
        if (outer > 0.75) dot(l, x + side, line + 2, skin.line);
      } else if (outer > 0.55) dot(l, x, line + 1, low);
      dot(l, x, line - 3, crease ? low : skin.base);
      continue;
    }
    for (let y = top; y < bottom; y++) {
      // The far corner of the white sits in shadow, which stops the eyes staring.
      dot(l, x, y, Math.abs(s) > 0.7 ? skin.white - 1 : skin.white);
      const ix = x + 0.5 - (cx + gaze), iy = y + 0.5 - (cy - 0.3);
      if (ix * ix + iy * iy <= irisR * irisR) dot(l, x, y, ix * ix + iy * iy <= 1.3 ? 0 : look.iris === "light" ? 2 : 1);
    }
    dot(l, x, top - 1, skin.line);
    if (look.lashes) {
      // A heavier lid, flicked up and out at the far corner.
      if (outer > -0.3) dot(l, x, top - 2, skin.line);
      if (outer > 0.75) for (const [out, rise] of [[1, 1], [1, 2], [2, 2], [2, 3]] as const) dot(l, x + side * out, top - rise, skin.line);
    } else if (outer > 0.6) dot(l, x, top - 2, low);
    if (crease === 2 && Math.abs(s) < 0.9) dot(l, x, top - 3, low);
    else if (crease === 1 && Math.abs(s) < 0.5) dot(l, x, top - 3, low);
    if (outer > -0.1) dot(l, x, bottom, skin.shadow);
    if (mood.smileEye && Math.abs(s) < 0.7) dot(l, x, bottom + 2, skin.light);
  }
  if (pose.lids !== "shut" && openUp >= 1) dot(l, Math.floor(cx + gaze - 1), Math.floor(cy - 1.5), 4);
  if (look.age === "old") {
    stroke(l, [[cx - 3, cy + 5.5], [cx + 1, cy + 6]], 1, low);
    stroke(l, [[cx + side * (a + 1.5), cy + 1], [cx + side * (a + 3.5), cy + 2.5]], 1, skin.shadow);
  }
}

function drawBrow(l: Layer, look: HumanLook, head: Head, skin: Skin, pose: Pose, side: -1 | 1, dx: number): void {
  const [inner, middle, outer] = moods[pose.expression].brow;
  // In a wary face one brow stays up.
  const raised = pose.expression === "wary" && side === look.side ? -3.5 : 0;
  const cx = CX + side * look.eyeGap + dx;
  const y = head.eyeY - 7.5 - look.brow.lift;
  const hair = hairTones[look.hairTone];
  const tone = hair >= 3 ? skin.base - 1 : Math.max(0, skin.base - 2);
  const path = curve([
    [cx - side * 5.5, y + 0.8 + inner + raised * 0.7],
    [cx + side * 0.5, y - look.brow.arch + middle + raised],
    [cx + side * 6.5, y + 1 + outer + raised * 0.5],
  ], 10);
  stroke(l, path, look.brow.weight, tone, Math.max(1, look.brow.weight - 1.4));
  if (look.jewels.includes("brow ring") && side === look.side) {
    // Through the outer end: a bead above and one below, which move with the brow.
    const [x, y] = path[path.length - 7]!;
    for (const drop of [-look.brow.weight / 2 - 2, look.brow.weight / 2 + 1]) bead(l, x, y + drop);
  }
}

function drawNose(l: Layer, look: HumanLook, head: Head, skin: Skin, dx: number): void {
  const [bridge, wide, round, long] = noseStyles[look.nose];
  const wing = Math.max(3.4, wide * look.noseSize);
  const tip = round * look.noseSize;
  const extra = long + look.noseLength;
  const cx = CX + dx;
  const base = head.noseY + Math.round(extra / 2);
  const low = skin.shadow;
  const start = head.eyeY + (look.nose === "button" ? 4 : 0);
  for (let y = start; y <= base - 3; y++) {
    const t = (y - start) / Math.max(1, base - 3 - start);
    const hump = look.nose === "aquiline" ? Math.round(Math.sin(t * Math.PI) * 1.4) : 0;
    const x = Math.floor(cx + bridge - 1 + t * 0.8) + hump;
    dot(l, x, y, skin.shadow);
    if (t > 0.6) dot(l, x + 1, y, skin.shadow);
    if (t > 0.1 && t < 0.85) dot(l, Math.floor(cx - 1.5) + hump, y, skin.light);
  }
  fill(l, ellipse(cx + 0.5, base + 1.2, tip + 2.2, 1.3), skin.shadow);
  fill(l, ellipse(cx - 0.8, base - 2, tip * 0.6, 1.4), skin.light);
  for (const side of [-1, 1] as const) {
    const edge = cx + side * wing;
    stroke(l, [[edge - side * 1.2, base - 3.5], [edge, base - 1.5], [edge - side * 0.8, base + 0.5]], 1, side < 0 ? low : skin.shadow);
    // Nostrils.
    stroke(l, [[cx + side * (wing - 3), base - 0.3], [cx + side * (wing - 1.8), base - 0.3]], 1, skin.line);
  }
  if (look.nose === "round") stroke(l, [[cx + tip - 1, base - 3], [cx + tip, base - 1]], 1, low);
  if (look.jewels.includes("nose stud")) {
    bead(l, cx + look.side * (wing - 0.5), base - 2);
  }
  if (look.jewels.includes("septum ring")) {
    hoop(l, [[cx - 3, base + 0.5], [cx - 2, base + 3], [cx, base + 3.8], [cx + 2, base + 3], [cx + 3, base + 0.5]]);
  }
  if (look.age !== "young adult" && look.facial === "none") {
    for (const side of [-1, 1] as const) {
      stroke(l, [[cx + side * (wing + 1.5), base - 1], [cx + side * (wing + 3.5), base + 3], [cx + side * (wing + 4), base + (look.age === "old" ? 7 : 4)]], 1, low);
    }
  }
}

function drawMouth(l: Layer, look: HumanLook, head: Head, skin: Skin, pose: Pose, dx: number): void {
  const mood = moods[pose.expression];
  const { width, upper, lower, grin } = look.mouth;
  const round = pose.mouth === 3;
  const spread = round ? 0.62 : mood.width * (pose.mouth === 2 ? 0.92 : 1);
  // A startled mouth is a hollow "o", with no teeth showing.
  const hollow = round || pose.expression === "alarmed";
  const m = Math.max(4, Math.round((width * spread) / 2));
  // A grin shows teeth even at rest.
  const resting = pose.expression === "pleased" && grin ? 2.6 : mood.gap;
  const talking = [resting, Math.max(2.4, resting * 0.6), Math.max(5.6, resting + 2), 5.4][pose.mouth]!;
  const gap = pose.expression === "wary" ? talking * 0.75 : talking;
  const lip = skin.shadow;
  const corner = (s: number) => {
    if (pose.expression === "wary") return s * look.side > 0 ? -0.5 * s * s : (mood.corners + 1) * s * s;
    return mood.corners * s * s;
  };
  const cy = head.mouthY;
  const cx = CX + dx;
  // Skin the mouth sits on: nothing of the planes below may cut across it.
  for (let x = cx - m; x < cx + m; x++) {
    const s = (x + 0.5 - cx) / m;
    const curl = corner(s);
    const bow = Math.abs(s) < 0.18 ? 0.8 : 0;
    const line = Math.round(cy + curl - (mood.corners < 0 ? -1 : 0));
    const open = gap > 0.5 ? gap * (hollow ? Math.sqrt(Math.max(0, 1 - s * s)) : 1 - Math.abs(s) ** (pose.expression === "pleased" ? 3 : 2)) : 0;
    const rows = Math.round(open);
    const top = Math.round(line - upper * (1 - Math.abs(s) ** 1.6) + bow);
    for (let y = top; y < line; y++) dot(l, x, y, lip);
    if (rows === 0) {
      dot(l, x, line, skin.line);
    } else {
      dot(l, x, line - 1, skin.line);
      for (let y = line; y < line + rows; y++) dot(l, x, y, 0);
      // Teeth above, and the tongue at the bottom of a wide mouth.
      if (rows >= 2 && Math.abs(s) < 0.8 && !hollow) {
        dot(l, x, line, skin.white);
        if (pose.expression === "pleased" && rows >= 4) dot(l, x, line + 1, skin.white);
      }
      if (rows >= 4 && Math.abs(s) < 0.45) dot(l, x, line + rows - 1, 1.5);
    }
    const under = line + Math.max(rows, 1);
    const full = Math.round(lower * Math.sqrt(Math.max(0, 1 - s * s)));
    const shine = s > -0.5 && s < 0.2;
    // Tinted lips are filled above and below; others show their lower lip only by where it catches the light.
    for (let y = under; y < under + full; y++) {
      dot(l, x, y, look.mouth.tinted ? (y === under && shine ? skin.base : skin.shadow) : y === under && shine ? skin.light : skin.base);
    }
    if (rows > 0) dot(l, x, under, lip);
    if (Math.abs(s) < 0.6) dot(l, x, under + full, skin.shadow);
  }
  // The corners, which carry most of a smile or a frown.
  for (const side of [-1, 1] as const) {
    const curl = corner(side);
    const x = side < 0 ? cx - m - 1 : cx + m;
    const y = Math.round(cy + curl + (mood.corners < 0 ? 1 : 0));
    dot(l, x, y, skin.line);
    if (pose.expression === "pleased") {
      dot(l, x + side, y - 1, skin.shadow);
      dot(l, x + side, y - 2, skin.shadow);
    }
    if (pose.expression === "wary" && side !== look.side) dot(l, x + side, y + 1, skin.shadow);
  }
  if (look.jewels.includes("lip ring")) {
    // Round the lower lip to one side, so it moves with every word.
    const at = look.side * 0.5;
    const rows = gap > 0.5 ? Math.round(gap * (hollow ? Math.sqrt(1 - at * at) : 1 - 0.5 ** (pose.expression === "pleased" ? 3 : 2))) : 0;
    const x = cx + at * m;
    const y = Math.round(cy + corner(at)) + Math.max(rows, 1);
    hoop(l, [[x - 1.5, y], [x - 1.5, y + lower], [x, y + lower + 1], [x + 1.5, y + lower], [x + 1.5, y]]);
  }
}

/** A thin metal ring seen from the front, with its shadow under it, so it shows on any skin. */
function hoop(l: Layer, points: Point[]): void {
  const path = curve(points, 6);
  stroke(l, path.map(([x, y]) => [x, y + 1] as Point), 1, 0);
  stroke(l, path, 1, 4);
}

/** A metal bead with its shadow below and to the right. */
function bead(l: Layer, x: number, y: number): void {
  x = Math.round(x) - 1;
  y = Math.round(y) - 1;
  fill(l, rect(x + 1, y + 1, x + 3, y + 3), 0);
  fill(l, rect(x, y, x + 2, y + 2), 4);
}

/** A step darker for the far side, except that black hair has no darker step to give and stays visible. */
const dim = (tone: number) => (tone <= 1 ? tone : clampTone(tone - 1));

/** Strands: short strokes a step lighter or darker, along the way the hair grows. */
function flecks(l: Layer, area: Area, tone: number, rng: HullRng, count: number, flow: (x: number, y: number) => Point): void {
  for (let i = 0; i < count; i++) {
    const x = rng.int(0, SIZE - 1), y = rng.int(0, SIZE - 1);
    if (!area(x + 0.5, y + 0.5) || at(l, x, y) < 0) continue;
    const [vx, vy] = flow(x, y);
    const length = Math.hypot(vx, vy) || 1;
    // The brightest hair has nothing lighter to show its strands with, and black nothing darker.
    const change = i % 2 === 0 && x < CX + 8 && tone < 4 ? 1 : tone > 1 ? -1 : 0;
    const reach = rng.int(3, 6);
    for (let n = 0; n < reach; n++) {
      const px = x + (vx / length) * n, py = y + (vy / length) * n;
      if (area(Math.floor(px) + 0.5, Math.floor(py) + 0.5)) dot(l, px, py, clampTone(tone + change));
    }
  }
}

function drawFacialHair(l: Layer, look: HumanLook, head: Head, skin: Skin, pose: Pose, dx: number, rng: HullRng): void {
  const kind = look.facial;
  if (kind === "none") return;
  // A beard at the brightness of the face's own shade would read as shadow, not hair.
  const own = hairTones[look.hairTone];
  const tone = own >= 3 ? 4 : own === skin.shadow && skin.shadow > 1 ? own - 1 : own;
  const strand = tone >= 3 ? tone - 1 : tone + 1;
  const cx = CX + dx;
  const half = Math.max(7, look.mouth.width / 2);
  const { noseY, mouthY, chin, eyeY } = head;
  // Where the beard begins: high at the ears, dipping to below the nose.
  const starts = (x: number) => {
    const u = Math.min(1, Math.max(0, (Math.abs(x - cx) - half * 0.8) / 8));
    return mouthY - 2 - u * (mouthY - eyeY - 3);
  };
  const lips: Area = ellipse(cx, mouthY + 1.5 + (pose.mouth === 2 ? 1.5 : 0), half + 1, pose.mouth === 2 ? 6 : pose.mouth ? 4.8 : 3.8);
  // A ragged upper edge.
  const jaw: Area = (x, y) => head.area(x, y) && y >= starts(x) + [0, -1, 0, 1, -1][Math.floor(x) % 5]! && !lips(x, y);
  /** Short strokes in rows, the way a beard falls. */
  const combed = (area: Area, count: number) => {
    for (let i = 0; i < count; i++) {
      const x = cx + rng.int(-18, 17), y = rng.int(noseY - 4, chin + 16);
      const lean = x < cx ? -0.35 : 0.35;
      const mark = x < cx + 4 ? strand : dim(tone);
      for (let n = 0; n < 3; n++) if (area(Math.floor(x + lean * n) + 0.5, y + n + 0.5)) dot(l, x + lean * n, y + n, mark);
    }
  };
  if (kind === "stubble") {
    const area = either(jaw, both(head.area, rect(cx - half, noseY + 2, cx + half, mouthY - 2)));
    for (let y = noseY - 8; y <= chin; y++) {
      for (let x = cx - 24; x < cx + 24; x++) {
        if ((x + y * 2) % 4 === 0 && area(x + 0.5, y + 0.5) && at(l, x, y) >= skin.base) dot(l, x, y, skin.shadow);
      }
    }
    return;
  }
  if (kind === "beard" || kind === "long beard") {
    const length = kind === "beard" ? 4 : 16;
    const hang = polygon([cx - 17, chin - 8], [cx - 14, chin], [cx - 6, chin + length], [cx, chin + length + 1], [cx + 6, chin + length], [cx + 14, chin], [cx + 17, chin - 8]);
    const area: Area = (x, y) => jaw(x, y) || (hang(x, y) && !lips(x, y));
    fill(l, area, (x) => (x > cx + 10 ? dim(tone) : tone));
    combed(area, kind === "beard" ? 90 : 130);
  }
  if (kind === "goatee") {
    const area: Area = (x, y) => !lips(x, y) && ellipse(cx, chin - 3, half - 0.5, 7)(x, y) && y > mouthY + 2;
    fill(l, area, tone);
    combed(area, 16);
    for (const side of [-1, 1] as const) stroke(l, [[cx + side * (half + 0.5), mouthY - 2], [cx + side * (half - 0.5), chin - 4]], 2, tone);
  }
  if (kind === "sideburns") {
    const area: Area = (x, y) => head.area(x, y) && Math.abs(x - cx) > head.half(y) - 6 && y > eyeY - 4 && y < mouthY + 1;
    fill(l, area, tone);
    combed(area, 60);
    return;
  }
  // A moustache, for all that is left.
  const droop = kind === "handlebar" ? -3 : kind === "moustache" ? 1.5 : 2.5;
  for (const side of [-1, 1] as const) {
    const path = curve([[cx + side * 0.5, noseY + 3], [cx + side * half * 0.6, mouthY - 3], [cx + side * (half + 2), mouthY - 2 + droop]], 10);
    stroke(l, path, kind === "handlebar" ? 3 : 3.4, tone, 1.4);
    if (kind === "handlebar") stroke(l, [[cx + side * (half + 2), mouthY - 5], [cx + side * (half + 3), mouthY - 7]], 1.4, tone);
    stroke(l, curve([[cx + side, noseY + 2.5], [cx + side * half * 0.6, mouthY - 4]], 6), 1, strand);
  }
}

/** The dome of hair over a skull: an outline `across` wider and `above` higher than the head. */
function dome(head: Head, across: number, above: number, down: number, power = 2.3): Area {
  const cy = head.top + 18;
  const rx = head.skull + across, ry = 18 + above;
  return (x, y) => (y <= cy ? squircle(CX, cy, rx, ry, power)(x, y) : y <= down && Math.abs(x - CX) <= rx);
}

/** How hair is lit: a sheen over the upper left, darker to the right. */
function hairShade(head: Head, tone: number, rx = head.skull): (x: number, y: number) => number {
  return (x, y) => {
    const e = ((x - CX + 4) / (rx * 0.85)) ** 2 + ((y - head.top - 11) / 13) ** 2;
    if (e > 0.6 && e < 0.9 && x < CX + 4 && y < head.top + 11) return clampTone(tone + 1);
    if (x > CX + rx * 0.55) return dim(tone);
    return tone;
  };
}

function curls(l: Layer, head: Head, rx: number, above: number, down: number, size: number, tone: number, rng: HullRng): void {
  const cy = head.top + 18;
  // A bumpy edge of small round tufts, then a few curled strokes inside.
  for (let n = 0; n <= 30; n++) {
    const angle = Math.PI * (-0.12 + (1.24 * n) / 30);
    const x = CX - Math.cos(angle) * rx;
    const y = cy - Math.sin(angle) * (18 + above);
    if (y <= down) fill(l, ellipse(x + rng.range(-1, 1), y + rng.range(-1, 1), size, size), hairShade(head, tone, rx));
  }
}

function curlTexture(l: Layer, area: Area, tone: number, rng: HullRng, count: number): void {
  for (let i = 0; i < count; i++) {
    const x = rng.int(4, SIZE - 5), y = rng.int(0, 70);
    if (!area(x + 0.5, y + 0.5) || at(l, x, y) < 0) continue;
    const light = x < CX + 4 && i % 3 !== 0;
    const mark = clampTone(tone + (light ? 1 : -1));
    for (const [ox, oy] of [[0, 1], [1, 0], [2, 1]] as const) if (area(x + ox + 0.5, y + oy + 0.5)) dot(l, x + ox, y + oy, mark);
  }
}

/** Hair that falls behind the head and shoulders. */
function drawBackHair(l: Layer, look: HumanLook, head: Head, skin: Skin, rng: HullRng): void {
  const tone = hairOn(look.hairTone, skin);
  const { top, chin, skull } = head;
  const streaks = (area: Area) => {
    for (let x = CX - 34; x < CX + 34; x += 4) {
      const lean = rng.range(-2, 2);
      for (let y = top + 8; y < SIZE; y++) {
        const px = x + Math.round((lean * (y - top)) / 50);
        if (area(px + 0.5, y + 0.5) && rng.chance(0.82)) dot(l, px, y, x < CX && tone < 4 ? tone + 1 : dim(tone));
      }
    }
  };
  if (look.hair === "long" || look.hair === "waves") {
    const wave = look.hair === "waves" ? 2.5 : 0.6;
    const area: Area = (x, y) => y > top + 14 && y < 92 && Math.abs(x - CX) <= skull + 5 + Math.sin(y / 3.4) * wave + (y - top) * 0.1;
    fill(l, area, (x) => (x > CX + 12 ? dim(tone) : tone));
    streaks(area);
  }
  if (look.hair === "bob") {
    const area: Area = (x, y) => y > top + 14 && y < chin + 2 && Math.abs(x - CX) <= skull + 6 - Math.max(0, y - (chin - 12)) ** 2 * 0.045;
    fill(l, area, tone);
    streaks(area);
  }
  if (look.hair === "locs") {
    for (let n = -5; n <= 5; n++) {
      const x = CX + n * (skull + 6) / 5.2;
      const end = 76 + rng.int(0, 14);
      const path = curve([[CX + n * 3, top + 6], [x, top + 26], [x + n * 0.8 + rng.range(-2, 2), end]], 8);
      stroke(l, path, 4.4, 0);
      stroke(l, path, 3, n < 0 ? tone : dim(tone));
    }
  }
  if (look.hair === "afro") {
    const area = ellipse(CX, top + 18, skull + 13, 27);
    fill(l, area, tone);
    curlTexture(l, area, tone, rng, 110);
  }
  if (look.hair === "ponytail") {
    const s = look.side;
    // Under a hat it leaves from below the brim.
    const path = look.headwear === "none" || look.headwear === "goggles"
      ? curve([[CX + s * 8, top - 1], [CX + s * (skull + 8), top + 3], [CX + s * (skull + 11), top + 24], [CX + s * (skull + 8), top + 48]], 10)
      : curve([[CX + s * (skull - 3), top + 18], [CX + s * (skull + 8), top + 22], [CX + s * (skull + 9), top + 36], [CX + s * (skull + 6), top + 52]], 10);
    stroke(l, path, 11, tone, 5);
    stroke(l, path.map(([x, y]) => [x - 1.5, y - 1.5] as Point), 2, clampTone(tone + 1), 1);
    stroke(l, path.map(([x, y]) => [x + 2.5, y + 0.5] as Point), 1.5, clampTone(tone - 1), 1);
  }
}

function drawFrontHair(l: Layer, look: HumanLook, head: Head, skin: Skin, rng: HullRng): void {
  const style = look.hair;
  const tone = hairOn(look.hairTone, skin);
  const { top, eyeY, chin, skull } = head;
  const s = look.side;
  if (style === "bald") {
    fill(l, ellipse(CX - 8, top + 6, 5, 2.5), skin.light);
    return;
  }
  const edge = (x: number, y: number) => Math.abs(x - CX) - head.half(y);
  const back = (x: number, y: number): Point => [(x - CX) * 0.25, (y - top) * 0.1 + 1];
  const lay = (area: Area, rx: number, flow = back, strands = 140) => {
    fill(l, area, hairShade(head, tone, rx));
    flecks(l, area, tone, rng, strands, flow);
  };
  /** Hair above the hairline, and down the sides of the face to `side`. */
  const cap = (outer: Area, line: (x: number) => number, width: number, side: number): Area =>
    (x, y) => outer(x, y) && (y < line(x) || (y < side && edge(x, y) > -width));
  /** The skin under the hairline is a little shaded, so the hair sits on the head rather than in it. */
  const cast = (line: (x: number) => number) => shade(l, both(head.area, (x, y) => y >= line(x) && y < line(x) + 1.5 && edge(x, y) < -2), -1);
  const temples = (x: number) => (Math.abs(x - CX) / skull) ** 4 * 6;

  if (style === "buzz" || style === "mohawk") {
    const line = (x: number) => top + 8 + temples(x);
    // Cropped so close that the skin shows through, which is the one place hair is dithered.
    const between = (tone + skin.base) / 2;
    const area = cap(dome(head, 0.8, 0.8, eyeY), line, 2.5, eyeY - 2);
    fill(l, area, (x) => (x > CX + 12 ? clampTone(between - 1) : between));
    if (style === "mohawk") {
      const crest = polygon([CX - 6, top + 10], [CX - 9, top - 3], [CX - 5 * s, top - 12], [CX + 2, top - 13], [CX + 8, top - 6], [CX + 6, top + 10]);
      lay(crest, 9, (x) => [(x - CX) * 0.4, -1], 120);
    }
    return;
  }
  if (style === "receding") {
    const outer = dome(head, 1.8, 1, eyeY + 2);
    const area: Area = (x, y) => outer(x, y) && edge(x, y) > -5.5 && y > top + 5;
    lay(area, skull + 2, back, 90);
    for (let i = -3; i <= 3; i++) stroke(l, [[CX + i * 2.5, top + 4], [CX + i * 3.5 + 2 * s, top + 1]], 1, clampTone(tone));
    fill(l, ellipse(CX - 7, top + 7, 4, 2.2), skin.light);
    return;
  }
  if (style === "crop") {
    const line = (x: number) => top + 8 + temples(x) + (Math.floor(x / 3) % 2);
    cast(line);
    lay(cap(dome(head, 1.6, 3, eyeY), line, 3.5, eyeY - 1), skull + 2, (x, y) => [(x - CX) * 0.08, y < top + 6 ? 1 : 0.8]);
    return;
  }
  if (style === "side part") {
    const line = (x: number) => top + 6 + Math.max(-2, Math.min(9, ((x - CX) * -s + 8) * 0.32)) + temples(x) * 0.6;
    cast(line);
    const area = cap(dome(head, 2.6, 4.5, eyeY), line, 3.5, eyeY - 1);
    lay(area, skull + 3, (x) => [-s, 0.45 + Math.abs(x - CX) * 0.01]);
    stroke(l, [[CX + s * 9, top - 1], [CX + s * 11, top + 9]], 1.2, tone <= 1 ? tone + 1 : tone - 2);
    return;
  }
  if (style === "swept back" || style === "bun" || style === "ponytail") {
    const line = (x: number) => top + 7 + temples(x) + Math.max(0, 2.5 - Math.abs(x - CX) * 0.7);
    cast(line);
    const up = style === "swept back" ? 6 : 2.5;
    if (style === "bun") {
      const knot = ellipse(CX + 2 * s, top - 6, 9, 7.5);
      fill(l, knot, hairShade(head, tone, 9));
      curlTexture(l, knot, tone, rng, 50);
      stroke(l, [[CX + 2 * s - 8, top - 1], [CX + 2 * s + 8, top - 1]], 1, clampTone(tone - 1));
    }
    const area = cap(dome(head, 1.8, up, eyeY + 1), line, 3, eyeY);
    fill(l, area, hairShade(head, tone, skull + 2));
    // Combed strands, running from the hairline to the crown.
    for (let i = -6; i <= 6; i++) {
      const from = CX + i * 3.6;
      const path = curve([[from, line(from) - 1], [CX + i * 3, top + 1], [CX + i * 1.6, top - up]], 8).filter(([x, y]) => area(x, y));
      if (path.length > 1) stroke(l, path, 1, i < 1 ? clampTone(tone + 1) : dim(tone));
    }
    return;
  }
  if (style === "bob") {
    const fringe = (x: number) => eyeY - 10 + Math.abs(((x + 1) % 5) - 2) * 0.8;
    const inside: Area = (x, y) => edge(x, y) > -2.5 || y < fringe(x);
    const area = both(dome(head, 4.5, 4, chin), (x, y) => inside(x, y) && y < chin - 1 - Math.max(0, 3 - edge(x, y)) &&
      Math.abs(x - CX) <= skull + 4.5 - Math.max(0, y - (chin - 14)) ** 2 * 0.04);
    cast(fringe);
    lay(area, skull + 4, (x) => [(x - CX) * 0.04, 1], 200);
    return;
  }
  if (style === "curls") {
    const line = (x: number) => top + 9 + temples(x) + (Math.floor((x + 1) / 4) % 2) * 1.5;
    const area = cap(dome(head, 3, 3.5, eyeY + 4), line, 3.5, eyeY + 2);
    cast(line);
    curls(l, head, skull + 2.5, 3, eyeY + 2, 3.6, tone, rng);
    fill(l, area, hairShade(head, tone, skull + 3));
    curlTexture(l, (x, y) => area(x, y) || (y < top + 4 && Math.abs(x - CX) < skull + 5), tone, rng, 100);
    return;
  }
  if (style === "afro") {
    const line = (x: number) => top + 9 + temples(x) * 0.8;
    const area = cap(dome(head, 9, 9, eyeY + 6, 2), line, 3, eyeY - 2);
    cast(line);
    curls(l, head, skull + 9, 9, eyeY + 6, 4, tone, rng);
    fill(l, area, hairShade(head, tone, skull + 9));
    curlTexture(l, area, tone, rng, 170);
    return;
  }
  if (style === "long" || style === "waves") {
    const part = CX + s * 7;
    const line = (x: number) => top + 5 + Math.min(12, Math.abs(x - part) * 0.55);
    cast(line);
    lay(cap(dome(head, 3.2, 3.5, eyeY + 8), line, 3.5, eyeY + 6), skull + 4, (x) => [(x - part) * 0.12, 1], 190);
    const wave = style === "waves" ? 2.4 : 0.5;
    for (const side of [-1, 1] as const) {
      // A lock falls in front of each shoulder.
      const path = curve([
        [CX + side * (skull + 1), eyeY], [CX + side * (skull + 2 + wave), eyeY + 14],
        [CX + side * (skull - wave), eyeY + 27], [CX + side * (skull + 1 + wave), eyeY + 40],
      ], 10);
      stroke(l, path, 7.5, side < 0 ? tone : dim(tone), 3);
      stroke(l, path.map(([x, y]) => [x - 1.5, y] as Point), 1, clampTone(tone + 1));
      stroke(l, path.map(([x, y]) => [x + 1.5, y] as Point), 1, dim(tone));
    }
    return;
  }
  if (style === "locs") {
    const line = (x: number) => top + 9 + temples(x);
    cast(line);
    const area = cap(dome(head, 3, 4, eyeY), line, 3, eyeY - 2);
    fill(l, area, clampTone(tone - 1));
    for (let i = -6; i <= 6; i++) {
      const path = curve([[CX + i * 1.5, top - 3], [CX + i * 3.2, top + 2], [CX + i * 4, line(CX + i * 4) - 1.5]], 8);
      stroke(l, path, 2.6, i < 3 ? tone : dim(tone));
      stroke(l, path, 1, clampTone(tone + (i < 1 ? 1 : 0)));
    }
    for (const side of [-1, 1] as const) {
      const path = curve([[CX + side * (skull - 2), top + 8], [CX + side * (skull + 3), eyeY + 6], [CX + side * (skull + 2), eyeY + 30]], 10);
      stroke(l, path, 5.4, 0);
      stroke(l, path, 3.6, tone);
      for (let i = 4; i < path.length; i += 4) dot(l, path[i]![0], path[i]![1], clampTone(tone + 1));
    }
    return;
  }
  // Braids: hair drawn tight to the head and a plait over each shoulder.
  const line = (x: number) => top + 8 + temples(x) - (Math.abs(x - CX) < 1.5 ? 2 : 0);
  cast(line);
  lay(cap(dome(head, 1.6, 2.5, eyeY + 2), line, 3, eyeY), skull + 2, (x) => [x < CX ? -1 : 1, 0.7]);
  stroke(l, [[CX, top - 2], [CX, top + 6]], 1.2, tone <= 1 ? tone + 1 : tone - 2);
  for (const side of [-1, 1] as const) {
    for (let n = 0; n < 9; n++) {
      const x = CX + side * (skull + 1 - n * 0.4), y = eyeY + 2 + n * 4.8;
      const link = ellipse(x + (n % 2 ? 0.8 : -0.8), y, 4.2 - n * 0.2, 3.4);
      fill(l, link, side < 0 ? tone : dim(tone));
      stroke(l, [[x - 3, y - 1], [x, y + 2], [x + 3, y - 1]], 1, clampTone(tone - 1));
      dot(l, x - 1.5, y - 1.5, clampTone(tone + 1));
    }
    stroke(l, [[CX + side * (skull - 3), eyeY + 45], [CX + side * (skull - 3), eyeY + 48]], 4, 4);
  }
}

function drawEars(l: Layer, head: Head, skin: Skin): void {
  for (const side of [-1, 1] as const) {
    const x = CX + side * (head.half(head.eyeY + 3) + 1.5);
    const y = head.eyeY + 3;
    fill(l, ellipse(x, y, 3.8, 6.5), side < 0 ? skin.base : skin.shadow);
    stroke(l, [[x + side * 0.5, y - 4], [x + side * 1.8, y - 1], [x + side * 0.5, y + 2]], 1, side < 0 ? skin.shadow : clampTone(skin.shadow - 1));
  }
}

/** Drawn after the hair, so that an earring still hangs below it. */
function drawEarrings(l: Layer, look: HumanLook, head: Head): void {
  const kind = earrings.find((one) => look.jewels.includes(one));
  if (!kind) return;
  const gems = layer();
  for (const side of [-1, 1] as const) {
    const x = CX + side * (head.half(head.eyeY + 3) + 2);
    const lobe = head.eyeY + 9;
    if (kind === "ear studs") fill(gems, ellipse(x, lobe - 0.5, 2.2, 2.2), 4);
    if (kind === "hoop earrings") fill(gems, except(ellipse(x, lobe + 4, 4.4, 5), ellipse(x, lobe + 4, 2.6, 3.2)), 4);
    if (kind === "drop earrings") {
      stroke(gems, [[x, lobe - 1], [x, lobe + 5]], 1, 3);
      fill(gems, polygon([x, lobe + 4], [x + 3, lobe + 8.5], [x, lobe + 13], [x - 3, lobe + 8.5]), 4);
      fill(gems, rect(x - 0.5, lobe + 8, x + 1, lobe + 10), 2);
    }
  }
  over(l, gems, 0, 0, 0);
}

/** A stone on a chain, over whatever is worn. */
function drawPendant(l: Layer, look: HumanLook, dy: number): void {
  if (!look.jewels.includes("pendant")) return;
  const chain = curve([[CX - look.neck - 2, 76 + dy], [CX - 5, 85 + dy], [CX, 87 + dy], [CX + 5, 85 + dy], [CX + look.neck + 2, 76 + dy]], 10);
  stroke(l, chain.map(([x, y]) => [x, y + 1] as Point), 1, 0);
  stroke(l, chain, 1, 4);
  const stone = layer();
  fill(stone, polygon([CX, 86 + dy], [CX + 4, 90.5 + dy], [CX, 95 + dy], [CX - 4, 90.5 + dy]), 4);
  fill(stone, polygon([CX, 89 + dy], [CX + 2, 91 + dy], [CX, 93 + dy], [CX - 2, 91 + dy]), 2);
  over(l, stone, 0, 0, 0);
}

function drawEyewear(l: Layer, look: HumanLook, head: Head, skin: Skin, dx: number): void {
  const { eyeY } = head;
  const s = look.side;
  const frame = 0;
  const temple = (side: number, from: number) => stroke(l, [[from, eyeY - 2], [CX + side * (head.half(eyeY) + 1), eyeY - 1]], 1, frame);
  if (look.eyewear === "round glasses" || look.eyewear === "square glasses") {
    for (const side of [-1, 1] as const) {
      const cx = CX + side * look.eyeGap + dx;
      const rim = look.eyewear === "round glasses"
        ? except(ellipse(cx, eyeY + 1, 7.4, 6.4), ellipse(cx, eyeY + 1, 6.3, 5.3))
        : except(squircle(cx, eyeY + 1, 8, 5.8, 5), squircle(cx, eyeY + 1, 6.9, 4.8, 5));
      fill(l, rim, frame);
      stroke(l, [[cx - 5.5, eyeY - 0.5], [cx - 3, eyeY - 3.5]], 1, 4);
      stroke(l, [[cx + side * 3, eyeY + 4.5], [cx + side * 5, eyeY + 2.5]], 1, skin.light);
      temple(side, cx + side * 8);
    }
    stroke(l, [[CX - look.eyeGap + 7.5 + dx, eyeY - 2], [CX + dx, eyeY - 3], [CX + look.eyeGap - 7.5 + dx, eyeY - 2]], 1, frame);
  }
  if (look.eyewear === "goggles") {
    // Thick rims and a wide strap. The lenses are clear, so the eyes inside still blink and narrow.
    for (const side of [-1, 1] as const) {
      stroke(l, [[CX + side * (look.eyeGap + 8) + dx, eyeY], [CX + side * (head.half(eyeY) + 2), eyeY - 2]], 5.5, frame);
      stroke(l, [[CX + side * (look.eyeGap + 8) + dx, eyeY], [CX + side * (head.half(eyeY) + 2), eyeY - 2]], 3, 2);
    }
    for (const side of [-1, 1] as const) {
      const cx = CX + side * look.eyeGap + dx;
      const lens = squircle(cx, eyeY, 7, 6, 2.8);
      fill(l, except(squircle(cx, eyeY, 10.5, 9, 2.8), lens), frame);
      fill(l, except(squircle(cx, eyeY, 9.4, 8, 2.8), squircle(cx, eyeY, 7.8, 6.8, 2.8)), (x, y) => (x - cx + (y - eyeY) < 2 ? 4 : 2));
      stroke(l, [[cx - 5.5, eyeY - 1], [cx - 2.5, eyeY - 4.5]], 1, 4);
    }
    stroke(l, [[CX - 2 + dx, eyeY - 1], [CX + 2 + dx, eyeY - 1]], 2, 3);
  }
  if (look.eyewear === "monocle") {
    const cx = CX + s * look.eyeGap + dx;
    fill(l, except(ellipse(cx, eyeY, 8, 8), ellipse(cx, eyeY, 6.6, 6.6)), 4);
    stroke(l, curve([[cx + s * 6, eyeY + 5], [cx + s * 11, eyeY + 16], [cx + s * 8, eyeY + 34]], 10), 1, 3);
  }
  if (look.eyewear === "eyepatch") {
    const cx = CX + s * look.eyeGap + dx;
    const strap = 0;
    stroke(l, [[cx, eyeY - 3], [CX - s * (head.skull - 1), head.top + 8]], 2.2, strap);
    stroke(l, [[cx, eyeY - 1], [CX + s * (head.half(eyeY) + 1), eyeY - 4]], 2.2, strap);
    const patch = squircle(cx, eyeY + 0.5, 8, 6.5, 2.8);
    fill(l, patch, 0);
    // A stitched leather edge, lit from the upper left.
    fill(l, except(squircle(cx, eyeY + 0.5, 6.8, 5.4, 2.8), squircle(cx, eyeY + 0.5, 5.6, 4.3, 2.8)), (x, y) => (x - cx + (y - eyeY) < 0 ? 3 : 1));
    stroke(l, [[cx - 3.5, eyeY - 1], [cx - 1.5, eyeY - 2.5]], 1, 2);
  }
  if (look.eyewear === "implant") {
    const cx = CX + s * look.eyeGap + dx;
    const plate = except(squircle(cx + s * 2, eyeY, 10.5, 8, 3), ellipse(cx, eyeY, 5.6, 5.2));
    fill(l, both(plate, head.area), (_, y) => (y < eyeY - 3 ? 3 : y > eyeY + 4 ? 1 : 2));
    fill(l, ellipse(cx, eyeY, 5.6, 5.2), 0.25);
    fill(l, except(ellipse(cx, eyeY, 3.8, 3.8), ellipse(cx, eyeY, 2.4, 2.4)), 3);
    fill(l, ellipse(cx, eyeY, 1.6, 1.6), 4);
    for (const [ox, oy] of [[8, -4], [9, 3], [-2, -6]] as const) dot(l, cx + s * ox, eyeY + oy, 4);
    stroke(l, [[cx + s * 9, eyeY + 4], [cx + s * 10, eyeY + 12], [CX + s * (head.skull - 3), eyeY + 18]], 1.4, 1);
  }
}

/** Marks on the skin that the features are drawn over. */
function drawMarks(l: Layer, look: HumanLook, head: Head, skin: Skin, dx: number, rng: HullRng): void {
  const s = look.side;
  if (look.marks.includes("freckles")) {
    for (let i = 0; i < 26; i++) {
      const x = CX + dx + rng.int(-15, 14), y = head.eyeY + rng.int(5, 10);
      if (Math.abs(x + 0.5 - CX - dx) > 4) dot(l, x, y, skin.shadow);
    }
  }
  if (look.marks.includes("cleft chin")) stroke(l, [[CX + dx, head.chin - 4], [CX + dx, head.chin - 2]], 1, skin.shadow);
  if (look.marks.includes("beauty spot")) fill(l, rect(CX - s * 9 + dx, head.mouthY - 3, CX - s * 9 + dx + 2, head.mouthY - 1), skin.line);
}

/**
 * Scars and tattoos, which lie on the skin and so go on over the brows: a scar parts one. `bare` is the skin
 * that no hair or eyewear covers.
 */
function drawInk(l: Layer, look: HumanLook, head: Head, skin: Skin, dx: number, bare: Area): void {
  const { eyeY, mouthY } = head;
  const only = (tone: number) => (x: number, y: number, under: number) => (bare(x, y) ? tone : under);
  // The side an eyepatch is on suits a scar, and the other one a tattoo: a headset and a scar are in its way.
  const scarSide = look.side;
  const inkSide = look.scar !== "none" || look.eyewear === "eyepatch" || look.marks.includes("headset") ? -look.side : look.side;
  if (look.scar !== "none") {
    // A pale ridge with its shadow beside it.
    const cut = (...points: Point[]) => {
      stroke(l, points.map(([x, y]) => [x + dx + 1, y] as Point), 1, only(Math.max(0, skin.shadow - 1)));
      stroke(l, points.map(([x, y]) => [x + dx, y] as Point), 1, only(clampTone(skin.base + 1)));
    };
    const x = CX + scarSide * look.eyeGap;
    if (look.scar === "brow scar") {
      cut([x - scarSide * 3, eyeY - 14], [x + scarSide, eyeY - 5]);
      cut([x + scarSide * 2, eyeY + 4], [x + scarSide * 4, eyeY + 12]);
    } else {
      const [from, to]: [Point, Point] = look.scar === "cheek scar"
        ? [[CX + scarSide * 7, eyeY + 13], [CX + scarSide * 18, eyeY + 4]]
        : [[CX - scarSide * 6, eyeY + 4], [CX + scarSide * 8, eyeY + 10]];
      cut(from, to);
      // Stitch marks across the longer one. The nose is busy enough without.
      if (look.scar === "cheek scar") {
        for (const t of [0.25, 0.55, 0.85]) {
          const px = from[0] + (to[0] - from[0]) * t + dx, py = from[1] + (to[1] - from[1]) * t;
          stroke(l, [[px - scarSide, py - 2], [px + scarSide, py + 2]], 1, only(Math.max(0, skin.shadow - 1)));
        }
      }
    }
  }
  if (look.tattoo === "none") return;
  const ink = only(skin.base === 2 ? 0 : 1);
  const line = (width: number, ...points: Point[]) => stroke(l, points.map(([x, y]) => [x + dx, y] as Point), width, ink);
  const x = CX + inkSide * 14;
  switch (look.tattoo) {
    case "cheek stripes":
      for (const row of [6, 10]) line(2, [CX + inkSide * 8, eyeY + row + 1], [CX + inkSide * 19, eyeY + row - 2]);
      return;
    case "eye dots":
      for (const [along, drop] of [[-5, 9], [0, 11], [5, 8]] as const) line(2.4, [x + inkSide * along, eyeY + drop], [x + inkSide * along + 0.5, eyeY + drop]);
      return;
    case "brow sigil":
      line(1, [CX, eyeY - 12], [CX - 3, eyeY - 8], [CX, eyeY - 4], [CX + 3, eyeY - 8], [CX, eyeY - 12]);
      line(1, [CX - 0.5, eyeY - 4], [CX - 0.5, eyeY + 1]);
      line(2, [CX, eyeY - 8.5], [CX, eyeY - 8]);
      return;
    case "tear lines":
      for (const side of [-1, 1] as const) line(1.6, [CX + side * look.eyeGap, eyeY + 6], [CX + side * (look.eyeGap + 1), eyeY + 14]);
      return;
    case "cheek diamond":
      line(1.6, [x, eyeY + 5], [x + 4, eyeY + 9.5], [x, mouthY - 1], [x - 4, eyeY + 9.5], [x, eyeY + 5]);
      line(2, [x, eyeY + 9.5], [x + 0.5, eyeY + 9.5]);
      return;
  }
}

function drawHeadset(l: Layer, look: HumanLook, head: Head): void {
  if (!look.marks.includes("headset")) return;
  const s = look.side;
  const x = CX + s * (head.half(head.eyeY + 3) + 3);
  // A band over the head would cut across a hat, so under one the earpiece clips on.
  if (look.headwear === "none" || look.headwear === "goggles") {
    const band = curve([[x, head.eyeY - 2], [CX + s * (head.skull + 1), head.top + 3], [CX + s * 6, head.top - 4]], 10);
    stroke(l, band, 3, 1);
    stroke(l, band, 1, 3);
  }
  fill(l, squircle(x, head.eyeY + 3, 5, 7.5, 3), 1);
  fill(l, except(squircle(x, head.eyeY + 3, 5, 7.5, 3), squircle(x + 1, head.eyeY + 4, 4.6, 7, 3)), 3);
  fill(l, ellipse(x, head.eyeY + 3, 2, 2.5), 4);
  const boom = curve([[x - s, head.eyeY + 9], [CX + s * 19, head.mouthY + 4], [CX + s * 12, head.mouthY + 3]], 10);
  stroke(l, boom, 1.6, 2);
  fill(l, ellipse(CX + s * 11.5, head.mouthY + 3, 3.2, 2.6), 1);
  dot(l, CX + s * 11.5 - 1, head.mouthY + 2, 3);
}

/** Metal or hard plastic lit from the upper left. */
function glossy(head: Head, tone: number, reach: number): (x: number, y: number) => number {
  return (x, y) => {
    const u = (x - CX) / reach, v = (y - head.top - 14) / reach;
    const light = -u * 0.8 - v * 0.6;
    return clampTone(tone + (light > 0.56 ? 1 : light > 0.49 ? 0.5 : light < -0.4 ? -1 : light < -0.33 ? -0.5 : 0));
  };
}

function drawHeadwear(l: Layer, look: HumanLook, head: Head, rng: HullRng): void {
  const { top, eyeY, chin, skull, noseY } = head;
  const s = look.side;
  /** The shadow a brim or an edge throws on the face below it. */
  const cast = (from: number, rows: number) => shade(l, both(head.area, rect(CX - skull - 4, from, CX + skull + 4, from + rows)), -1);
  switch (look.headwear) {
    case "none":
      return;
    case "peaked cap": {
      const tone = rng.pick([1, 2, 3] as const);
      cast(top + 11, 4);
      const crown = polygon([CX - skull - 1, top + 6], [CX - skull - 5, top - 3], [CX - skull + 6, top - 10], [CX + skull - 6, top - 10], [CX + skull + 5, top - 3], [CX + skull + 1, top + 6]);
      fill(l, crown, glossy(head, tone, skull + 6));
      stroke(l, [[CX - skull - 4, top - 2], [CX, top - 5], [CX + skull + 4, top - 2]], 1, clampTone(tone - 1));
      fill(l, rect(CX - skull - 1, top + 3, CX + skull + 1, top + 8), tone > 2 ? 1 : 3);
      stroke(l, [[CX - skull, top + 7], [CX + skull, top + 7]], 1, 0);
      fill(l, polygon([CX - 4, top - 6], [CX + 4, top - 6], [CX + 3, top + 1], [CX, top + 3], [CX - 3, top + 1]), 4);
      fill(l, ellipse(CX, top - 2, 1.6, 1.6), 1);
      const peak = both(ellipse(CX, top + 6, skull + 3, 7), rect(0, top + 8, SIZE, top + 14));
      fill(l, peak, 0.5);
      stroke(l, [[CX - skull - 1, top + 9], [CX - 8, top + 8], [CX + 4, top + 8]], 1, 3);
      return;
    }
    case "beanie": {
      const tone = rng.pick([1, 2, 3] as const);
      cast(top + 12, 2);
      const hat = both(dome(head, 2.2, rng.pick([5, 9] as const), top + 12, 2.1), rect(0, 0, SIZE, top + 12));
      fill(l, hat, glossy(head, tone, skull + 6));
      for (let x = CX - skull - 2; x <= CX + skull + 2; x += 3) {
        for (let y = top + 6; y < top + 12; y++) dot(l, x, y, clampTone(tone - 1));
        for (let y = top - 6; y < top + 5; y += 2) if (hat(x + 0.5, y + 0.5)) dot(l, x, y, clampTone(tone - 0.5));
      }
      stroke(l, [[CX - skull - 2, top + 5], [CX + skull + 2, top + 5]], 1, clampTone(tone + 1));
      return;
    }
    case "flight helmet": {
      const tone = rng.pick([2, 3] as const);
      const shell = squircle(CX, eyeY - 4, skull + 11, eyeY - top + 9, 2.3);
      const window = squircle(CX, eyeY + 7, skull + 0.5, chin - eyeY + 8, 2.7);
      const open = both(window, rect(0, top + 7, SIZE, SIZE));
      const body = both(except(shell, open), rect(0, 0, SIZE, chin + 6));
      shade(l, both(open, both(head.area, except(open, squircle(CX + 1.5, eyeY + 9, skull - 1.5, chin - eyeY + 7, 2.7)))), -1);
      fill(l, body, glossy(head, tone, skull + 12));
      // The lining of the opening, lit on its lower right.
      fill(l, both(except(squircle(CX, eyeY + 7, skull + 2.8, chin - eyeY + 10.3, 2.7), open), both(body, rect(0, top + 5, SIZE, SIZE))), (x) => (x < CX - 6 ? 0.5 : x < CX + 8 ? 1 : 3.5));
      // The visor, pushed up onto the brow.
      const visor = both(squircle(CX, top + 3, skull + 4, 9, 2.6), rect(0, top - 6, SIZE, top + 7));
      fill(l, visor, 0.75);
      fill(l, except(visor, squircle(CX, top + 4, skull + 2.5, 7.5, 2.6)), 3.5);
      stroke(l, [[CX - 16, top + 5], [CX - 8, top - 2]], 2, 3);
      stroke(l, [[CX - 9, top + 5], [CX - 5, top + 1]], 1, 2);
      for (const side of [-1, 1] as const) {
        const x = CX + side * (skull + 6);
        fill(l, both(ellipse(x, eyeY + 4, 6, 8), body), side < 0 ? 3.5 : 1.5);
        fill(l, both(ellipse(x, eyeY + 4, 3.5, 5), body), side < 0 ? 1.5 : 0.75);
        dot(l, x, eyeY + 4, 4);
        stroke(l, [[x, eyeY - 14], [x + side, eyeY - 6]], 1, clampTone(tone - 1));
      }
      stroke(l, [[CX, top - 11], [CX, top - 7]], 2, clampTone(tone + 1));
      fill(l, rect(CX - s * 17 - 2, top - 8, CX - s * 17 + 2, top - 5), 4);
      return;
    }
    case "hood": {
      const tone = rng.pick([1, 2] as const);
      const outer: Area = (x, y) => squircle(CX, eyeY, skull + 10, eyeY - top + 11, 2)(x, y) || polygon([CX - skull - 10, eyeY], [CX + skull + 10, eyeY], [CX + skull + 7, chin + 10], [CX - skull - 7, chin + 10])(x, y);
      const window: Area = (x, y) => (y < eyeY + 6 ? squircle(CX, eyeY + 6, skull + 2, eyeY - top + 2, 2.4)(x, y) : polygon([CX - skull - 2, eyeY + 6], [CX + skull + 2, eyeY + 6], [CX + 9, chin + 9], [CX - 9, chin + 9])(x, y));
      const shadowed: Area = (x, y) => head.area(x, y) && !squircle(CX + 2, eyeY + 10, skull - 1, eyeY - top + 2, 2.4)(x, y) && y < noseY;
      shade(l, shadowed, -1);
      const cloth = except(outer, window);
      fill(l, cloth, (x, y) => clampTone(tone + (x < CX - skull - 4 && y < eyeY ? 1 : x > CX + skull + 2 ? -0.5 : 0)));
      fill(l, both(cloth, (x, y) => window(x + (x < CX ? 2.5 : -2.5), y + 2.5)), (x) => clampTone(x < CX ? tone + 2 : tone + 1));
      for (const side of [-1, 1] as const) {
        stroke(l, curve([[CX + side * 6, top - 8], [CX + side * (skull + 5), top + 10], [CX + side * (skull + 6), eyeY + 8], [CX + side * (skull - 1), chin + 9]], 10), 1.5, clampTone(tone - 1));
      }
      return;
    }
    case "headwrap": {
      const tone = rng.pick([1, 2, 3] as const);
      const stripe = tone === 1 ? 3 : tone - 1;
      cast(top + 10, 2);
      const wrap = both(dome(head, 3, 6.5, top + 12, 2.2), (x, y) => y < top + 10 + Math.abs(x - CX) * 0.08);
      // The knot and its tails hang to one side.
      const knot = CX + s * (skull + 3);
      stroke(l, curve([[knot, top + 8], [knot + s * 8, top + 18], [knot + s * 6, top + 31]], 8), 6, clampTone(tone - 1), 2.5);
      stroke(l, curve([[knot, top + 8], [knot + s * 2, top + 23]], 8), 5, tone, 2);
      fill(l, wrap, glossy(head, tone, skull + 6));
      // A folded band round the brow, and the cloth gathering towards the knot.
      const band = both(wrap, (x, y) => y >= top + 4 + Math.abs(x - CX) * 0.08);
      fill(l, band, (x) => (x > CX + 12 ? stripe - 1 : stripe));
      const patterned = rng.chance(0.6);
      if (patterned) for (let x = CX - skull - 2; x < CX + skull + 2; x += 5) if (band(x + 0.5, top + 8)) fill(l, rect(x, top + 6, x + 2, top + 8), tone >= 2 ? 0 : 1);
      // Broad folds, light on one edge and dark on the other.
      for (const [rise, from] of [[-9, 4], [-3, 8], [3, 11]] as const) {
        const fold = curve([[knot, top + from], [CX, top + rise], [CX - s * (skull + 2), top + rise + 5]], 10).filter(([x, y]) => wrap(x, y) && wrap(x, y + 1) && !band(x, y + 2));
        if (fold.length < 2) continue;
        stroke(l, fold, 2, clampTone(tone + 1));
        stroke(l, fold.map(([x, y]) => [x, y + 2] as Point), 1, clampTone(tone - 1));
      }
      fill(l, ellipse(knot, top + 9, 4.5, 5), glossy(head, tone, skull + 6));
      dot(l, knot - 1, top + 7, clampTone(tone + 1));
      return;
    }
    case "hard hat": {
      const tone = rng.pick([3, 2] as const);
      cast(top + 11, 3);
      const shell = both(dome(head, 2.5, 6, top + 9, 2.2), rect(0, 0, SIZE, top + 9));
      fill(l, shell, glossy(head, tone, skull + 6));
      stroke(l, [[CX - 5, top + 6], [CX - 4, top - 6], [CX, top - 8]], 1.4, clampTone(tone + 1));
      stroke(l, [[CX + 5, top + 6], [CX + 4, top - 6], [CX, top - 8]], 1.4, clampTone(tone - 1));
      fill(l, squircle(CX, top + 10, skull + 7, 2.8, 4), tone);
      stroke(l, [[CX - skull - 5, top + 9], [CX + skull - 4, top + 9]], 1, 4);
      stroke(l, [[CX - skull - 4, top + 12], [CX + skull + 4, top + 12]], 1, 0.5);
      fill(l, squircle(CX, top + 3, 5, 4, 3), 1);
      fill(l, ellipse(CX, top + 3, 3, 2.6), 4);
      return;
    }
    case "brimmed hat": {
      const tone = rng.pick([1, 2, 3] as const);
      cast(top + 10, 5);
      const crown = polygon([CX - skull - 1, top + 5], [CX - skull + 4, top - 9], [CX - 5, top - 12], [CX, top - 9], [CX + 5, top - 12], [CX + skull - 4, top - 9], [CX + skull + 1, top + 5]);
      fill(l, crown, glossy(head, tone, skull + 4));
      fill(l, both(crown, rect(0, top + 1, SIZE, top + 6)), 0.75);
      const brim = ellipse(CX, top + 7, skull + 17, 4.6);
      fill(l, brim, (x, y) => clampTone(y < top + 6 ? tone + 1 : x > CX + 10 ? tone - 1 : tone));
      stroke(l, [[CX - skull - 12, top + 11], [CX, top + 12], [CX + skull + 12, top + 11]], 1, 0.5);
      return;
    }
    case "goggles": {
      stroke(l, curve([[CX - skull - 1, top + 12], [CX - 9, top + 6], [CX + 9, top + 6], [CX + skull + 1, top + 12]], 10), 3.4, 1);
      for (const side of [-1, 1] as const) {
        const x = CX + side * 8.5;
        fill(l, ellipse(x, top + 6, 7.5, 6.5), 1.5);
        fill(l, except(ellipse(x, top + 6, 7.5, 6.5), ellipse(x + 0.8, top + 6.8, 6.8, 5.8)), 3.5);
        fill(l, ellipse(x, top + 6, 4.8, 4), 0.5);
        stroke(l, [[x - 3, top + 7], [x, top + 3]], 1.6, 4);
        dot(l, x + 2, top + 8, 2);
      }
      stroke(l, [[CX - 2, top + 6], [CX + 2, top + 6]], 2, 2.5);
      return;
    }
    case "welding mask": {
      // Flipped up and resting on the head.
      stroke(l, curve([[CX - skull - 1, top + 12], [CX, top + 6], [CX + skull + 1, top + 12]], 10), 3, 1);
      const plate = polygon([CX - 15, top + 8], [CX - 18, top - 6], [CX - 12, top - 13], [CX + 12, top - 13], [CX + 18, top - 6], [CX + 15, top + 8]);
      fill(l, plate, glossy(head, 2, 24));
      fill(l, except(plate, (x, y) => plate(x + 1.4, y + 1.4) && plate(x - 1.4, y + 1.4)), 3);
      fill(l, rect(CX - 10, top - 8, CX + 10, top - 1), 0.25);
      fill(l, except(rect(CX - 11, top - 9, CX + 11, top), rect(CX - 10, top - 8, CX + 10, top - 1)), 3);
      stroke(l, [[CX - 7, top - 3], [CX - 3, top - 7]], 1, 3);
      for (const side of [-1, 1] as const) {
        fill(l, ellipse(CX + side * (skull - 1), top + 9, 3.5, 3.5), 3);
        dot(l, CX + side * (skull - 1), top + 9, 0.5);
      }
      return;
    }
  }
}

/** Neck, shoulders and clothes. They stay put while the head bobs. */
function drawBody(l: Layer, look: HumanLook, head: Head, skin: Skin, dy: number, rng: HullRng): void {
  const wide = look.shoulders;
  const neck = look.neck;
  const collar = 75 + dy;
  const neckArea = polygon([CX - neck, head.noseY + dy], [CX + neck, head.noseY + dy], [CX + neck + 1, collar + 6], [CX - neck - 1, collar + 6]);
  fill(l, neckArea, (x, y) => (y < head.chin + 4 + dy - ((x - CX) ** 2) / 28 || x > CX + neck * 0.3 + Math.max(0, y - head.chin - 4) * 0.6 ? skin.shadow : skin.base));
  if (look.age === "old") stroke(l, [[CX - 4, head.chin + 4 + dy], [CX - 3, collar + 2]], 1, skin.shadow);

  const torso = polygon(
    [CX - neck - 3, collar + 1], [CX - wide + 10, collar + 7], [CX - wide + 2, collar + 12], [CX - wide - 2, SIZE],
    [CX + wide + 2, SIZE], [CX + wide - 2, collar + 12], [CX + wide - 10, collar + 7], [CX + neck + 3, collar + 1],
  );
  const tones: Record<Clothes, number> = {
    "flight jacket": 2, "pressure suit": 3, coveralls: 2, rollneck: 1, "officer coat": 1, scarf: 2, poncho: 2, apron: 3,
  };
  const tone = look.clothes === "rollneck" ? rng.pick([1, 3] as const) : tones[look.clothes];
  const cloth = (x: number, y: number) => clampTone(tone + (x > CX + wide * 0.35 + (SIZE - y) * 0.7 ? -1 : y < collar + 7 + (CX - neck - x) * 0.45 && x < CX - neck ? 1 : 0));
  fill(l, torso, cloth);
  const seam = (points: Point[], lift = 1) => stroke(l, points.map(([x, y]) => [x, y + dy] as Point), 1, clampTone(tone + lift));
  const piece = (area: Area, value: number) => fill(l, (x, y) => area(x, y - dy), value);
  const inTorso = (area: Area, value: number) => fill(l, (x, y) => area(x, y - dy) && torso(x, y), value);
  const bolt = (x: number, y: number) => piece(ellipse(x, y, 1.6, 1.6), 4);
  // Folds under the arms.
  for (const side of [-1, 1] as const) seam([[CX + side * (wide - 11), 96], [CX + side * (wide - 9), 86]], -1);

  switch (look.clothes) {
    case "flight jacket": {
      inTorso(polygon([CX - neck - 1, 76], [CX, 90], [CX + neck + 1, 76]), 1);
      piece(polygon([CX - neck - 2, 73], [CX - neck - 12, 80], [CX - 6, 89], [CX - 2, 87], [CX - neck + 2, 78]), 3);
      piece(polygon([CX + neck + 2, 73], [CX + neck + 12, 80], [CX + 6, 89], [CX + 2, 87], [CX + neck - 2, 78]), 2);
      seam([[CX, 89], [CX, 96]], 2);
      inTorso(rect(CX + 16, 87, CX + 25, 93), 3.5);
      inTorso(rect(CX + 18, 89, CX + 23, 91), 1);
      inTorso(rect(CX - 27, 90, CX - 18, 91), 3);
      return;
    }
    case "pressure suit": {
      piece(except(ellipse(CX, 79, neck + 9, 7.5), ellipse(CX, 76, neck + 3, 5.5)), 3.5);
      piece(except(ellipse(CX, 80.5, neck + 9, 7.5), ellipse(CX, 79, neck + 9, 7.5)), 1);
      for (const side of [-1, 1] as const) {
        inTorso(ellipse(CX + side * (wide - 7), 91, 11, 7), side < 0 ? 3.5 : 2);
        seam([[CX + side * 13, 85], [CX + side * 17, 96]], -1.5);
        bolt(CX + side * (neck + 6), 80);
      }
      piece(rect(CX - 8, 89, CX + 8, 96), 1);
      for (let n = 0; n < 3; n++) piece(rect(CX - 5 + n * 4, 91, CX - 3 + n * 4, 93), n === 1 ? 4 : 2.5);
      return;
    }
    case "coveralls": {
      inTorso(polygon([CX - neck - 3, 76], [CX - 7, 90], [CX + 7, 90], [CX + neck + 3, 76]), 3);
      for (const side of [-1, 1] as const) {
        piece(polygon([CX + side * (neck + 3), 77], [CX + side * (neck + 10), 79], [CX + side * 14, 96], [CX + side * 8, 96]), 2.75);
        piece(rect(CX + side * 11 - 3, 87, CX + side * 11 + 3, 92), 4);
        piece(rect(CX + side * 11 - 1, 89, CX + side * 11 + 1, 91), 1);
      }
      seam([[CX - 7, 90], [CX + 7, 90]], 2);
      return;
    }
    case "rollneck": {
      const roll = squircle(CX, 77, neck + 3, 6, 3);
      piece(roll, tone + 1);
      for (let x = CX - neck - 2; x < CX + neck + 3; x += 3) {
        for (let y = 72; y < 83; y++) if (roll(x + 0.5, y + 0.5)) dot(l, x, y + dy, tone);
      }
      seam([[CX - 24, 96], [CX - 20, 84]], 1);
      seam([[CX + 24, 96], [CX + 20, 84]], -1);
      if (rng.chance(0.6)) bolt(CX + 14, 90);
      return;
    }
    case "officer coat": {
      piece(polygon([CX - neck - 3, 71], [CX - 2, 78], [CX - 3, 84], [CX - neck - 4, 80]), 3);
      piece(polygon([CX + neck + 3, 71], [CX + 2, 78], [CX + 3, 84], [CX + neck + 4, 80]), 2);
      seam([[CX - neck - 3, 71], [CX - 2, 78]], 3);
      seam([[CX + neck + 3, 71], [CX + 2, 78]], 2);
      seam([[CX + 3, 84], [CX + 5, 96]], 1);
      for (const y of [86, 92]) for (const side of [-1, 1] as const) bolt(CX + side * 9, y);
      for (const side of [-1, 1] as const) {
        const x = CX + side * (wide - 9);
        piece(squircle(x, 85, 9, 3.6, 3), side < 0 ? 4 : 3);
        for (let i = -7; i <= 7; i += 2) for (let y = 88; y < 92; y++) dot(l, x + i, y + dy, side < 0 ? 3 : 2);
      }
      for (let i = 0; i < 3; i++) inTorso(rect(CX - 27 + i * 5, 91, CX - 24 + i * 5, 95), 4 - i);
      return;
    }
    case "scarf": {
      const wrapTone = rng.pick([3, 4, 1] as const);
      seam([[CX - 14, 96], [CX - 12, 86]], -1);
      piece(ellipse(CX, 79, neck + 10, 7), wrapTone);
      piece(ellipse(CX - 2, 84, neck + 6, 5), clampTone(wrapTone - 1));
      piece(polygon([CX - 4, 85], [CX + 8, 84], [CX + 11, 96], [CX - 1, 96]), wrapTone);
      for (const [from, to] of [[[CX - neck - 8, 79], [CX + neck + 7, 76]], [[CX - neck - 4, 84], [CX + neck + 3, 83]], [[CX - 3, 87], [CX + 9, 87]]] as [Point, Point][]) {
        seam(curve([from, [(from[0] + to[0]) / 2, Math.max(from[1], to[1]) + 2], to], 8), wrapTone - tone - (wrapTone > 1 ? 2 : -1));
      }
      for (let x = CX - 1; x < CX + 11; x += 2) piece(rect(x, 93, x + 1, 96), 1);
      return;
    }
    case "poncho": {
      const drape = polygon([CX - neck - 3, 75], [CX - wide - 2, 92], [CX - wide, 96], [CX + wide, 96], [CX + wide + 2, 92], [CX + neck + 3, 75], [CX, 80]);
      const weave = rng.int(0, 2);
      piece(drape, weave === 2 ? 1 : tone);
      if (weave === 0) {
        for (const [drop, value] of [[9, 4], [13, 1], [17, 4]] as const) {
          stroke(l, [[CX - wide, 80 + drop + 8 + dy], [CX, 75 + drop + dy], [CX + wide, 80 + drop + 8 + dy]], 2, value);
        }
      } else if (weave === 1) {
        for (const [row, value] of [[84, 4], [87, 1], [93, 3]] as const) {
          for (let x = 0; x < SIZE; x++) for (let y = row; y < row + 2; y++) if (drape(x + 0.5, y + 0.5)) dot(l, x, y + dy, value);
        }
      } else {
        for (let x = CX - 36; x <= CX + 36; x += 9) for (let y = 82; y < SIZE; y++) if (drape(x + 0.5, y + 0.5)) dot(l, x, y + dy, 2);
      }
      piece(polygon([CX - neck - 3, 74], [CX, 83], [CX + neck + 3, 74], [CX, 79]), 1);
      return;
    }
    case "apron": {
      piece(polygon([CX - neck - 4, 75], [CX, 82], [CX + neck + 4, 75], [CX, 78]), 2);
      piece(polygon([CX - 14, 87], [CX + 14, 87], [CX + 19, 96], [CX - 19, 96]), 1);
      for (const side of [-1, 1] as const) {
        seam([[CX + side * (neck + 3), 76], [CX + side * 12, 87]], -2.25);
        seam([[CX + side * (neck + 4), 76], [CX + side * 13, 87]], -2.25);
        bolt(CX + side * 12, 88);
      }
      seam([[CX - 8, 92], [CX + 8, 92]], -0.5);
      return;
    }
  }
}

export function drawHuman(seed: number, look: HumanLook, pose: Pose): Portrait {
  const skin = skins[look.skin];
  // Only the jaw moves when talking. Hair, hats and the rest are measured on the resting head, so nothing shimmers.
  const still = headOf(look, 0);
  const head = headOf(look, pose.mouth === 2 ? 1 : 0);
  // An alarmed head draws back and up, with the shoulders; a wary one turns a little.
  const lift = pose.expression === "alarmed" ? -1 : 0;
  const dy = pose.bob + lift;
  const dx = pose.expression === "wary" ? look.side : 0;

  const behind = layer();
  drawBackHair(behind, look, still, skin, stream(seed, "back hair"));

  const body = layer();
  drawBody(body, look, still, skin, lift, stream(seed, "clothes"));
  drawPendant(body, look, lift);

  const face = layer();
  drawEars(face, still, skin);
  drawSkin(face, head, skin, still);
  drawPlanes(face, look, head, skin, dx);
  drawMarks(face, look, head, skin, dx, stream(seed, "marks"));
  drawNose(face, look, head, skin, dx);
  drawMouth(face, look, head, skin, pose, dx);
  drawFacialHair(face, look, head, skin, pose, dx, stream(seed, "beard"));
  // Nothing of a covered eye may peek out, or blink.
  const hidden = look.eyewear === "eyepatch" || look.eyewear === "implant" ? look.side : 0;
  for (const side of [-1, 1] as const) if (side !== hidden) drawEye(face, look, head, skin, pose, side, dx);

  const top = layer();
  if (look.headwear !== "hood" && look.headwear !== "flight helmet") drawFrontHair(top, look, still, skin, stream(seed, "front hair"));
  // Under a hood or a helmet only the hair inside the opening shows.
  else if (look.hair !== "bald") {
    const hair = layer();
    drawFrontHair(hair, look, still, skin, stream(seed, "front hair"));
    const window = squircle(CX, still.eyeY + 7, still.skull + 1, still.chin - still.eyeY + 9, 2.7);
    fill(top, (x, y) => window(x, y) && at(hair, Math.floor(x), Math.floor(y)) >= 0, (x, y) => at(hair, Math.floor(x), Math.floor(y)));
  }
  over(face, top, 0, 0, look.hair === "bald" ? undefined : skin.shadow - 1);
  const specs = layer();
  drawEyewear(specs, look, head, skin, dx);
  over(face, specs);
  // Brows go over the frames, so no eyewear takes an expression away.
  for (const side of [-1, 1] as const) drawBrow(face, look, head, skin, pose, side, dx);
  const open = (x: number, y: number) => at(top, Math.floor(x), Math.floor(y)) < 0 && at(specs, Math.floor(x), Math.floor(y)) < 0;
  drawInk(face, look, head, skin, dx, both(head.area, open));
  drawHeadwear(face, look, still, stream(seed, "headwear"));
  drawEarrings(face, look, still);
  drawHeadset(face, look, still);

  const out = layer();
  over(out, behind, 0, dy);
  over(out, body);
  over(out, face, 0, dy);
  return finish(out);
}
