import type { Scene } from "phaser";
import type { RunState } from "../game/run";
import { cellsOf, coveredCells, openCargo, type Ship } from "../game/ship";
import { colors, moduleStyles, mono } from "./theme";
import { addBar, addText } from "./ui";

/** Remains useful between inspections, including when a module goes into cargo. */
export function deckSummary(scene: Scene, ship: Ship, run: RunState) {
  const capacity = cellsOf(ship.design.grid).length;
  const occupied = ship.installed.flatMap(coveredCells).length;
  const cargo = openCargo(ship, run);
  const title = (y: number, label: string) => addText(scene, 32, y, label, 13, "#88cadc").setFontFamily(mono);
  const meter = (y: number, label: string, value: number, max: number, color: number) => {
    title(y, label);
    const left = max - value;
    addText(scene, 416, y - 2, left < 0 ? `${-left} over capacity` : `${left} / ${max} free`,
      16, left < 0 ? "#ff9d8c" : colors.text).setOrigin(1, 0);
    addBar(scene, { x: 32, y: y + 24, width: 384, height: 7 }, Math.max(1, max), [{ value: Math.max(0, left), color }]);
  };
  meter(370, "DECK CELLS", occupied, capacity, colors.route);
  meter(418, "SHARED CARGO", cargo.used, cargo.size, colors.good);
  title(470, "INSTALLED");
  addText(scene, 416, 468, String(ship.installed.length), 16).setOrigin(1, 0);
  const groups = new Map<string, number>();
  for (const { module } of ship.installed) groups.set(module.type, (groups.get(module.type) ?? 0) + 1);
  let index = 0;
  for (const [type, { label, color }] of Object.entries(moduleStyles)) {
    const count = groups.get(type);
    if (!count) continue;
    const x = 32 + index % 2 * 201, y = 500 + Math.floor(index / 2) * 25;
    scene.add.rectangle(x + 4, y + 8, 8, 8, color);
    addText(scene, x + 17, y, label, 15);
    addText(scene, x + 174, y, String(count), 15).setOrigin(1, 0);
    index++;
  }
  scene.add.rectangle(32, 606, 384, 1, colors.connection).setOrigin(0);
  title(622, "MODULE CONTROLS");
  addText(scene, 32, 649, "Hover to inspect an offer. Click to pin details.", 15);
  addText(scene, 32, 674, "Select a fitted module to move, rotate or upgrade it.", 14, colors.mutedText);
}
