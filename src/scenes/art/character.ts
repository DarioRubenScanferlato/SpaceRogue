/**
 * Talking characters for dialogs (T298). A seed and a race give one character, which draws a portrait for any
 * pose. The timing here turns a clock, and the text being typed, into poses. Nothing keeps time itself.
 */
import { alienLook, alienTraits, drawAlien } from "./alienPortrait";
import { drawHuman, humanLook, humanTraits } from "./humanPortrait";
import { stream, type Expression, type Lids, type Mouth, type Portrait, type Pose } from "./portrait";

export { SIZE, expressions, mouths, shadesOf, tints, toPixels } from "./portrait";
export type { Expression, Lids, Mouth, Portrait, Pose } from "./portrait";

export const races = ["human", "long table"] as const;
export type Race = (typeof races)[number];

export interface Character {
  seed: number;
  race: Race;
  /** A few words on who this is, for browsing. */
  traits: string[];
  /** Drawn once for each pose, then kept. Don't write to what it returns. */
  draw: (pose: Pose) => Portrait;
  /** Its own pace, so that two characters don't bob and blink in step. */
  timing: { breathMs: number; blinkMs: number; blinkAt: number };
}

export function character(seed: number, race: Race): Character {
  const made = race === "human"
    ? (() => { const look = humanLook(seed); return { traits: humanTraits(look), draw: (pose: Pose) => drawHuman(seed, look, pose) }; })()
    : (() => { const look = alienLook(seed); return { traits: alienTraits(look), draw: (pose: Pose) => drawAlien(seed, look, pose) }; })();
  const kept = new Map<string, Portrait>();
  const pace = stream(seed, `${race} pace`);
  return {
    seed,
    race,
    traits: made.traits,
    draw: (pose) => {
      const key = `${pose.expression}/${pose.mouth}/${pose.lids}/${pose.bob}`;
      let portrait = kept.get(key);
      if (!portrait) kept.set(key, (portrait = made.draw(pose)));
      return portrait;
    },
    timing: { breathMs: pace.int(26, 36) * 100, blinkMs: pace.int(28, 48) * 100, blinkAt: pace.int(5, 20) * 100 },
  };
}

/** How long each part of a blink lasts: lids halfway, shut, halfway. */
const blink: [Lids, number][] = [["half", 60], ["shut", 110], ["half", 60]];

/** The pose at a moment: the bob and the blink come from the character's pace. */
export function poseAt({ timing }: Character, ms: number, expression: Expression = "calm", mouth: Mouth = 0): Pose {
  let since = ((ms - timing.blinkAt) % timing.blinkMs + timing.blinkMs) % timing.blinkMs;
  let lids: Lids = "open";
  for (const [state, lasts] of blink) {
    if (since < lasts) { lids = state; break; }
    since -= lasts;
  }
  return { expression, mouth, lids, bob: ms % timing.breathMs < timing.breathMs * 0.55 ? 0 : 1 };
}

/** The T224 study's typing speed, and how long a mouth shape is held. */
export const typingSpeed = 45;
export const mouthMs = 90;

/** The mouth shape a letter is said with. */
export function mouthFor(letter: string): Mouth {
  const said = letter.toLowerCase();
  if (said === "a") return 2;
  if (said && "ouw".includes(said)) return 3;
  if (!/[a-z0-9]/.test(said) || "mbp".includes(said)) return 0;
  return 1;
}

/** As much of `text` as has been typed by a moment. */
export const typed = (text: string, ms: number, speed = typingSpeed): string => text.slice(0, Math.max(0, Math.floor((ms * speed) / 1000)));

/** The mouth while `text` types out from time 0. It rests at a stop and once the text is all there. */
export function talkingMouth(text: string, ms: number, speed = typingSpeed): Mouth {
  const held = Math.floor(ms / mouthMs) * mouthMs;
  const from = Math.floor((held * speed) / 1000);
  const said = text.slice(from, Math.max(from + 1, Math.floor(((held + mouthMs) * speed) / 1000)));
  if (ms < 0 || from >= text.length || /[.,;:!?]/.test(said)) return 0;
  return mouthFor(said[Math.floor(said.length / 2)]!);
}

export interface Frame {
  pose: Pose;
  ms: number;
}

/** A line to talk with where there is no dialog yet. */
export const sampleText = "Dock three is open. Bring your own fuel, and mind the loose panel on the way in.";

/**
 * A stretch of one character's animation as poses with their durations, for a loop: idling, or talking
 * through `text` when there is some.
 */
export function frames(who: Character, expression: Expression, length: number, text = ""): Frame[] {
  const out: Frame[] = [];
  const step = 10;
  for (let ms = 0; ms < length; ms += step) {
    const pose = poseAt(who, ms, expression, talkingMouth(text, ms));
    const last = out[out.length - 1];
    if (last && last.pose.mouth === pose.mouth && last.pose.lids === pose.lids && last.pose.bob === pose.bob) last.ms += step;
    else out.push({ pose, ms: step });
  }
  return out;
}
