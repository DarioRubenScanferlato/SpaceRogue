// node tools/art/render.mjs tools/characters/sheets.ts draws the review pictures of talking characters (T298)
// from the game's own generator, in docs/design/pictures/.
import { writeFileSync } from "node:fs";
import {
  SIZE, character, expressions, poseAt, sampleText, shadesOf, talkingMouth, tints,
  type Character, type Portrait, type Pose, type Race,
} from "../../src/scenes/art/character";
import { textWidth, write } from "../../src/scenes/art/lettering";
import { canvas } from "../../src/scenes/art/pixels";
import { png, type Indexed } from "./apng";

/** The five shades of the tint, then the line between cells. */
const palette = [...shadesOf(tints.amber), "2a2a2a"];
const LINE = 5;
const CELL = SIZE + 2;

const sheet = (width: number, height: number): Indexed => ({ width, height, data: new Uint8Array(width * height) });

function place(to: Indexed, portrait: Portrait, left: number, top: number): void {
  for (let y = -1; y <= SIZE; y++) {
    for (let x = -1; x <= SIZE; x++) {
      const inside = x >= 0 && y >= 0 && x < SIZE && y < SIZE;
      to.data[(top + y) * to.width + left + x] = inside ? portrait.levels[y * SIZE + x]! : LINE;
    }
  }
}

function label(to: Indexed, text: string, centre: number, top: number): void {
  const ink = canvas(textWidth(text), 7);
  write(ink, text, 0, 0, "on");
  ink.data.forEach((dot, at) => {
    if (dot) to.data[(top + Math.floor(at / ink.width)) * to.width + Math.round(centre - ink.width / 2) + (at % ink.width)] = 3;
  });
}

const resting: Pose = { expression: "calm", mouth: 0, lids: "open", bob: 0 };
const save = (name: string, pictures: { image: Indexed; ms: number }[], scale: number) =>
  writeFileSync(`docs/design/pictures/${name}.png`, png(pictures, palette, scale));

/** Seeds 1 to 16 as they come, none picked out. */
function range(race: Race): Indexed {
  const columns = 4, tall = CELL + 11;
  const out = sheet(columns * CELL, 4 * tall);
  for (let i = 0; i < 16; i++) {
    const left = (i % columns) * CELL + 1, top = Math.floor(i / columns) * tall + 1;
    place(out, character(i + 1, race).draw(resting), left, top);
    label(out, `SEED ${i + 1}`, left + SIZE / 2, top + SIZE + 2);
  }
  return out;
}

const cast: [Race, number][] = [["human", 7], ["human", 32], ["human", 23], ["long table", 2], ["long table", 10], ["long table", 15]];

/** Each row one character: the four expressions at rest, then the same four with the mouth open. */
function moods(): Indexed {
  const head = 20, gap = 4;
  const out = sheet(8 * CELL + gap, head + cast.length * CELL);
  expressions.forEach((expression, i) => {
    for (const [from, state] of [[0, "IDLE"], [4 * CELL + gap, "TALKING"]] as const) {
      const centre = from + i * CELL + CELL / 2;
      label(out, expression.toUpperCase(), centre, 2);
      label(out, state, centre, 11);
    }
  });
  cast.forEach(([race, seed], row) => {
    const who = character(seed, race);
    expressions.forEach((expression, i) => {
      place(out, who.draw({ ...resting, expression }), i * CELL + 1, head + row * CELL + 1);
      place(out, who.draw({ ...resting, expression, mouth: 2 }), 4 * CELL + gap + i * CELL + 1, head + row * CELL + 1);
    });
  });
  return out;
}

/** Four characters together: each expression idles for a moment and then talks. */
function talking(): { image: Indexed; ms: number }[] {
  const people = ([["human", 7], ["long table", 10], ["human", 32], ["long table", 15]] as const)
    .map(([race, seed]) => character(seed, race));
  // Their own lines, so their mouths don't move as one.
  const lines = [sampleText, "Sit, sit. Nobody is served before the second course.", "Twelve crates, you said. I count nine.", "A most refined ship. Does it come with seasoning?"];
  const idle = 1600, speak = 2400, part = idle + speak, step = 30;
  const out: { image: Indexed; ms: number }[] = [];
  let before = "";
  for (let ms = 0; ms < part * expressions.length; ms += step) {
    const expression = expressions[Math.floor(ms / part)]!;
    const said = (ms % part) - idle;
    const poses = people.map((who: Character, i) => poseAt(who, ms, expression, said < 0 ? 0 : talkingMouth(lines[i]!, said)));
    const key = `${JSON.stringify(poses)} ${said < 0}`;
    if (key === before) { out[out.length - 1]!.ms += step; continue; }
    before = key;
    const image = sheet(people.length * CELL, CELL + 11);
    people.forEach((who, i) => place(image, who.draw(poses[i]!), i * CELL + 1, 1));
    label(image, `${expression.toUpperCase()} / ${said < 0 ? "IDLE" : "TALKING"}`, image.width / 2, CELL + 2);
    out.push({ image, ms: step });
  }
  return out;
}

/** One chosen seed for each accessory and mark: the trait it must list, and a shorter label where that is too long. */
const worn: [Race, number, string, string?][] = [
  ["human", 354, "round glasses"], ["human", 464, "square glasses"], ["human", 419, "goggles"], ["human", 158, "goggles", "goggles up"],
  ["human", 1002, "monocle"], ["human", 745, "implant"],
  ["human", 72, "eyepatch"], ["human", 286, "ear studs"], ["human", 280, "hoop earrings"], ["human", 54, "drop earrings"],
  ["human", 81, "pendant"], ["human", 215, "nose stud"],
  ["human", 425, "septum ring"], ["human", 155, "brow ring"], ["human", 389, "lip ring"], ["human", 1456, "brow scar"],
  ["human", 2350, "cheek scar"], ["human", 1725, "nose scar"],
  ["human", 1259, "cheek stripes tattoo", "stripes tattoo"], ["human", 2807, "eye dots tattoo"], ["human", 4431, "brow sigil tattoo", "sigil tattoo"],
  ["human", 991, "tear lines tattoo", "tears tattoo"], ["human", 5726, "cheek diamond tattoo", "diamond tattoo"],
  ["long table", 21, "spectacles"],
  ["long table", 99, "goggles"], ["long table", 112, "eyepatch"], ["long table", 56, "monocle"], ["long table", 2, "pendant"],
  ["long table", 10, "lip ring"], ["long table", 274, "nose ring"],
  ["long table", 54, "brow studs"], ["long table", 4, "feeler rings"], ["long table", 232, "brow scar"], ["long table", 1032, "jowl scar"],
  ["long table", 124, "cheek dots tattoo", "dots tattoo"], ["long table", 156, "brow glyph tattoo", "glyph tattoo"],
];

function accessories(): Indexed {
  const columns = 6, tall = CELL + 11;
  const out = sheet(columns * CELL, Math.ceil(worn.length / columns) * tall);
  worn.forEach(([race, seed, trait, short], i) => {
    const who = character(seed, race);
    if (!who.traits.includes(trait)) throw new Error(`${race} seed ${seed} no longer has ${trait}`);
    const left = (i % columns) * CELL + 1, top = Math.floor(i / columns) * tall + 1;
    place(out, who.draw(resting), left, top);
    label(out, (short ?? trait).toUpperCase(), left + SIZE / 2, top + SIZE + 2);
  });
  return out;
}

export function render(): void {
  save("t298-humans", [{ image: range("human"), ms: 0 }], 4);
  save("t298-aliens", [{ image: range("long table"), ms: 0 }], 4);
  save("t298-expressions", [{ image: moods(), ms: 0 }], 3);
  save("t298-talking", talking(), 3);
  save("t298-accessories", [{ image: accessories(), ms: 0 }], 3);
}
