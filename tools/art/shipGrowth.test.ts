import { expect, it } from "vitest";
import { generatedSprite } from "../../src/scenes/art/generatedShip";
import { PALETTES } from "../../src/scenes/art/shipPalettes";
import { grow, routes } from "./shipGrowth";

it("keeps the stock ship at launch and replays all refits in its palette", () => {
  for (const seed of [6213, 1420, 1280, 35, 25, 38, 0, 3, 5, 6, 7, 10, 0xffffffff]) {
    const colours = new Set(Object.values(PALETTES[seed % PALETTES.length]!.c));
    const launch = grow(seed, 0, 0).pixels.filter(Boolean);
    expect(launch).toEqual(
      generatedSprite(seed)
        .data.filter(Boolean)
        .map((hex) => "#" + hex),
    );
    const finals = new Set<string>();
    for (let route = 0; route < routes.length; route++) {
      let area = launch.length;
      for (const stage of [1, 2]) {
        const { pixels, width, height } = grow(seed, stage, route);
        expect(pixels.length).toBe(width * height);
        expect(pixels.every((pixel) => pixel === null || colours.has(pixel))).toBe(true);
        const painted = pixels.filter(Boolean).length;
        expect(painted).toBeGreaterThan(area);
        area = painted;
        const key = pixels.join(",");
        expect(grow(seed, stage, route).pixels.join(",")).toBe(key);
        if (stage === 2) finals.add(key);
      }
    }
    expect(finals.size).toBe(routes.length);
  }
});
