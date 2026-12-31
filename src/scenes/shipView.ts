import { connections } from "./boosterLinks";
import type { GameObjects, Scene } from "phaser";
import type { Enemy } from "../game/battle";
import { baseModule, cellsOf, coveredCells, type InstalledModule, maxHull, type Ship } from "../game/ship";
import { paintDamage } from "./damage";
import { panelSize } from "./art/installedModule";
import { enemyTexture, fittedTexture, hullTexture } from "./art/textures";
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
  /** Text to put on a module, by uid. */
  tags?: ReadonlyMap<number, string>,
) {
  const deck = ship.design.deck!;
  const zoom = cell / deck.pitch;
  scene.add.image(left - deck.x * zoom, top - deck.y * zoom, hullTexture(scene, ship)).setOrigin(0).setScale(zoom);
  const slots = scene.add.graphics();
  for (const at of cellsOf(ship.design.grid)) {
    const x = left + at.x * cell, y = top + at.y * cell;
    slots.fillStyle(0x0a1525, 0.92).fillRect(x, y, cell, cell);
    slots.lineStyle(1, 0x64879a).strokeRect(x + 1, y + 1, cell - 2, cell - 2);
  }
  paintSealed(scene.add.graphics(), ship, left, top, cell);
  const damage = scene.add.graphics();
  paintDamage(damage, ship, left, top, cell, 1 - ship.hull / maxHull(ship));

  for (const installed of ship.installed) {
    const covered = coveredCells(installed);
    const x = Math.min(...covered.map((at) => at.x));
    const y = Math.min(...covered.map((at) => at.y));
    scene.add.image(left + x * cell, top + y * cell, fittedTexture(scene, baseModule(installed), installed.rotation, deck.seed))
      .setOrigin(0).setScale(cell / panelSize);
  }
  if (ship.installed.some(m => m.module.type === "booster")) {
    const contacts = scene.add.graphics();
    for (const { source, target, reactor } of connections(ship)) {
      for (const neighbour of reactor ? [target, reactor] : [target]) {
        for (const a of coveredCells(source)) for (const b of coveredCells(neighbour)) {
          if (Math.abs(a.x - b.x) + Math.abs(a.y - b.y) !== 1) continue;
          const x = left + (a.x + b.x + 1) * cell / 2, y = top + (a.y + b.y + 1) * cell / 2;
          contacts.fillStyle(0x121a23).fillRect(x - 4, y - 4, 8, 8);
          contacts.fillStyle(reactor ? 0x7dffce : colors.cost).fillRect(x - 2, y - 2, 4, 4);
        }
      }
    }
  }
  for (const r of ship.design.reserved ?? []) {
    const x = left + r.x * cell, y = top + r.y * cell;
    scene.add.graphics().lineStyle(2, colors.cost).strokeRect(x + 1, y + 1, cell - 2, cell - 2);
    if (!ship.installed.some(m => coveredCells(m).some(c => c.x === r.x && c.y === r.y))) {
      addText(scene, x + cell / 2, y + cell / 2, r.type === "weapon" ? "W" : "T",
        Math.min(16, cell - 3), "#ffd76a").setOrigin(0.5);
    }
  }
  for (const installed of ship.installed) tag(scene, installed, left, top, cell, tags?.get(installed.uid));
  return damage;
}

/** Cells given up for good: a welded plate, or the tinker's lit hatch. */
function paintSealed(g: GameObjects.Graphics, ship: Ship, left: number, top: number, cell: number) {
  const unit = Math.max(1, Math.floor(cell / 12));
  for (const at of ship.design.sealed ?? []) {
    const x = left + at.x * cell, y = top + at.y * cell;
    const workshop = at.by === "workshop";
    g.fillStyle(workshop ? 0x3b2f26 : 0x3d4a57).fillRect(x + 1, y + 1, cell - 2, cell - 2);
    g.lineStyle(unit, workshop ? 0x8a6a45 : 0x7d8e9c).strokeRect(x + 2, y + 2, cell - 4, cell - 4);
    if (workshop) {
      g.fillStyle(0xfee761).fillRect(x + cell / 2 - unit * 2, y + cell / 2 - unit * 2, unit * 4, unit * 4);
      g.fillStyle(0xfffbe0).fillRect(x + cell / 2 - unit, y + cell / 2 - unit, unit * 2, unit * 2);
    } else {
      // Two weld seams across the plate.
      g.lineStyle(unit, 0xc99a5b).lineBetween(x + 4, y + 4, x + cell - 4, y + cell - 4).lineBetween(x + cell - 4, y + 4, x + 4, y + cell - 4);
    }
  }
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
export function drawEnemyShip(scene: Scene, enemy: Pick<Enemy, "id" | "drawing" | "build" | "frame" | "faction">, left: number, top: number, zoom: number) {
  return scene.add.image(left, top, enemyTexture(scene, enemy)).setOrigin(0).setScale(zoom);
}

export function gridWidth(ship: Ship): number {
  return Math.max(...ship.design.grid.map((row) => row.length));
}

export function reservationLabel(ship: Ship) {
  const types = new Set(ship.design.reserved?.map(r => r.type));
  return [...types].map(type => type === "weapon" ? "W · Weapon" : "T · Thrusters").join("    ");
}
