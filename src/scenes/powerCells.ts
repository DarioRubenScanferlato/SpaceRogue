import type { GameObjects, Scene } from "phaser";
import { allocationStep } from "../game/battle";
import { chargeSegments } from "./chargeSegments";

/** T274's design A: energy is blue rectangles, light when full and dark when empty. */
export const energyColors = { full: 0x8fdcff, top: 0xd0f4ff, empty: 0x3a677f, bed: 0x020e17, blocked: 0xffae85 };

/** The off switch, and the space between it and the first cell. */
const switchWidth = 20;
const switchGap = 6;
const cellGap = 2;

/**
 * A row of cells, one for each half unit of `capacity`, lit as far as `value`. Cells past `limit`
 * are striped: the reactor can't feed them.
 */
export function energyCells(
  paint: GameObjects.Graphics, x: number, y: number, width: number, height: number,
  capacity: number, value: number, limit = capacity,
): void {
  paint.fillStyle(energyColors.bed).fillRect(x - 1, y - 1, width + 2, height + 2);
  for (const { from, size, lit } of chargeSegments(capacity, value)) {
    const left = x + width * from;
    // A thinner gap when there are many cells.
    const span = Math.max(1, width * size - (width * size > 6 ? 2 : 1));
    paint.fillStyle(energyColors.empty).fillRect(left, y, span, height);
    if (lit) {
      paint.fillStyle(energyColors.full).fillRect(left, y, span * lit, height);
      if (height >= 6) paint.fillStyle(energyColors.top).fillRect(left, y, span * lit, 2);
    }
    if (from * capacity >= limit - 1e-9) hatch(paint, left, y, span, height);
  }
}

/** Diagonal stripes kept inside one cell. */
function hatch(paint: GameObjects.Graphics, x: number, y: number, width: number, height: number): void {
  paint.lineStyle(2, energyColors.blocked, 0.75);
  for (let at = 3; at < width + height; at += 6) {
    const from = Math.max(0, at - height), to = Math.min(width, at);
    paint.lineBetween(x + from, y + at - from, x + to, y + at - to);
  }
}

const cellCount = (max: number) => Math.round(max / allocationStep);

/** The widest cell up to `preferred` at which the switch and every cell fit in `room`. */
export const cellWidthFor = (max: number, room: number, preferred: number) =>
  Math.min(preferred, Math.floor((room - switchWidth - switchGap) / cellCount(max)) - cellGap);

export const controlWidth = (max: number, cell: number) => switchWidth + switchGap + cellCount(max) * (cell + cellGap) - cellGap;

/** The setting a click asks for, `offset` from the control's left edge: the switch is off. */
export function rateAt(max: number, cell: number, offset: number): number {
  if (offset < switchWidth + switchGap / 2) return 0;
  const index = Math.floor((offset - switchWidth - switchGap) / (cell + cellGap));
  return Math.max(1, Math.min(cellCount(max), index + 1)) * allocationStep;
}

/** One turn of the wheel: up asks for a step more. */
export const wheelRate = (max: number, value: number, deltaY: number) =>
  Math.max(0, Math.min(max, value - Math.sign(deltaY) * allocationStep));

export interface PowerSetting {
  max: number;
  value: number;
  /** The most the reactor can feed it. */
  limit: number;
  /** Stunned, or dry: the setting stays, but nothing is drawn. */
  unable: boolean;
}

/** The off switch and the cells of one module. */
export function drawPowerControl(
  paint: GameObjects.Graphics, x: number, y: number, cell: number, height: number, { max, value, limit, unable }: PowerSetting,
): void {
  const off = value === 0;
  const edge = unable ? 0x134050 : 0x6ec7ff;
  paint.fillStyle(off ? 0x6ec7ff : 0x081f2b).fillRect(x, y, switchWidth, height);
  paint.lineStyle(1, edge).strokeRect(x, y, switchWidth, height);
  const cx = x + switchWidth / 2, cy = y + height / 2;
  paint.lineStyle(2, off ? 0x04101a : edge);
  paint.beginPath().arc(cx, cy, Math.min(5, height / 2 - 3), -Math.PI / 4, Math.PI * 5 / 4).strokePath();
  paint.lineBetween(cx, cy - Math.min(7, height / 2 - 1), cx, cy);
  energyCells(paint, x + switchWidth + switchGap, y, controlWidth(max, cell) - switchWidth - switchGap + cellGap, height, max, value, limit);
}

/** Lets a control be clicked and turned with the wheel. `ask` gets the setting wanted. */
export function bindPowerControl(
  scene: Scene, x: number, y: number, cell: number, height: number,
  max: number, current: () => number, ask: (rate: number) => void,
): void {
  // A little larger than the drawing, so the ends are easy to hit.
  scene.add.zone(x - 4, y - 4, controlWidth(max, cell) + 8, height + 8).setOrigin(0)
    .setInteractive({ useHandCursor: true })
    .on("pointerdown", (pointer: { worldX: number }) => ask(rateAt(max, cell, pointer.worldX - x)))
    .on("wheel", (_: unknown, __: number, deltaY: number) => {
      if (deltaY) ask(wheelRate(max, current(), deltaY));
    });
}
