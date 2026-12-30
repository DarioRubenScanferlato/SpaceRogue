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

  it("passes from chord to chord on their sevenths and ninths, above the held voicing", () => {
    const minor = [9, 11, 0, 2, 4, 5, 7];
    let ninths = 0;
    for (let n = 0; n < 48; n++) {
      const plan = sectionPlan(n);
      section(n).forEach((notes, step) => {
        const bar = Math.floor(step / stepsPerBar);
        const chord = progressions[plan.progression]![bar]!;
        const next = progressions[plan.progression]![bar + 1] ?? progressions[sectionPlan(n + 1).progression]![0]!;
        const passing = step % stepsPerBar === 0 ? [] : notes.flatMap((note) => (note.part === "pad" ? [note] : []));
        for (const note of passing) {
          expect([8, 12]).toContain(step % stepsPerBar);
          expect(next.name).not.toBe(chord.name);
          expect(minor).toContain(pitch(note.midi));
          expect(note.midi).toBeGreaterThan(Math.max(...chord.notes));
          const interval = above(chord.bass, note.midi);
          expect([2, 10, 11]).toContain(interval);
          if (interval === 2) ninths++;
        }
        const changes = plan.parts.includes("pad") && next.name !== chord.name;
        if (step % stepsPerBar === 8) expect(passing.length).toBe(changes ? 1 : 0);
      });
    }
    expect(ninths).toBeGreaterThan(0);
  });

  it("gives the theremin one gliding line of chord notes, resting every other section", () => {
    for (let n = 0; n < 48; n++) {
      let busyUntil = 0;
      let sung = 0;
      section(n).forEach((notes, step) => {
        const chord = progressions[sectionPlan(n).progression]![Math.floor(step / stepsPerBar)]!;
        for (const note of notes) {
          if (note.part !== "theremin") continue;
          expect(chord.notes.map(pitch)).toContain(pitch(note.midi));
          // One voice: the last note is over before the next begins.
          expect(step).toBeGreaterThanOrEqual(busyUntil);
          busyUntil = step + note.steps;
          sung++;
        }
      });
      expect(sung > 0).toBe(n % 2 === 1);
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
    expect(new Set([0, 1].flatMap(n => [...heard(n)])).size).toBe(parts.length);
  });

  it("is the same every time it is played", () => {
    expect(section(7)).toEqual(section(7));
    expect(sectionPlan(48)).toEqual(sectionPlan(0));
  });
});
