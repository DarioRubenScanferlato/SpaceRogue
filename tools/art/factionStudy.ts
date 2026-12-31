// node tools/art/render.mjs tools/art/factionStudy.ts draws the example fleets of the faction proposal (T272).
// The ships themselves are the game's (T273), which now vary their fittings by seed, so a new render differs
// from the pictures the owner approved.
import { betaRun } from "../../src/content/run";
import { createRun } from "../../src/game/run";
import { generateEnemy } from "../../src/game/variants";
import { factionYards, H, OX, OY, W } from "../../src/scenes/art/factions";
import { fleetSprite } from "../../src/scenes/art/fleet";
import { playerSprite } from "../../src/scenes/art/generatedShip";
import { canvas, paste, type Pixels } from "../../src/scenes/art/pixels";
import { writePng } from "./png";

const seeds = {
  armrest: [31, 12, 7],
  dominion: [5, 9, 3],
  omnigrasp: [21, 14, 2],
  table: [17, 8, 6],
};
const yards = { armrest: "armrest", dominion: "dominion", omnigrasp: "omnigrasp", table: "long-table" } as const;
const ships = (name: keyof typeof seeds) => factionYards[yards[name]].map((draw, i) => () => draw(seeds[name][i]!));

export const fleets = { armrest: ships("armrest"), dominion: ships("dominion"), omnigrasp: ships("omnigrasp"), table: ships("table") };

/** Light, line and heavy, left to right, all at one scale. */
function row(ships: Pixels[]): Pixels {
  const sheet = canvas(ships.length * W, H, "0b1626");
  ships.forEach((one, i) => paste(sheet, one, i * W, 0));
  return sheet;
}

export function render(): void {
  for (const [name, ships] of Object.entries(fleets)) writePng(`docs/design/pictures/t272-fleet-${name}.png`, row(ships.map(draw => draw())), 4);
  // The comparison the art rules ask for: a player's ship, today's enemy and a faction ship at the same scale.
  const run = createRun(betaRun, 3);
  if (run.stage.name !== "pickShip") throw new Error("Expected ship offers");
  const offer = run.stage.offers[1]!;
  const player = canvas(W, H);
  paste(player, playerSprite(offer), OX, OY);
  const today = canvas(W, H);
  paste(today, fleetSprite(generateEnemy(betaRun.enemies.find(enemy => enemy.id === "corsair-cutter")!, 216)), OX, OY);
  writePng("docs/design/pictures/t272-compare.png", row([player, today, fleets.omnigrasp[1]!()]), 4);
}
