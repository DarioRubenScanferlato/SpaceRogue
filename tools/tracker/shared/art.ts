import { supportFleet } from "../../../src/game/support";
import { generateEnemy } from "../../../src/game/variants";
import { courierEvents, events, lastingEvents } from "../../../src/content/events";
import { startingModules } from "../../../src/content/modules";
import { betaRun } from "../../../src/content/run";
import { port } from "../../../src/content/port";
import { starterExamples, enemyExamples } from "../../../src/content/wikiFleet";
import { generatedSprite } from "../../../src/scenes/art/generatedShip";
import type { Module } from "../../../src/game/ship";
import { moduleSprite } from "../../../src/scenes/art/modules";
import { eventPicture, goodSprite, itemSprite } from "../../../src/scenes/art/pictures";
import type { Pixels } from "../../../src/scenes/art/pixels";
import { enemySprite } from "../../../src/scenes/art/ships";

const drawings = new Map<string, () => Pixels>();
function register(page: string, name: string, draw: () => Pixels) {
  drawings.set(`docs/content/${page}.md:${name}`, draw);
}

const pages: Record<Module["type"], string> = {
  booster: "upgrade-modules", dronePort: "drone-ports", weapon: "weapons", reactor: "reactors", shield: "shields",
  thrusters: "thrusters", cargoBay: "cargo-bays", utility: "utilities",
};
const starters = [...startingModules.reactors, ...startingModules.weapons, ...startingModules.cargoBays];
for (const module of starters) register("starting-modules", module.name, () => moduleSprite(module));
for (const module of [...starters, ...betaRun.port.modules]) {
  register("modules/" + pages[module.type], module.name, () => moduleSprite(module));
}
for (const ship of starterExamples()) register("ships", ship.name, () => generatedSprite(ship.deck!.seed));
for (const { enemy } of enemyExamples()) {
  for (const page of ["enemies", "enemies-in-game"]) register(page, enemy.name, () => enemySprite(generateEnemy(enemy, 216)));
}
for (const role of ["repair", "jammer"] as const) {
  const [, support] = supportFleet(generateEnemy(betaRun.enemies.find(e => e.id === "scrap-skiff")!, 216), role);
  register("enemies", support.name, () => enemySprite(support));
}
for (const event of [...events, ...courierEvents, ...lastingEvents]) {
  for (const page of ["events", "events-in-game"]) register(page, event.name, () => eventPicture(event.id));
}
for (const item of [...betaRun.port.items, ...(betaRun.port.consumables ?? [])]) register("items", item.name, () => itemSprite(item.id));
for (const good of port.tradeGoods) register("trade-goods", good.name, () => goodSprite(good.id));

export function drawingFor(path: string, name: string) {
  return drawings.get(`${path}:${name}`);
}
