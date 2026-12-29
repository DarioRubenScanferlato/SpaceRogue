import { generatedSprite } from "./generatedShip";
import { box, disc, glow, paint, paste, set, type Pixels } from "./pixels";
import { space } from "./scenery";
import { berth, station, stationPalette } from "./station";

function cross(c: Pixels, x: number, y: number, r: number) {
  const w = Math.floor(r / 3);
  paint(c, "edfffa", box(x - w, y - r, 2 * w, 2 * r));
  paint(c, "edfffa", box(x - r, y - w, 2 * r, 2 * w));
}

export function hospital() {
  const seed = 59;
  const c = space(400, 224, seed, ["060d20", "0e1b30", "1b3842", "29515a", "456078"]);
  const palette = stationPalette(seed);
  paste(c, station(seed), 40, 22);
  const x = 40 + berth.x, y = 22 + berth.y;
  paste(c, generatedSprite(193), x - 38, y - 24);

  function drone(dx: number, dy: number, target: number) {
    const a = x + dx, b = y + dy;
    const sign = Math.sign(dy);
    const reach = Math.abs(dy) - 9;
    for (let i = 0; i < reach; i++) {
      const px = Math.round(a + (target - dx) * i / reach);
      set(c, px, b - i * sign, "5be7c5");
      set(c, px + 1, b - i * sign, "c4ffea");
    }
    glow(c, x + target, y + sign * 9, 3, "green");
    for (const side of [-1, 1]) {
      paint(c, palette.deep.slice(1), box(a + side * 12 - 3, b - 5, 6, 11, 2));
      paint(c, palette.light.slice(1), box(a + side * 12 - 2, b - 4, 4, 8, 1));
      glow(c, a + side * 12, b + 4, 2, "ice");
    }
    paint(c, "112933", disc(a, b, 11));
    paint(c, "c1d9e3", disc(a, b - 1, 10));
    paint(c, "005044", box(a - 8, b - 9, 16, 16, 4));
    cross(c, a, b - 1, 6);
  }
  drone(-55, -34, -22);
  drone(27, -43, 13);
  drone(-18, 46, -5);
  return c;
}
