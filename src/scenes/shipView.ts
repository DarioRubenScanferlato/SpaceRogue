import type { Scene } from "phaser";
import type { Enemy } from "../game/battle";
import { cellsOf, coveredCells, type InstalledModule, maxHull, type Ship } from "../game/ship";
import { paintDamage } from "./damage";
import { panelSize } from "./art/installedModule";
import { cellPixels } from "./art/modules";
import { hullMargin } from "./art/ships";
import { enemyTexture, fittedTexture, hullTexture, moduleTexture } from "./art/textures";
import { addText } from "./ui";
import { colors } from "./theme";

export function deckPosition(ship: Ship, left: number, top: number, scale: number) {
  const deck = ship.design.deck!;
  return { x: left + deck.x * scale, y: top + deck.y * scale, cell: deck.pitch * scale };
}

/** Draws the ship: its hull, the free cells of its grid and the modules installed in it. */
export function drawGrid(
  scene: Scene,
  ship: Ship,
  left: number,
  top: number,
  cell: number,
  selected?: number,
  /** Text to put on a module, by uid. */
  tags?: ReadonlyMap<number, string>,
) {
  const scale = cell / cellPixels;
  const picture = (x: number, y: number, key: string) => scene.add.image(x, y, key).setOrigin(0).setScale(scale);
  const deck = ship.design.deck;
  if (deck) {
    const zoom = cell / deck.pitch;
    scene.add.image(left - deck.x * zoom, top - deck.y * zoom, hullTexture(scene, ship.design)).setOrigin(0).setScale(zoom);
    const slots = scene.add.graphics();
    for (const at of cellsOf(ship.design.grid)) {
      const x = left + at.x * cell, y = top + at.y * cell;
      slots.fillStyle(0x0a1525, 0.92).fillRect(x, y, cell, cell);
      slots.lineStyle(1, 0x64879a).strokeRect(x + 1, y + 1, cell - 2, cell - 2);
    }
  } else picture(left - hullMargin.left * scale, top - hullMargin.top * scale, hullTexture(scene, ship.design));
  const damage = scene.add.graphics();
  paintDamage(damage, ship, left, top, cell, 1 - ship.hull / maxHull(ship));

  for (const installed of ship.installed) {
    const covered = coveredCells(installed);
    const x = Math.min(...covered.map((at) => at.x));
    const y = Math.min(...covered.map((at) => at.y));
    if (deck) {
      scene.add.image(left + x * cell, top + y * cell, fittedTexture(scene, installed.module, installed.rotation, deck.seed))
        .setOrigin(0).setScale(cell / panelSize);
    } else picture(left + x * cell, top + y * cell, moduleTexture(scene, installed.module, installed.rotation));
  }
  for (const r of ship.design.reserved ?? []) {
    const x = left + r.x * cell, y = top + r.y * cell;
    scene.add.graphics().lineStyle(2, colors.cost).strokeRect(x + 1, y + 1, cell - 2, cell - 2);
    if (!ship.installed.some(m => coveredCells(m).some(c => c.x === r.x && c.y === r.y))) {
      addText(scene, x + cell / 2, y + cell / 2, r.type === "weapon" ? "W" : "T",
        Math.min(16, cell - 3), "#ffd76a").setOrigin(0.5);
    }
  }
  const outlines = scene.add.graphics();
  for (const installed of ship.installed) {
    if (installed.uid !== selected) continue;
    for (const at of coveredCells(installed)) {
      outlines.lineStyle(3, colors.route).strokeRect(left + at.x * cell + 2, top + at.y * cell + 2, cell - 4, cell - 4);
    }
  }
  for (const installed of ship.installed) tag(scene, installed, left, top, cell, tags?.get(installed.uid));
  return damage;
}

/** Marks on a module's first cell: its upgrades, and the reactor it draws from. */
function tag(scene: Scene, installed: InstalledModule, left: number, top: number, cell: number, extra = "") {
  const first = coveredCells(installed)[0];
  const text = `${"+".repeat(installed.upgrades)}${extra}`.trim();
  if (!first || !text) return;
  addText(scene, left + first.x * cell + 2, top + first.y * cell + cell - 2, text, 11, "#ffffff")
    .setOrigin(0, 1)
    .setBackgroundColor("#181425")
    .setPadding(2, 0);
}

/** Draws an enemy's ship, facing the player. */
export function drawEnemyShip(scene: Scene, enemy: Pick<Enemy, "id" | "drawing" | "build">, left: number, top: number, cell: number) {
  scene.add.image(left, top, enemyTexture(scene, enemy)).setOrigin(0).setScale(cell / cellPixels);
}

export function gridWidth(ship: Ship): number {
  return Math.max(...ship.design.grid.map((row) => row.length));
}

export function reservationLabel(ship: Ship) {
  const types = new Set(ship.design.reserved?.map(r => r.type));
  return [...types].map(type => type === "weapon" ? "W · Weapon" : "T · Thrusters").join("    ");
}
