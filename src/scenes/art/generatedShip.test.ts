import { expect, it } from "vitest";
import { defaultRun } from "../../content/run";
import { paintCount } from "../../game/hull";
import { createRun } from "../../game/run";
import { cellsOf, extensionSpots } from "../../game/ship";
import { generatedSprite } from "./generatedShip";
import { PALETTES } from "./shipPalettes";

it("replays ship pixels and paints the full surface beneath each possible deck cell", () => {
  expect(PALETTES).toHaveLength(paintCount);
  expect(generatedSprite(42)).toEqual(generatedSprite(42));
  expect(generatedSprite(42)).not.toEqual(generatedSprite(43));
  for (let seed = 0; seed < 12; seed++) {
    const { stage } = createRun(defaultRun, seed);
    if (stage.name !== "pickShip") throw Error();
    for (const ship of stage.offers) {
      const deck = ship.design.deck!;
      const { data, width } = generatedSprite(deck.seed);
      for (const cell of [...cellsOf(ship.design.grid), ...extensionSpots(ship)]) {
        const left = deck.x + cell.x * deck.pitch;
        const top = deck.y + cell.y * deck.pitch;
        for (let row = top; row < top + deck.pitch; row++) {
          const start = row * width + left;
          expect(data.slice(start, start + deck.pitch).every(Boolean)).toBe(true);
        }
      }
    }
  }
});
