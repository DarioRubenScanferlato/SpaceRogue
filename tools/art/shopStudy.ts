/** Renders sample shop backdrops to the scratch folder given in OUT (T282). */
import { background } from "../../src/scenes/art/backgrounds";
import { shopfront } from "../../src/scenes/art/shopfront";
import { canvas, set, type Pixels } from "../../src/scenes/art/pixels";
import { writePng } from "./png";

/** The sky with the store at twice the size over it, as the game shows it. */
function scene(seed: number): Pixels {
  const out = background("shop", seed);
  const store = shopfront(seed);
  store.data.forEach((colour, at) => {
    if (!colour) return;
    const x = (at % store.width) * 2, y = Math.floor(at / store.width) * 2;
    for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) set(out, x + i!, y + j!, colour);
  });
  return out;
}

export async function render() {
  const out = process.env.OUT!;
  const seeds = [58, 1629, 7, 4321];
  const sheet = canvas(2560, 1440);
  seeds.forEach((seed, n) => {
    const picture = scene(seed);
    picture.data.forEach((colour, at) => {
      if (colour) set(sheet, (n % 2) * 1280 + at % 1280, Math.floor(n / 2) * 720 + Math.floor(at / 1280), colour);
    });
    writePng(`${out}/shop-${seed}.png`, picture, 1);
  });
  writePng(`${out}/shop-sheet.png`, sheet, 1);
}
