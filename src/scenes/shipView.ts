import type { Scene } from "phaser";
import { cellsOf, coveredCells, type InstalledModule, type Ship } from "../game/ship";
import { addText } from "./ui";
import { colors, moduleStyles } from "./theme";

/** Draws the ship's grid with each module's cells in its type's colour and its name on top. */
export function drawGrid(
  scene: Scene,
  ship: Ship,
  left: number,
  top: number,
  cell: number,
  selected?: number,
) {
  const graphics = scene.add.graphics();
  const fill = (at: { x: number; y: number }, color: number) =>
    graphics.fillStyle(color).fillRect(left + at.x * cell + 1, top + at.y * cell + 1, cell - 2, cell - 2);

  for (const at of cellsOf(ship.design.grid)) fill(at, colors.emptyCell);
  for (const installed of ship.installed) {
    for (const at of coveredCells(installed)) {
      fill(at, moduleStyles[installed.module.type].color);
      if (installed.uid === selected) {
        graphics
          .lineStyle(3, colors.route)
          .strokeRect(left + at.x * cell + 2, top + at.y * cell + 2, cell - 4, cell - 4);
      }
    }
    label(scene, installed, left, top, cell);
  }
}

/** The module's initial on its first cell, so two modules of one type can be told apart. */
function label(scene: Scene, installed: InstalledModule, left: number, top: number, cell: number) {
  const first = coveredCells(installed)[0];
  if (!first || cell < 36) return;
  const initials = installed.module.name
    .split(/[ -]/)
    .map((word) => word[0])
    .join("")
    .toUpperCase();
  addText(
    scene,
    left + (first.x + 0.5) * cell,
    top + (first.y + 0.5) * cell,
    installed.upgraded ? `${initials}+` : initials,
    14,
    "#0b1020",
  ).setOrigin(0.5);
}

export function gridWidth(ship: Ship): number {
  return Math.max(...ship.design.grid.map((row) => row.length));
}
