import { describe, expect, it } from "vitest";
import { arrangements, barsPerSection, notesAt, parts, progressions, sectionPlan, sectionSteps, stepsPerBar } from "./song";

const pitch = (midi: number) => ((midi % 12) + 12) % 12;
const above = (root: number, midi: number) => pitch(midi - root);
const section = (n: number) => Array.from({ length: sectionSteps }, (_, step) => notesAt(n * sectionSteps + step));

describe("the soundtrack", () => {
  it("holds sevenths, ninths and elevenths in the pad voicings", () => {
    const interval = { 7: [10, 11], 9: [2], 11: [5] };
    for (const { bass, notes, extension } of progressions.flat()) {
      expect(notes.some((note) => interval[extension].includes(above(bass, note)))).toBe(true);
    }
  });

  it("has several different progressions of the same length", () => {
    expect(new Set(progressions.map(p => p.map(c => c.name).join())).size).toBe(progressions.length);
    expect(progressions.every(p => p.length === barsPerSection)).toBe(true);
  });

  it("keeps lead and bass on notes of the chord under them, in every section", () => {
    for (let n = 0; n < 48; n++) {
      section(n).forEach((notes, step) => {
        const chord = progressions[sectionPlan(n).progression]![Math.floor(step / stepsPerBar)]!;
        for (const note of notes) {
          if (note.part === "lead") expect(chord.notes.map(pitch)).toContain(pitch(note.midi));
          if (note.part === "bass") expect(pitch(note.midi)).toBe(pitch(chord.bass));
        }
      });
    }
  });

  it("changes chords, drums and instruments between neighbours", () => {
    for (let n = 0; n < 48; n++) {
      const [a, b] = [sectionPlan(n), sectionPlan(n + 1)];
      expect(b.progression).not.toBe(a.progression);
      expect(b.groove).not.toBe(a.groove);
      expect(a.parts.length).toBeGreaterThanOrEqual(3);
    }
    expect(new Set(Array.from({ length: arrangements.length }, (_, n) => sectionPlan(n).parts.join())).size).toBeGreaterThan(3);
  });

  it("rests the parts a section leaves out, apart from the fill into the next", () => {
    const heard = (n: number) => new Set(section(n).slice(0, -4).flat().map(note => note.part));
    for (let n = 0; n < arrangements.length; n++) expect(heard(n)).toEqual(new Set(sectionPlan(n).parts));
    const quiet = [...Array(6).keys()].find(n => !sectionPlan(n).parts.includes("drums"))!;
    expect(section(quiet).slice(-4).flat().some(note => note.part === "drums")).toBe(true);
    expect(heard(0).size).toBe(parts.length);
  });

  it("is the same every time it is played", () => {
    expect(section(7)).toEqual(section(7));
    expect(sectionPlan(48)).toEqual(sectionPlan(0));
  });
});
