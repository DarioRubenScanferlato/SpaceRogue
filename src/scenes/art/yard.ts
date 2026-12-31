/**
 * What a space mart has lying about: ammunition, ship parts, drones and fuel pumps, seen as the station is
 * (T282, T286). Built on the scenery helpers. No Phaser here.
 */
import { get, set, type Pixels } from "./pixels";
import { colours, type Alloy } from "./sculpt";
import { block, stamp } from "./structures";

const rect = (c: Pixels, x: number, y: number, w: number, h: number, colour: string) => {
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(c, x + i, y + j, colour);
};

/** A squat crate of ammunition: shells showing on its lid. */
export function ammoBox(c: Pixels, x: number, base: number, alloy: Alloy): void {
  block(c, x, base, { w: 16, h: 8, d: 8, alloy, stripe: true });
  for (let i = 0; i < 4; i++) {
    rect(c, x + 2 + i * 3, base - 14, 2, 5, colours("solar").mid.slice(1));
    rect(c, x + 2 + i * 3, base - 14, 2, 1, colours("solar").light.slice(1));
  }
}

/** A low pallet with a ship part, such as one module of the game's own art, lying on it. */
export function partPallet(c: Pixels, x: number, base: number, sprite: Pixels, alloy: Alloy): void {
  block(c, x, base, { w: sprite.width + 6, h: 4, d: sprite.height + 4, alloy, bare: true });
  for (let j = 0; j < sprite.height; j++) for (let i = 0; i < sprite.width; i++) {
    const colour = get(sprite, i, j);
    if (colour) set(c, x + 3 + i, base - 6 - sprite.height + j, colour);
  }
}

/** A drone at rest: a round body, two arms and a lens. `x` and `y` are its middle. */
export function drone(c: Pixels, x: number, y: number, alloy: Alloy): void {
  const k = colours(alloy);
  stamp(c, layer => {
    rect(layer, x - 6, y - 1, 13, 2, k.metal.slice(1));
    for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) {
      if (i * i + j * j <= 11) set(layer, x + i, y + j, (j < -1 ? k.light : j > 1 ? k.shadow : k.mid).slice(1));
    }
    rect(layer, x - 1, y - 1, 2, 2, k.glass.slice(1));
    for (const tip of [-7, 6]) rect(layer, x + tip, y - 2, 2, 4, k.shadow.slice(1));
  }, 2);
}

/** A fuel pump with a lit dial, and its hose looped to a nozzle. */
export function fuelPump(c: Pixels, x: number, base: number, alloy: Alloy): void {
  const k = colours(alloy);
  block(c, x, base, { w: 11, h: 18, d: 5, alloy, stripe: true });
  rect(c, x + 2, base - 15, 7, 5, colours("solar").glow.slice(1));
  rect(c, x + 2, base - 15, 7, 1, colours("solar").glowHi.slice(1));
  stamp(c, layer => {
    for (let t = 0; t <= 24; t++) {
      // Out of the side, down to the deck and up to the nozzle.
      const a = (t / 24) * Math.PI;
      rect(layer, x + 12 + Math.round((t / 24) * 7), base - 12 + Math.round(Math.sin(a) * 11), 2, 1, k.deep.slice(1));
    }
    rect(layer, x + 18, base - 15, 3, 4, k.metal.slice(1));
    rect(layer, x + 18, base - 17, 2, 2, colours("solar").light.slice(1));
  }, 1);
}
