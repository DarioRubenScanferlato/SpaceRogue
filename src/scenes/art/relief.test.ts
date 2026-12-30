import { describe, expect, it } from "vitest";
import { box, canvas, get } from "./pixels";
import { edge, ink, raise, strut, tone } from "./relief";

const ground = "808080";

describe("raised detail", () => {
  it("outlines a piece and lights it from above", () => {
    const c = canvas(20, 20);
    raise(c, box(4, 4, 8, 8), "ferric", { height: 0 });
    expect(get(c, 3, 8)).toBe(ink("ferric", "outline"));
    expect(get(c, 8, 4)).toBe(ink("ferric", "light"));
    expect(get(c, 8, 8)).toBe(ink("ferric", "mid"));
    expect(get(c, 8, 11)).toBe(ink("ferric", "deep"));
  });

  it("edges a coloured piece in a darker shade of itself, and only grey in near-black", () => {
    const c = canvas(20, 20);
    raise(c, box(4, 4, 8, 8), "solar", { height: 0 });
    expect(get(c, 3, 8)).toBe(tone(ink("solar", "mid"), 0.55));
    expect(edge(ink("ferric", "metal"))).toBe(ink("ferric", "outline"));
    expect(edge("000000")).toBe(ink("ferric", "outline"));
  });

  it("casts a shadow on what is under it, and only there", () => {
    const c = canvas(20, 20, ground);
    raise(c, box(4, 4, 6, 6), "ferric", { height: 3 });
    expect(get(c, 6, 11)).toBe(tone(ground, 0.55));
    expect(get(c, 6, 15)).toBe(ground);
    expect(get(c, 6, 2)).toBe(ground);
    const flat = canvas(20, 20, ground);
    raise(flat, box(4, 4, 6, 6), "ferric", { height: 0 });
    expect(get(flat, 6, 11)).toBe(ground);
    // Over empty space there is nothing to darken.
    const empty = canvas(20, 20);
    raise(empty, box(4, 4, 6, 6), "ferric", { height: 3 });
    expect(get(empty, 6, 12)).toBeNull();
  });

  it("covers a strut from end to end", () => {
    const c = canvas(20, 20);
    raise(c, strut(3, 10, 16, 10, 4), "copper", { face: "metal" });
    expect(get(c, 4, 9)).not.toBeNull();
    expect(get(c, 15, 10)).not.toBeNull();
    expect(get(c, 10, 3)).toBeNull();
  });
});
