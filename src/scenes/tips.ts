import { closesOnEscape } from "./escape";
import type { Input, Scene } from "phaser";
import { viewport } from "./theme";
import { addDescription, addText } from "./ui";

/** The tip pinned open in a scene. While one is, hovering another changes nothing, as with module cards (T173). */
const pinned = new WeakMap<Scene, object>();

/**
 * A short chip in place of a long line (T276). Its description shows on hover and pins on a click,
 * above the chip or below it, so it never lies over the chip itself.
 */
export function tip(scene: Scene, x: number, y: number, { above = true, width = 320 } = {}) {
  const chip = addText(scene, x, y, "", 14).setBackgroundColor("#154256").setPadding(8, 3).setVisible(false);
  const back = scene.add.rectangle(0, 0, 1, 1, 0x09222f).setOrigin(0).setStrokeStyle(1, 0x3d7a8f).setDepth(11).setVisible(false);
  const note = addDescription(scene, 0, 0, "", 14, "#d7ecf2").setWordWrapWidth(width).setLineSpacing(4).setDepth(12).setVisible(false);
  const self = {};
  let shown = false;

  const place = () => {
    const w = note.width + 24;
    const h = note.height + 18;
    const left = Math.max(8, Math.min(chip.x, viewport.width - 8 - w));
    const top = above ? chip.y - 4 - h : chip.y + chip.height + 4;
    back.setPosition(left, top).setSize(w, h);
    if (back.input) back.input.hitArea.setTo(0, 0, w, h);
    note.setPosition(left + 12, top + 9);
  };
  const show = (on: boolean) => {
    shown = on;
    if (on) place();
    back.setVisible(on);
    note.setVisible(on);
  };
  let unpin: (() => void) | undefined;
  const free = () => {
    unpin?.();
    unpin = undefined;
    if (pinned.get(scene) === self) pinned.delete(scene);
  };

  chip.setInteractive({ useHandCursor: true });
  chip.on("pointerover", () => { if (!pinned.has(scene)) show(true); });
  chip.on("pointerout", () => { if (pinned.get(scene) !== self) show(false); });
  // The card takes the clicks on it, so nothing under it is aimed or set by mistake.
  back.setInteractive();
  const press = (pointer: Input.Pointer) => {
    const at = [pointer.worldX, pointer.worldY] as const;
    if (chip.visible && chip.getBounds().contains(...at)) {
      pinned.set(scene, self);
      unpin ??= closesOnEscape(back, () => { free(); show(false); });
      show(true);
    } else if (pinned.get(scene) === self && !back.getBounds().contains(...at)) {
      free();
      show(false);
    }
  };
  scene.input.on("pointerdown", press);
  chip.once("destroy", () => {
    scene.input.off("pointerdown", press);
    free();
  });

  return {
    chip,
    /** What the chip says and what it explains. An empty label takes the chip away. */
    set(label: string, detail: string, color = "#f1ead9") {
      const text = label ? (label === "?" ? " ? " : `${label}   ?`) : "";
      if (chip.text !== text) chip.setText(text);
      chip.setColor(color).setVisible(label !== "");
      if (note.text !== detail) {
        note.setText(detail);
        if (shown) place();
      }
      if (!label) {
        free();
        show(false);
      }
      return chip.visible ? chip.x + chip.width : chip.x - 8;
    },
  };
}
