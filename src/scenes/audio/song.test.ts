import { describe, expect, it } from "vitest";
import { loopSteps, notesAt, progression, stepsPerBar } from "./song";

const pitch = (midi: number) => ((midi % 12) + 12) % 12;
const above = (root: number, midi: number) => pitch(midi - root);

describe("the soundtrack", () => {
  it("holds sevenths, ninths and elevenths in the pad voicings", () => {
    const interval = { 7: [10, 11], 9: [2], 11: [5] };
    for (const { bass, notes, extension } of progression) {
      expect(notes.some((note) => interval[extension].includes(above(bass, note)))).toBe(true);
    }
    expect(new Set(progression.map(({ extension }) => extension))).toEqual(new Set([7, 9, 11]));
  });

  it("keeps lead and bass on notes of the chord under them", () => {
    for (let step = 0; step < loopSteps; step++) {
      const chord = progression[Math.floor(step / stepsPerBar)]!;
      const allowed = new Set(chord.notes.map(pitch));
      for (const note of notesAt(step)) {
        if (note.part === "lead") expect(allowed.has(pitch(note.midi))).toBe(true);
        if (note.part === "bass") expect(pitch(note.midi)).toBe(pitch(chord.bass));
      }
    }
  });

  it("plays all four parts and repeats", () => {
    const heard = new Set(Array.from({ length: stepsPerBar }, (_, step) => notesAt(step)).flat().map(({ part }) => part));
    expect(heard.size).toBe(4);
    expect(notesAt(loopSteps + 3)).toEqual(notesAt(3));
  });
});
