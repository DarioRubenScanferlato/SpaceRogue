import { expect, it } from "vitest";
import { keywords } from "./keywords";

it("distinguishes Screen from Shield in descriptions regardless of case", () => {
  expect(keywords("Spend a screen • SHIELDS • Overheat")).toEqual([
    { term: "Screen", start: 8, word: "screen" },
    { term: "Shield", start: 17, word: "SHIELDS" },
    { term: "Overheat", start: 27, word: "Overheat" },
  ]);
});

it("matches whole terms with punctuation and repeated hits", () => {
  expect(keywords("shielded, overheating, weakness, slows, screenshot")).toEqual([]);
  expect(keywords("Weak + Vulnerable. Weak!").map(k => k.term)).toEqual(["Weak", "Vulnerable", "Weak"]);
});

it("does not give item or module names keyword hit areas", async () => {
  const { addText } = await import("./ui");
  const scene = { add: { text: (_x: number, _y: number, text: string) => ({ text }) } };
  for (const name of ["Flicker screen", "Shield primer", "Plating weave"]) {
    const title = addText(scene as unknown as import("phaser").Scene, 0, 0, name, 14);
    expect(title).not.toHaveProperty("updateText");
  }
});
