/** The soundtrack as data: 8-bar sections in A minor on a grid of sixteenth notes (T254). */

export const parts = ["pad", "lead", "theremin", "bass", "drums"] as const;
export type Part = (typeof parts)[number];
export type Drum = "kick" | "snare" | "hat";

export interface Chord {
  name: string;
  /** The highest extension above the root that the voicing holds. */
  extension: 7 | 9 | 11;
  /** MIDI notes of the pad voicing. */
  notes: readonly number[];
  /** MIDI note the bass plays. */
  bass: number;
}

const chord = (name: string, extension: Chord["extension"], bass: number, ...notes: number[]): Chord =>
  ({ name, extension, bass, notes });

const am9 = chord("Am9", 9, 33, 57, 60, 64, 67, 71);
const bm = chord("Bm7b5", 7, 35, 57, 59, 62, 65);
const cmaj9 = chord("Cmaj9", 9, 36, 55, 59, 62, 64);
const dm9 = chord("Dm9", 9, 38, 53, 57, 60, 64);
const dm11 = chord("Dm11", 11, 38, 53, 57, 60, 64, 67);
const em7 = chord("Em7", 7, 28, 55, 59, 62, 64);
const fmaj7 = chord("Fmaj7", 7, 29, 57, 60, 64, 65);
const fmaj9 = chord("Fmaj9", 9, 29, 57, 60, 64, 67);
const g11 = chord("G11", 11, 31, 53, 57, 60, 62);

/** Eight bars each, all in A minor and ending on a chord that leads back into any of the others. */
export const progressions: readonly (readonly Chord[])[] = [
  [am9, fmaj7, cmaj9, g11, am9, dm11, fmaj9, em7],
  [dm9, g11, cmaj9, fmaj9, bm, em7, am9, g11],
  [fmaj9, g11, am9, am9, dm11, fmaj7, g11, em7],
  [am9, cmaj9, dm11, fmaj7, am9, cmaj9, bm, em7],
];

export const stepsPerBar = 16;
export const barsPerSection = 8;
export const sectionSteps = barsPerSection * stepsPerBar;

export type Note =
  | { part: "pad" | "lead" | "theremin" | "bass"; midi: number; steps: number }
  | { part: "drums"; drum: Drum };

// Which pad note the lead takes, by step, for two alternating bars. Null rests.
type Phrase = readonly (readonly (number | null)[])[];
const _ = null;
const phrases: readonly Phrase[] = [
  [[0, _, _, 2, _, _, 1, _, 3, _, _, _, 2, _, 1, _], [3, _, 2, _, _, _, 1, _, 0, _, _, 2, _, _, _, _]],
  [[_, _, 3, _, 2, _, _, _, _, _, 1, _, 2, _, 3, _], [_, _, 2, _, 1, _, _, _, 0, _, _, _, _, _, _, _]],
  [[0, _, 1, _, 2, _, 3, _, 2, _, 1, _, 0, _, _, _], [3, _, _, _, _, _, _, _, 2, _, _, _, _, _, _, _]],
];

// The theremin's long notes, over two alternating bars: the step, how long, and which pad note it sings.
const songs: readonly (readonly (readonly (readonly [at: number, steps: number, tone: number])[])[])[] = [
  [[[0, 10, 3], [10, 6, 2]], [[0, 12, 1]]],
  [[[4, 12, 0]], [[0, 8, 2], [8, 8, 3]]],
  [[[0, 16, 2]], [[0, 6, 3], [6, 8, 1]]],
];

// A natural minor, so that a chord's seventh and ninth stay in the key.
const scale = [9, 11, 0, 2, 4, 5, 7];

/**
 * The pad's notes on the way out of a chord (T281): its seventh, then its ninth, above the held
 * voicing, falling instead when the next chord sits lower. A ninth only a half step over the root
 * clashes, so those chords pass on the seventh alone.
 */
function passing({ bass, notes }: Chord, next: Chord): { at: number; steps: number; midi: number }[] {
  const degree = scale.indexOf(bass % 12);
  const above = (floor: number, steps: number) => {
    const pitch = scale[(degree + steps) % scale.length]!;
    return floor + 1 + ((pitch - floor - 1) % 12 + 12) % 12;
  };
  const top = Math.max(...notes);
  const seventh = above(top, 6);
  const ninth = above(seventh, 1);
  if ((ninth - bass) % 12 !== 2) return [{ at: 8, steps: 8, midi: seventh }];
  const line = Math.max(...next.notes) > top ? [seventh, ninth] : [ninth, seventh];
  return line.map((midi, i) => ({ at: 8 + i * 4, steps: 4, midi }));
}

interface Groove { name: string; kick: readonly number[]; snare: readonly number[]; hat: readonly number[] }
export const grooves: readonly Groove[] = [
  { name: "four on the floor", kick: [0, 4, 8, 12], snare: [4, 12], hat: [2, 6, 10, 14] },
  { name: "half time", kick: [0, 10], snare: [8], hat: [0, 4, 8, 12] },
  { name: "broken beat", kick: [0, 6, 10], snare: [4, 12], hat: [2, 7, 9, 14] },
  { name: "driving hats", kick: [0, 8, 11], snare: [4, 12], hat: [0, 2, 4, 6, 8, 10, 12, 14] },
];

/** Where the bass plays in a bar, and which of those jump an octave. Always the chord's root. */
const basslines: readonly { name: string; steps: readonly number[]; high: readonly number[]; length: number }[] = [
  { name: "eighths", steps: [0, 2, 4, 6, 8, 10, 12, 14], high: [6, 14], length: 2 },
  { name: "long roots", steps: [0, 8], high: [], length: 7 },
  { name: "gallop", steps: [0, 3, 4, 8, 11, 12], high: [3, 11], length: 2 },
  { name: "offbeats", steps: [2, 6, 10, 14], high: [10], length: 2 },
];

/** Which parts play, the theremin in every other section. The player's own switches and levels apply on top. */
export const arrangements: readonly (readonly Part[])[] = [
  ["pad", "lead", "bass", "drums"], ["pad", "theremin", "bass", "drums"], ["pad", "lead", "bass", "drums"],
  ["pad", "lead", "theremin", "bass"], ["lead", "bass", "drums"], ["pad", "lead", "theremin", "drums"],
];

/**
 * What the nth eight bars are made of. The first is the original loop. Neighbours always differ in
 * chords and drums, and the whole set of choices only comes round after 48 sections.
 */
export function sectionPlan(section: number) {
  const turn = Math.floor(section / 4);
  return {
    progression: section % progressions.length,
    groove: (section + turn) % grooves.length,
    bass: (section * 3 + turn) % basslines.length,
    phrase: Math.floor(section / 2) % phrases.length,
    song: Math.floor(section / 2) % songs.length,
    parts: arrangements[section % arrangements.length]!,
  };
}

/** Everything that starts on a step. */
export function notesAt(step: number): Note[] {
  const at = step % stepsPerBar;
  const bar = Math.floor((step % sectionSteps) / stepsPerBar);
  const section = Math.floor(step / sectionSteps);
  const plan = sectionPlan(section);
  const chord = progressions[plan.progression]![bar]!;
  const { notes, bass } = chord;
  const plays = (part: Part) => plan.parts.includes(part);
  const out: Note[] = [];
  if (at === 0 && plays("pad")) for (const midi of notes) out.push({ part: "pad", midi, steps: stepsPerBar });
  if (plays("pad")) {
    const next = bar < barsPerSection - 1
      ? progressions[plan.progression]![bar + 1]!
      : progressions[sectionPlan(section + 1).progression]![0]!;
    if (next !== chord) {
      for (const note of passing(chord, next)) if (note.at === at) out.push({ part: "pad", midi: note.midi, steps: note.steps });
    }
  }
  for (const [start, steps, sung] of songs[plan.song]![bar % 2]!) {
    if (plays("theremin") && start === at) out.push({ part: "theremin", midi: notes[sung % notes.length]! + 12, steps });
  }
  const tone = phrases[plan.phrase]![bar % 2]![at];
  if (plays("lead") && tone !== null && tone !== undefined) {
    out.push({ part: "lead", midi: notes[tone % notes.length]! + 12, steps: 2 });
  }
  const line = basslines[plan.bass]!;
  if (plays("bass") && line.steps.includes(at)) {
    out.push({ part: "bass", midi: bass + (line.high.includes(at) ? 12 : 0), steps: line.length });
  }
  // The last half beat of a section is a snare run into the next, even out of a drumless one.
  const fill = bar === barsPerSection - 1 && at >= 12;
  const groove = grooves[plan.groove]!;
  if (plays("drums") || fill) {
    for (const drum of ["kick", "snare", "hat"] as const) {
      if (groove[drum].includes(at) || (fill && drum === "snare")) out.push({ part: "drums", drum });
    }
  }
  return out;
}

export const tempo = { min: 70, max: 130, initial: 96 };
export const stepSeconds = (beatsPerMinute: number) => 60 / beatsPerMinute / 4;
