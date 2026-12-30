import { describe, expect, it } from "vitest";
import { shopBerth, shopfront, shopLayout, shopSize } from "./shopfront";
import { get } from "./pixels";

const seeds = [58, 1629, 7, 4321];

describe("the shop's backdrop", () => {
  it("is the same for a seed every time", () => {
    for (const seed of seeds) expect(shopfront(seed)).toEqual(shopfront(seed));
  });

  it("differs between seeds, in who is parked as well as in the paint", () => {
    expect(new Set(seeds.map(seed => shopfront(seed).data.join())).size).toBe(seeds.length);
    expect(new Set(seeds.map(seed => JSON.stringify(shopLayout(seed).ships))).size).toBe(seeds.length);
  });

  it("keeps the store and a parked ship inside the window the open shop leaves clear", () => {
    // Screen 16..434 by 354..650, at half size (T282).
    for (let seed = 1; seed < 40; seed++) {
      const { x, width, ships } = shopLayout(seed);
      expect(x).toBeGreaterThanOrEqual(8);
      expect(x + width).toBeLessThanOrEqual(217);
      expect(ships[0]!.x).toBeGreaterThanOrEqual(8);
      expect(ships[0]!.x + 76).toBeLessThanOrEqual(217);
      expect(ships[0]!.y + 48).toBeLessThanOrEqual(325);
    }
  });

  it("leaves the player's berth free and the sky clear above", () => {
    for (const seed of seeds) {
      for (const parked of shopLayout(seed).ships) {
        const apart = Math.abs(parked.x + 38 - shopBerth.x) >= 70 || Math.abs(parked.y + 24 - shopBerth.y) >= 48;
        expect(apart).toBe(true);
      }
      const art = shopfront(seed);
      for (let x = 0; x < shopSize.width; x++) expect(get(art, x, 60)).toBeNull();
    }
  });
});
