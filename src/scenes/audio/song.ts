/** The soundtrack as data: an 8-bar loop in A minor on a grid of sixteenth notes. */

export const parts = ["pad", "lead", "bass", "drums"] as const;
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

export const progression: readonly Chord[] = [
  chord("Am9", 9, 33, 57, 60, 64, 67, 71),
  chord("Fmaj7", 7, 29, 57, 60, 64, 65),
  chord("Cmaj9", 9, 36, 55, 59, 62, 64),
  chord("G11", 11, 31, 53, 57, 60, 62),
  chord("Am9", 9, 33, 57, 60, 64, 67, 71),
  chord("Dm11", 11, 38, 53, 57, 60, 64, 67),
  chord("Fmaj9", 9, 29, 57, 60, 64, 67),
  chord("Em7", 7, 28, 55, 59, 62, 64),
];

export const stepsPerBar = 16;
export const loopSteps = progression.length * stepsPerBar;

export type Note =
  | { part: "pad" | "lead" | "bass"; midi: number; steps: number }
  | { part: "drums"; drum: Drum };

// Which pad note the lead takes, by step, for two alternating bars. Null rests.
const phrases: readonly (readonly (number | null)[])[] = [
  [0, null, null, 2, null, null, 1, null, 3, null, null, null, 2, null, 1, null],
  [3, null, 2, null, null, null, 1, null, 0, null, null, 2, null, null, null, null],
];

/** Everything that starts on a step. */
export function notesAt(step: number): Note[] {
  const at = step % stepsPerBar;
  const bar = Math.floor((step % loopSteps) / stepsPerBar);
  const { notes, bass } = progression[bar]!;
  const out: Note[] = [];
  if (at === 0) for (const midi of notes) out.push({ part: "pad", midi, steps: stepsPerBar });
  const tone = phrases[bar % 2]![at];
  if (tone !== null && tone !== undefined) out.push({ part: "lead", midi: notes[tone % notes.length]! + 12, steps: 2 });
  // Eighth notes on the root, jumping an octave before each new beat pair.
  if (at % 2 === 0) out.push({ part: "bass", midi: bass + (at % 8 === 6 ? 12 : 0), steps: 2 });
  if (at % 4 === 0) out.push({ part: "drums", drum: "kick" });
  if (at % 8 === 4) out.push({ part: "drums", drum: "snare" });
  if (at % 4 === 2) out.push({ part: "drums", drum: "hat" });
  return out;
}

export const tempo = { min: 70, max: 130, initial: 96 };
export const stepSeconds = (beatsPerMinute: number) => 60 / beatsPerMinute / 4;
