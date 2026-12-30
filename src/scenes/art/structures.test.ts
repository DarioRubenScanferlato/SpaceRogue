import { describe, expect, it } from "vitest";
import { textWidth, write } from "./lettering";
import { canvas, get, type Pixels } from "./pixels";
import { ink, tone } from "./relief";
import { block, containers, cylinder, dish, dome, figure, mast, platform, pylon, sign, stamp } from "./structures";

const ground = "808080";
/** The rows that hold anything. */
const rows = (c: Pixels) => Array.from({ length: c.height }, (_, y) => y).filter(y => Array.from({ length: c.width }, (_, x) => get(c, x, y)).some(Boolean));

describe("scenery pieces", () => {
  it("outlines a piece and shadows only what is behind it", () => {
    const c = canvas(40, 40, ground);
    stamp(c, layer => {
      for (let y = 10; y < 20; y++) for (let x = 10; x < 20; x++) layer.data[y * layer.width + x] = "ff0000";
    });
    expect(get(c, 9, 15)).toBe(tone("ff0000", 0.55));
    expect(get(c, 22, 18)).toBe(tone(ground, 0.6));
    expect(get(c, 5, 15)).toBe(ground);
    const empty = canvas(40, 40);
    stamp(empty, layer => { layer.data[15 * layer.width + 15] = "ff0000"; });
    expect(get(empty, 18, 17)).toBeNull();
  });

  it("shows a block's roof above its front wall", () => {
    const c = canvas(60, 60);
    block(c, 10, 50, { w: 30, h: 20, d: 8, alloy: "ferric" });
    // The front row and the roof's back edge, each with one row of outline.
    expect([rows(c)[0], rows(c).at(-1)]).toEqual([21, 50]);
    expect(get(c, 20, 22)).toBe(ink("ferric", "light"));
    expect(get(c, 20, 30)).toBe(ink("ferric", "light"));
    expect(get(c, 20, 31)).toBe(ink("ferric", "deep"));
  });

  it("draws every piece the same way each time, inside the picture or cut off at its edge", () => {
    const all = () => {
      const c = canvas(120, 90);
      platform(c, 4, 60, { w: 110, d: 16, alloy: "ferric" });
      block(c, 8, 70, { w: 24, h: 20, alloy: "harbor", windows: true, door: true });
      cylinder(c, 46, 70, { r: 8, h: 30, alloy: "copper", ladder: true, stripe: true });
      dome(c, 72, 70, { r: 16, alloy: "verdant", glazed: true });
      mast(c, 90, 70, { h: 40, alloy: "polar" });
      dish(c, 104, 70, { r: 10, alloy: "polar" });
      pylon(c, 116, 70, { h: 20, alloy: "molten" });
      containers(c, 30, 76, ["solar", "glacial"]);
      sign(c, 60, 40, { text: "TOLL", alloy: "solar" });
      figure(c, -1, 76, "candy");
      return c;
    };
    expect(all().data).toEqual(all().data);
  });

  it("letters a sign and refuses a letter it has no shape for", () => {
    expect(textWidth("AB")).toBe(11);
    expect(textWidth("AB", 2)).toBe(22);
    const c = canvas(12, 8);
    write(c, "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/ ", 0, 0, "ffffff");
    expect(get(c, 1, 0)).toBe("ffffff");
    expect(() => write(c, "?", 0, 0, "ffffff")).toThrow("No letter ?");
  });
});
