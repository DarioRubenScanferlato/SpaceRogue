import { type Genes, pressureHull, MID } from "../../../src/game/hull";
import { opponentSprite } from "../../../src/scenes/art/generatedShip";
import type { Palette } from "../../../src/scenes/art/shipPalettes";

// T249. Render fixed equipment milestones without rolling a different hull.
export function shipGrowth(seed: number, genes: Genes, palette: Palette) {
  const { tailX, bodyLen } = pressureHull(seed, genes);
  const c = palette.c;
  const primer = { ...palette, c: {
    ...c, mid: "#77838b", trim: "#8b9598", accent: "#586570", metal: "#9da8ad", light: "#bac5c7",
    shadow: "#485660", deep: "#303e47", mech: "#27353f", sig: "#65747b", glow: "#a9c5cd",
  } };
  const frame = { ...genes, drive: 0, livery: 0, wing: 9 };
  return [
    { title: "01   ·   Launch", detail: "Single bell, exposed keel and primer. A basic gun and reactor get you out of port.",
      sprite: opponentSprite(seed, { genes: frame, palette: primer, barrels: 1 }) },
    { title: "02   ·   First refit", detail: "Vector jets add twin nacelles. A fresh stripe picks out the new thrust housings.",
      sprite: opponentSprite(seed, { genes: { ...frame, drive: 1, livery: 1 }, palette, barrels: 1 }) },
    ...[true, false].map(attack => {
      const sprite = opponentSprite(seed, {
        genes: { ...genes, wing: attack ? 5 : 0, drive: attack ? 3 : 4, livery: attack ? 7 : 3 },
        palette, barrels: attack ? 2 : 1,
      });
      // Anchor mirrored hardware to the pressure hull rather than a fixed canvas point.
      const centre = tailX + Math.round(bodyLen * 0.53);
      for (const sign of [-1, 1]) {
        const plate = (x: number, d: number, w: number, h: number, colour: string) => {
          for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) {
            const u = sprite.width - 1 - (centre + x + i);
            const v = sign < 0 ? MID - 1 - d - j : MID + d + j;
            if (u >= 0 && u < sprite.width && v >= 0 && v < sprite.height) sprite.data[v * sprite.width + u] = colour.slice(1);
          }
        };
        plate(-5, 2, 9, 12, c.outline);
        plate(-4, 2, 7, 11, c.shadow);
        plate(-3, 3, 2, 10, c.light);
        if (attack) {
          plate(-11, 11, 26, 7, c.outline);
          plate(-10, 12, 21, 5, c.mid);
          plate(-10, 12, 19, 1, c.light);
          plate(-9, 13, 6, 3, c.trim);
          plate(3, 13, 23, 3, c.outline);
          plate(4, 14, 21, 1, c.metal);
          plate(24, 14, 2, 1, c.glowHi);
          for (const x of [-1, 2, 5]) plate(x, 12, 1, 5, c.deep);
        } else {
          for (let x = -15; x <= 15; x++) {
            const d = 14 - Math.floor(x * x / 35);
            plate(x, d - 2, 1, 7, c.outline);
            plate(x, d - 1, 1, 5, x % 6 === 0 ? c.shadow : c.metal);
            plate(x, d, 1, 2, x % 6 === 0 ? c.deep : c.glass);
            plate(x, d + 3, 1, 1, c.light);
          }
        }
      }
      return attack
        ? { title: "03 A   ·   Gunship", detail: "Twin pulse splits the nose battery. Rail drivers extend past the pylons. Quad exhausts frame the stern.", sprite }
        : { title: "03 B   ·   Escort", detail: "Hull bracing broadens the shoulders. Deflector screens add two curved glass banks around the same keel.", sprite };
    }),
  ];
}
