import type { Scene } from "phaser";
import { cellsOf, type Module, type Rotation } from "../game/ship";
import { panelSize } from "./art/installedModule";
import { fittedTexture } from "./art/textures";

export const offerCell = panelSize * 4;
export const offerArea = { width: 196, height: 76 };

/** The offer, its grid and the hover outline use the same origin. Leave the
 * holes in a footprint transparent so players can count the empty cells. */
export function shopModule(scene: Scene, module: Module, seed: number, x: number, y: number, sold = false) {
  const cell = offerCell;
  const left = x - module.shape[0]!.length * cell / 2;
  const top = y - module.shape.length * cell / 2;
  const cells = cellsOf(module.shape);
  const { width, height } = offerArea;
  const surface = scene.add.graphics().fillStyle(0x071923).fillRect(x - width / 2, y - height / 2, width, height);
  surface.lineStyle(1, 0x346878, 0.46);
  const x0 = left - Math.floor((left - x + width / 2) / cell) * cell;
  const y0 = top - Math.floor((top - y + height / 2) / cell) * cell;
  for (let i = x0; i < x + width / 2; i += cell) surface.lineBetween(i, y - height / 2, i, y + height / 2);
  for (let j = y0; j < y + height / 2; j += cell) surface.lineBetween(x - width / 2, j, x + width / 2, j);

  const image = machinery(scene, module, seed, 0, left, top, cell);
  if (sold) image.setAlpha(0.35);
  const overlay = scene.add.graphics().lineStyle(1, 0x03121c, 0.8);
  for (const at of cells) {
    const a = left + at.x * cell, b = top + at.y * cell;
    overlay.strokeRect(a, b, cell, cell);
    overlay.fillStyle(0xe4fafb, 0.7).fillRect(a + 1, b + 1, 3, 3);
  }
  return { module, grid: { x: left, y: top, cell }, cells };
}

export function machinery(scene: Scene, module: Module, seed: number, rotation: Rotation, x: number, y: number, cell: number) {
  return scene.add.image(x, y, fittedTexture(scene, module, rotation, seed)).setOrigin(0).setScale(cell / panelSize);
}
