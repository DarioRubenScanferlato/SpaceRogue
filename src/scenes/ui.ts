import { renderScale } from "./theme";
import { explain } from "./keywords";
import type { Scene } from "phaser";
import { rotate, type Module, type Rotation } from "../game/ship";
import { statChange, type Stat } from "./stats";
import { cellPixels } from "./art/modules";
import { moduleTexture } from "./art/textures";
import { colors, fontFamily, mono } from "./theme";

/** Subtle 44-pixel guide mesh and registration marks from the ship tool. */
export function scope(scene: Scene, x: number, y: number, width: number, height: number) {
  const g = scene.add.graphics();
  g.fillStyle(0x071b26, 0.9).fillRect(x, y, width, height);
  g.lineStyle(1, 0x2b7288, 0.19);
  for (let dx = 22; dx < width; dx += 44) g.lineBetween(x + dx, y, x + dx, y + height);
  for (let dy = 22; dy < height; dy += 44) g.lineBetween(x, y + dy, x + width, y + dy);
  g.lineStyle(1, colors.connection).strokeRect(x, y, width, height);
  g.lineStyle(2, 0x2b7288);
  for (const i of [0, 1]) for (const j of [0, 1]) {
    const a = x + width * i, b = y + height * j;
    g.lineBetween(a, b, a + (i ? -10 : 10), b).lineBetween(a, b, a, b + (j ? -10 : 10));
  }
}

export function addText(scene: Scene, x: number, y: number, text: string, size: number, color: string = colors.text) {
  // Rounded to whole canvas pixels: a glyph drawn across two of them looks blurred.
  const label = scene.add.text(x, y, text, { resolution: renderScale, fontFamily, fontSize: size, color });
  label.vertexRoundMode = "full";
  return label;
}

/** Only descriptive copy opts in. A name like Flicker screen conveys no rule. */
export function addDescription(...args: Parameters<typeof addText>) {
  return explain(addText(...args));
}

/** A button that can look unavailable. It still takes clicks, so the rules can say why. */
export function addButton(
  scene: Scene,
  area: { x: number; y: number; width: number; height: number },
  label: string,
  onClick: () => void,
  available = true,
  primary = false,
) {
  const border = !available ? colors.connection : primary ? colors.ammo : 0x2b7288;
  const background = scene.add
    .rectangle(area.x, area.y, area.width, area.height, !available ? 0x0b2531 : primary ? colors.cost : 0x134050)
    .setOrigin(0)
    .setStrokeStyle(1, border)
    .setInteractive({ useHandCursor: available });
  background.on("pointerover", () => background.setStrokeStyle(2, colors.route));
  background.on("pointerout", () => background.setStrokeStyle(1, border));
  background.on("pointerdown", onClick);
  const caption = scene.add.text(area.x + area.width / 2, area.y + area.height / 2,
    label.length <= 24 ? label.toUpperCase() : label,
    { resolution: renderScale, fontFamily: mono, fontSize: 13, color: !available ? colors.mutedText : primary ? "#21120a" : colors.text },
  ).setOrigin(0.5).setVertexRoundMode("full");
  if (caption.width > area.width - 8) caption.setScale((area.width - 8) / caption.width);
  return background;
}

/** A track filled by each segment in turn. */
export function addBar(
  scene: Scene,
  area: { x: number; y: number; width: number; height: number },
  max: number,
  segments: { value: number; color: number }[],
  /** Draw into these, for a bar that is redrawn as it changes. */
  graphics = scene.add.graphics(),
) {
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
 * Highlight the interval between current and next values in either direction.
 */
export function addStatBars(
  scene: Scene,
  x: number,
  y: number,
  width: number,
  stats: Stat[],
  upgraded?: Stat[],
): number {
  const labelWidth = upgraded ? 118 : 104;
  const valueWidth = upgraded ? 120 : 74;
  const barWidth = width - labelWidth - valueWidth;
  stats.forEach((stat, index) => {
    const top = y + index * 20;
    const next = upgraded?.find(({ label }) => label === stat.label);
    const changed = next !== undefined && next.value !== stat.value;
    addText(scene, x, top, stat.label, 13, colors.mutedText);
    const color = stat.isCost ? colors.cost : colors.good;
    const change = statChange(stat.value, next?.value);
    const accent = change.arrow === "↓" ? colors.goods : colors.upgrade;
    addBar(scene, { x: x + labelWidth, y: top + 4, width: barWidth, height: 9 }, stat.max, [
      { value: change.base, color },
      { value: change.difference, color: accent },
    ]);
    if (changed) addText(scene, x + labelWidth - 16, top - 2, change.arrow, 16, "#" + accent.toString(16));
    const label = addText(scene, x + labelWidth + barWidth + 8, top, changed ? `${stat.text} → ${next.text}` : stat.text, 13);
    if (label.width > valueWidth - 8) label.setScale((valueWidth - 8) / label.width);
  });
  return y + stats.length * 20;
}

/** A module's picture, its right edge at `right`, with cells of `cell` pixels. */
export function addShape(scene: Scene, right: number, y: number, module: Module, cell: number, rotation: Rotation = 0) {
  const width = (rotate(module.shape, rotation)[0]?.length ?? 0) * cell;
  return scene.add
    .image(right - width, y, moduleTexture(scene, module, rotation))
    .setOrigin(0)
    .setScale(cell / cellPixels);
}
