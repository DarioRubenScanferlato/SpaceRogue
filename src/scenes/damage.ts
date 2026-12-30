import type { GameObjects } from "phaser";
import { cellsOf, type Ship } from "../game/ship";
import { playerSprite } from "./art/generatedShip";
import { hullKey } from "./art/textures";
import { noise } from "./art/scenery";

/** Marks on a hull with nothing left. */
const most = 16;
const spots = new Map<string, { x: number; y: number }[]>();

/** Solid hull outside the deck, in an order the hull's seed fixes, so marks stay where they are. */
function places(ship: Ship): { x: number; y: number }[] {
  const deck = ship.design.deck!;
  const key = hullKey(ship);
  let found = spots.get(key);
  if (found) return found;
  const { data, width } = playerSprite(ship);
  const cells = cellsOf(ship.design.grid);
  const free = (x: number, y: number) => data[y * width + x] !== undefined && data[y * width + x] !== null &&
    !cells.some((c) => x >= deck.x + c.x * deck.pitch - 2 && x < deck.x + (c.x + 1) * deck.pitch + 2 &&
      y >= deck.y + c.y * deck.pitch - 2 && y < deck.y + (c.y + 1) * deck.pitch + 2);
  const all: { x: number; y: number }[] = [];
  data.forEach((_, at) => {
    const x = at % width, y = Math.floor(at / width);
    if (free(x, y) && free(x + 2, y) && free(x, y + 2) && free(x + 2, y + 2)) all.push({ x, y });
  });
  const random = noise(deck.seed + 29);
  for (let i = 0; i < 4; i++) random();
  found = [];
  while (found.length < most && all.length) {
    const spot = all.splice(Math.floor(random() * all.length), 1)[0]!;
    if (found.every((other) => Math.abs(other.x - spot.x) + Math.abs(other.y - spot.y) > 5)) found.push(spot);
  }
  spots.set(key, found);
  return found;
}

/**
 * Scorch marks and broken lights for the share of hull that is `lost`. Repairs clear the newest.
 * `left`, `top` and `cell` are where the deck is drawn.
 */
export function paintDamage(g: GameObjects.Graphics, ship: Ship, left: number, top: number, cell: number, lost: number): void {
  g.clear();
  const { deck } = ship.design;
  if (!deck) return;
  const size = cell / deck.pitch;
  const marks = Math.ceil(Math.max(0, Math.min(1, lost)) * most);
  for (const [index, { x, y }] of places(ship).slice(0, marks).entries()) {
    const at = (dx: number, dy: number) => [left + (x + dx - deck.x) * size, top + (y + dy - deck.y) * size] as const;
    const dot = (dx: number, dy: number, colour: number, alpha = 1) => g.fillStyle(colour, alpha).fillRect(...at(dx, dy), size, size);
    for (const [dx, dy] of [[0, 1], [1, 0], [1, 1], [1, 2], [2, 1]] as const) dot(dx, dy, 0x14100f, 0.9);
    for (const [dx, dy] of [[0, 0], [2, 2], [3, 1]] as const) dot(dx, dy, 0x2b1d18, 0.7);
    // Every third one still burns, or shows a broken light.
    if (index % 3 === 0) dot(1, 1, 0xff8a3c);
  }
}
