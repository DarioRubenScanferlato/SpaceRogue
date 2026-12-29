import type { Scene } from "phaser";
import { baseModule, cellsOf, coveredCells, maxHull, type Ship } from "../game/ship";
import { panelSize } from "./art/installedModule";
import { cellPixels } from "./art/modules";
import { fittedTexture, hullTexture, moduleTexture } from "./art/textures";
import { colors } from "./theme";
import { reservationLabel } from "./shipView";
import { addText } from "./ui";

/** The exterior and enlarged deck share one read-only, non-interactive panel. */
export function shipInspection(scene: Scene, ship: Ship, x: number, y: number) {
  const panel = scene.add.container(x, y).setDepth(31);
  const { design, installed } = ship;
  const cells = cellsOf(design.grid);
  const free = cells.length - installed.flatMap(coveredCells).length;
  const counts = new Map<string, number>();
  for (const item of installed) {
    const name = baseModule(item).name;
    counts.set(name, (counts.get(name) ?? 0) + 1);
  }
  const lines = Math.max(1, Math.ceil(counts.size / 2));
  panel.add(scene.add.rectangle(0, 0, 648, 292 + 19 * lines, 0x0b2531).setOrigin(0).setStrokeStyle(2, 0x6893aa));
  const label = (left: number, top: number, text: string, size = 15, color: string = colors.text) => {
    const line = addText(scene, left, top, text, size, color);
    panel.add(line);
    return line;
  };
  label(18, 13, design.name, 21);
  const health = label(629, 16, "", 16, "#87dfba").setOrigin(1, 0);
  label(18, 44, design.description.split("•")[0]!.trim().toUpperCase(), 12, colors.mutedText);
  label(344, 44, `DECK    ${free} FREE  /  ${cells.length} CELLS`, 12, colors.mutedText);
  panel.add(scene.add.image(170, 155, hullTexture(scene, design)).setScale(4));
  const cell = Math.min(32, Math.floor(166 / design.grid.length));
  const left = 486 - Math.max(...design.grid.map(row => row.length)) * cell / 2;
  const top = 155 - design.grid.length * cell / 2;
  for (const at of cells) {
    panel.add(scene.add.rectangle(left + at.x * cell, top + at.y * cell, cell - 2, cell - 2, 0x071325)
      .setOrigin(0).setStrokeStyle(1, 0x54758b));
  }
  for (const item of installed) {
    const covered = coveredCells(item);
    const col = Math.min(...covered.map(c => c.x));
    const row = Math.min(...covered.map(c => c.y));
    const key = design.deck ? fittedTexture(scene, baseModule(item), item.rotation, design.deck.seed)
      : moduleTexture(scene, item.module, item.rotation);
    panel.add(scene.add.image(left + col * cell, top + row * cell, key)
      .setOrigin(0).setScale(cell / (design.deck ? panelSize : cellPixels)));
  }
  if (design.reserved) label(344, 244, reservationLabel(ship), 13, "#ffd76a");
  for (const r of design.reserved ?? []) {
    const x = left + r.x * cell, y = top + r.y * cell;
    panel.add(scene.add.rectangle(x, y, cell - 2, cell - 2, 0, 0).setOrigin(0).setStrokeStyle(2, colors.cost));
    if (!installed.some(m => coveredCells(m).some(c => c.x === r.x && c.y === r.y))) {
      label(x + cell / 2, y + cell / 2, r.type === "weapon" ? "W" : "T", Math.min(16, cell - 3), "#ffd76a").setOrigin(0.5);
    }
  }
  label(18, 256, `INSTALLED    ${installed.length}`, 12, colors.mutedText);
  [...counts].forEach(([name, count], i) => {
    label(18 + (i % 2) * 312, 276 + Math.floor(i / 2) * 19, count === 1 ? name : `${count} × ${name}`);
  });
  return {
    show(hull: number) {
      health.setText(`HULL    ${hull} / ${maxHull(ship)}`);
      panel.setVisible(true);
    },
    hide() { panel.setVisible(false); },
    destroy() { panel.destroy(); },
  };
}
