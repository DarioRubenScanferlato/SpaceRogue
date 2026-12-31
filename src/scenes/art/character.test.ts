import { afterEach, describe, expect, it, vi } from "vitest";
import {
  SIZE, character, expressions, frames, mouthFor, mouthMs, mouths, poseAt, races, sampleText, shadesOf, talkingMouth, tints, toPixels, typed,
  type Expression, type Portrait, type Pose,
} from "./character";

const resting = (expression: Expression = "calm"): Pose => ({ expression, mouth: 0, lids: "open", bob: 0 });
const everyPose: Pose[] = expressions.flatMap((expression) => mouths.flatMap((mouth) =>
  (["open", "half", "shut"] as const).flatMap((lids) => ([0, 1] as const).map((bob) => ({ expression, mouth, lids, bob })))));
const seeds = (count: number) => Array.from({ length: count }, (_, i) => i + 1);
const picture = ({ levels }: Portrait) => levels.join("");
const changed = (a: Portrait, b: Portrait) => a.levels.reduce((n, level, i) => n + (level === b.levels[i] ? 0 : 1), 0);

afterEach(() => vi.restoreAllMocks());

// Each of these draws hundreds of frames.
describe.each(races)("%s characters", { timeout: 30_000 }, (race) => {
  it("draws the same frames from the same seed, in any order and with no other source of chance", () => {
    vi.spyOn(Math, "random").mockImplementation(() => { throw new Error("unseeded"); });
    vi.spyOn(Date, "now").mockImplementation(() => { throw new Error("clock"); });
    for (const seed of [1, 7, 4021]) {
      const first = character(seed, race), again = character(seed, race);
      const forwards = everyPose.map((pose) => picture(first.draw(pose)));
      const backwards = [...everyPose].reverse().map((pose) => picture(again.draw(pose))).reverse();
      expect(backwards).toEqual(forwards);
      expect([again.traits, again.timing]).toEqual([first.traits, first.timing]);
    }
  });

  it("makes clearly different characters from different seeds", () => {
    const portraits = seeds(40).map((seed) => character(seed, race).draw(resting()));
    for (const [i, one] of portraits.entries()) {
      for (const other of portraits.slice(i + 1)) expect(changed(one, other)).toBeGreaterThan(900);
    }
    // Not recolours: the outlines differ too.
    const outlines = new Set(portraits.map(({ levels }) => levels.map((level) => (level ? 1 : 0)).join("")));
    expect(outlines.size).toBeGreaterThanOrEqual(38);
  });

  it("has its own frame for every expression, mouth, blink and bob", () => {
    for (const seed of seeds(20)) {
      const who = character(seed, race);
      expect(new Set(expressions.map((expression) => picture(who.draw(resting(expression))))).size, `seed ${seed}`).toBe(expressions.length);
      for (const expression of expressions) {
        const rest = resting(expression);
        const talking = mouths.map((mouth) => picture(who.draw({ ...rest, mouth })));
        expect(new Set(talking).size, `seed ${seed} ${expression} mouths`).toBe(mouths.length);
        const blinking = (["open", "half", "shut"] as const).map((lids) => picture(who.draw({ ...rest, lids })));
        expect(new Set(blinking).size, `seed ${seed} ${expression} blink`).toBeGreaterThanOrEqual(2);
        expect(blinking[2]).not.toBe(blinking[0]);
        expect(picture(who.draw({ ...rest, bob: 1 }))).not.toBe(picture(who.draw(rest)));
      }
    }
  });

  it("stays inside the canvas, in whole brightness steps", () => {
    for (const seed of seeds(120)) {
      const who = character(seed, race);
      for (const expression of expressions) {
        const { width, height, levels } = who.draw(resting(expression));
        expect([width, height, levels.length]).toEqual([SIZE, SIZE, SIZE * SIZE]);
        expect(levels.every((level) => level <= 4)).toBe(true);
        // Nothing is cut off: the top row is clear, and so are the sides above the shoulders.
        expect(levels.subarray(0, SIZE).every((level) => !level), `seed ${seed} ${expression} top`).toBe(true);
        for (let y = 0; y < 72; y++) {
          expect(levels[y * SIZE]! + levels[y * SIZE + SIZE - 1]!, `seed ${seed} ${expression} row ${y}`).toBe(0);
        }
      }
    }
  });

  it("keeps the top of the head still while the mouth moves", () => {
    for (const seed of seeds(40)) {
      const who = character(seed, race);
      const top = (mouth: Pose["mouth"]) => who.draw({ ...resting(), mouth }).levels.subarray(0, SIZE * 30).join("");
      for (const mouth of mouths) expect(top(mouth), `seed ${seed} mouth ${mouth}`).toBe(top(0));
    }
  });

  it("idles with a bob and a blink, and talks while the text types", () => {
    for (const seed of seeds(10)) {
      const who = character(seed, race);
      const length = who.timing.blinkMs * 2;
      for (const expression of expressions) {
        const idle = frames(who, expression, length);
        expect(idle.reduce((sum, frame) => sum + frame.ms, 0)).toBe(length);
        expect(new Set(idle.map((frame) => frame.pose.bob))).toEqual(new Set([0, 1]));
        expect(new Set(idle.map((frame) => frame.pose.lids))).toEqual(new Set(["open", "half", "shut"]));
        expect(idle.every((frame) => frame.pose.mouth === 0 && frame.pose.expression === expression)).toBe(true);
        const talk = frames(who, expression, length, sampleText);
        expect(new Set(talk.map((frame) => frame.pose.mouth)).size).toBeGreaterThanOrEqual(3);
      }
    }
  });
});

describe("timing and colour", () => {
  it("opens the mouth by the letter and rests at stops and at the end", () => {
    expect([..."aombk ."].map(mouthFor)).toEqual([2, 3, 0, 0, 1, 0, 0]);
    expect(talkingMouth("aaaaaaaaaa", 0)).toBe(2);
    expect(talkingMouth("aaaaaaaaaa", 1000)).toBe(0);
    expect(talkingMouth("aaaa. aaaa", mouthMs)).toBe(0);
    expect(talkingMouth("", 0)).toBe(0);
    expect([typed("hello", 0), typed("hello", 67), typed("hello", 10_000)]).toEqual(["", "hel", "hello"]);
  });

  it("blinks briefly once in each stretch of its own length", () => {
    const who = character(3, "human");
    const shut = Array.from({ length: who.timing.blinkMs }, (_, ms) => poseAt(who, ms).lids).filter((lids) => lids === "shut");
    expect(shut).toHaveLength(110);
  });

  it("takes any colour, black first", () => {
    expect(shadesOf(tints.amber)).toEqual(["000000", "402d12", "785421", "b88133", "ffb347"]);
    const portrait = character(1, "human").draw(resting());
    const colours = new Set(toPixels(portrait, tints.green).data);
    expect([...colours].every((colour) => shadesOf(tints.green).includes(colour!))).toBe(true);
  });
});
