import type { Scene } from "phaser";
import { cellsAt, rotate, type Module, type Rotation } from "../game/ship";
import type { Stat } from "./stats";
import { colors, fontFamily, moduleStyles } from "./theme";

export function addText(scene: Scene, x: number, y: number, text: string, size: number, color: string = colors.text) {
  return scene.add.text(x, y, text, { fontFamily, fontSize: size, color });
}

/** A button that can look unavailable. It still takes clicks, so the rules can say why. */
export function addButton(
  scene: Scene,
  area: { x: number; y: number; width: number; height: number },
  label: string,
  onClick: () => void,
  available = true,
) {
  const background = scene.add
    .rectangle(area.x, area.y, area.width, area.height, available ? colors.connection : colors.panel)
    .setOrigin(0)
    .setStrokeStyle(1, colors.connection)
    .setInteractive({ useHandCursor: true });
  background.on("pointerover", () => background.setStrokeStyle(2, colors.route));
  background.on("pointerout", () => background.setStrokeStyle(1, colors.connection));
  background.on("pointerdown", onClick);
  addText(
    scene,
    area.x + area.width / 2,
    area.y + area.height / 2,
    label,
    15,
    available ? colors.text : colors.mutedText,
  ).setOrigin(0.5);
}

/** A track filled by each segment in turn. */
export function addBar(
  scene: Scene,
  area: { x: number; y: number; width: number; height: number },
  max: number,
  segments: { value: number; color: number }[],
) {
  const graphics = scene.add.graphics();
  graphics.fillStyle(colors.track).fillRect(area.x, area.y, area.width, area.height);
  let left = area.x;
  for (const { value, color } of segments) {
    const width = Math.min(area.width * (value / max), area.x + area.width - left);
    if (width <= 0) continue;
    graphics.fillStyle(color).fillRect(left, area.y, width, area.height);
    left += width;
  }
}

/**
 * One labelled bar per stat. With `upgraded`, the part an upgrade would add is shown after
 * the current value.
 */
export function addStatBars(
  scene: Scene,
  x: number,
  y: number,
  width: number,
  stats: Stat[],
  upgraded?: Stat[],
): number {
  const labelWidth = 104;
  const valueWidth = upgraded ? 120 : 74;
  const barWidth = width - labelWidth - valueWidth;
  stats.forEach((stat, index) => {
    const top = y + index * 20;
    const next = upgraded?.find(({ label }) => label === stat.label);
    const changed = next !== undefined && next.value !== stat.value;
    addText(scene, x, top, stat.label, 13, colors.mutedText);
    const color = stat.isCost ? colors.cost : colors.good;
    const gain = changed ? [{ value: Math.max(0, next.value - stat.value), color: colors.upgrade }] : [];
    addBar(scene, { x: x + labelWidth, y: top + 4, width: barWidth, height: 9 }, stat.max, [
      { value: stat.value, color },
      ...gain,
    ]);
    addText(scene, x + labelWidth + barWidth + 8, top, changed ? `${stat.text} > ${next.text}` : stat.text, 13);
  });
  return y + stats.length * 20;
}

/** A module's shape drawn small. */
export function addShape(scene: Scene, x: number, y: number, module: Module, cell: number, rotation: Rotation = 0) {
  const graphics = scene.add.graphics();
  for (const at of cellsAt(module, 0, 0, rotation)) {
    graphics.fillStyle(moduleStyles[module.type].color).fillRect(x + at.x * cell, y + at.y * cell, cell - 2, cell - 2);
  }
  return { width: (rotate(module.shape, rotation)[0]?.length ?? 0) * cell };
}
