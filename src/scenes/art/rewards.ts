import { box, canvas, disc, glow, paint, part, poly, ramps, type Ramp } from "./pixels";
import type { Bonus } from "../../game/port";

export type RewardIcon = Exclude<Bonus["kind"], "module" | "blueprint" | "item"> | "ammo" | "repair";

/** Cut steel, inset panels and illuminated markings at the same pixel scale as the berth. */
export function rewardSprite(kind: RewardIcon) {
  const c = canvas(48, 48);
  function panel(x: number, y: number, w: number, h: number, color: Ramp) {
    part(c, color, box(x, y, w, h, 2));
    for (const i of [x + 2, x + w - 3]) for (const j of [y + 2, y + h - 3]) {
      paint(c, ramps.hull[0], box(i, j, 1, 1));
    }
  }
  switch (kind) {
    case "ammo":
      for (const x of [6, 19, 32]) {
        part(c, "orange", poly([x,19],[x+2,10],[x+5,5],[x+8,10],[x+10,19]));
        panel(x, 19, 10, 21, "yellow");
        part(c, "steel", box(x - 1, 36, 12, 4));
        paint(c, ramps.yellow[2], box(x + 2, 22, 2, 11));
      }
      break;
    case "repair":
      panel(16, 5, 16, 11, "steel");
      panel(4, 12, 40, 29, "hull");
      panel(7, 15, 34, 23, "steel");
      for (const x of [10, 35]) part(c, "orange", box(x, 12, 3, 29));
      part(c, "green", disc(24, 26, 10));
      paint(c, "ffffff", box(22, 19, 4, 14));
      paint(c, "ffffff", box(17, 24, 14, 4));
      break;
    case "credits":
      for (const [x, y, count] of [[15, 32, 4], [31, 37, 2]] as const) {
        for (let i = 0; i < count; i++) {
          const top = y - 5 * i;
          part(c, "orange", box(x - 10, top - 4, 20, 7, 3));
          part(c, "yellow", box(x - 10, top - 7, 20, 7, 3));
          paint(c, ramps.brown[0], box(x - 4, top - 5, 8, 3, 1));
          paint(c, ramps.yellow[2], box(x, top - 6, 1, 5));
        }
      }
      break;
    case "fuel":
      for (const x of [9, 25]) {
        panel(x + 3, 6, 8, 7, "steel");
        panel(x, 12, 14, 28, "orange");
        for (const y of [14, 32]) part(c, "steel", box(x - 1, y, 16, 4));
        paint(c, ramps.hull[0], box(x + 4, 20, 6, 10));
        for (let i = 0; i < 3; i++) paint(c, ramps.ice[2], box(x + 5, 21 + i * 3, 4, 2));
      }
      break;
    case "goods":
      for (const [x, y] of [[5, 11], [22, 7], [14, 21]] as const) {
        panel(x, y, 21, 19, "steel");
        panel(x + 3, y + 3, 15, 13, "brown");
        for (const i of [4, 15]) paint(c, ramps.yellow[1], box(x + i, y, 2, 19));
        paint(c, ramps.ice[2], box(x + 8, y + 5, 5, 3));
      }
      break;
    case "gridExtension":
      for (const x of [7, 25]) for (const y of [7, 25]) {
        const extra = x === 25 && y === 7;
        panel(x, y, 16, 16, extra ? "cyan" : "steel");
        if (extra) {
          paint(c, "ffffff", box(x + 3, y + 7, 10, 2));
          paint(c, "ffffff", box(x + 7, y + 3, 2, 10));
        } else panel(x + 3, y + 3, 10, 10, "hull");
      }
      break;
    case "maxHull":
      for (const y of [14, 9, 4]) {
        part(c, y === 4 ? "steel" : "hull", poly([7,y+5],[24,y],[41,y+5],[37,y+21],[24,y+29],[11,y+21]));
      }
      part(c, "cyan", poly([13,13],[24,9],[35,13],[32,22],[24,27],[16,22]));
      paint(c, ramps.ice[2], box(23, 12, 2, 10));
      paint(c, ramps.ice[2], box(19, 16, 10, 2));
      break;
    case "upgrade":
      panel(9, 8, 30, 34, "steel");
      panel(12, 11, 24, 28, "hull");
      for (const y of [5, 16, 27]) part(c, "green", poly([11,y+8],[24,y],[37,y+8],[37,y+14],[24,y+6],[11,y+14]));
      break;
    case "perk":
      // A hull seen from above, with the pair of components it has grown.
      part(c, "hull", poly([10,17],[30,17],[42,24],[30,31],[10,31]));
      for (const y of [7, 33]) {
        panel(14, y, 18, 8, "cyan");
        paint(c, ramps.ice[2], box(18, y + 3, 10, 2));
      }
      for (const y of [17, 24]) paint(c, ramps.hull[0], box(16, y + 2, 14, 1));
      glow(c, 8, 24, 4, "cyan");
      break;
    case "glassGunner":
      // A gun muzzle over a plate that has cracked.
      panel(6, 26, 36, 14, "steel");
      part(c, "hull", box(10, 29, 28, 8));
      for (const [x, y] of [[20, 29], [22, 31], [20, 33], [23, 35], [25, 37]] as const) paint(c, "ffffff", box(x, y, 2, 2));
      panel(14, 10, 20, 12, "steel");
      part(c, "orange", box(34, 12, 8, 8));
      glow(c, 42, 16, 4, "orange");
      break;
    case "bounty":
      part(c, "steel", disc(24, 24, 17));
      part(c, "hull", disc(24, 24, 14));
      part(c, "red", disc(24, 24, 9));
      part(c, "hull", disc(24, 24, 6));
      for (const p of [3, 35]) {
        part(c, "orange", box(22, p, 4, 10));
        part(c, "orange", box(p, 22, 10, 4));
      }
      glow(c, 24, 24, 3, "red");
  }
  return c;
}
