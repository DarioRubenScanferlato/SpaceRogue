import { closesOnEscape } from "./escape";
import type { GameObjects, Scene } from "phaser";
import type { Item } from "../game/ship";
import { itemTexture } from "./art/textures";
import { describeEffect } from "./stats";
import { addDescription, addText } from "./ui";

/** Module and item details share the same inspection area. */
export const pinnedInspection = new WeakMap<Scene, GameObjects.Container>();

/** Item inspection is separate from irreversible inventory actions. */
export function itemIcon(scene: Scene, item: Item, x: number, y: number, size: number,
  left: number, top: number, depth = 22, iconDepth = 0) {
  const icon = scene.add.image(x, y, itemTexture(scene, item.id)).setDisplaySize(size, size).setDepth(iconDepth)
    .setInteractive({ useHandCursor: true });
  return itemDetails(scene, icon, item.name, item.effects.map(describeEffect).join("\n"), left, top, depth);
}

export function itemDetails(scene: Scene, icon: GameObjects.GameObject, name: string, text: string,
  left: number, top: number, depth = 22, width = 368) {
  const panel = scene.add.container(left, top).setDepth(depth).setVisible(false);
  const title = addText(scene, 14, 12, name, 18, "#ffda88").setWordWrapWidth(240);
  const hint = addText(scene, width - 14, 15, "Click to pin", 12, "#8fb4c2").setOrigin(1, 0);
  const effects = addDescription(scene, 14, title.height + 20, text, 15)
    .setWordWrapWidth(340).setLineSpacing(3);
  const back = scene.add.rectangle(0, 0, width, effects.y + effects.height + 14, 0x081d2a)
    .setOrigin(0).setStrokeStyle(2, 0x528698).setInteractive();
  panel.add([back, title, hint, effects]);
  let pinned = false;
  let unpin: (() => void) | undefined;
  icon.on("pointerover", () => { if (pinnedInspection.get(scene)?.depth !== panel.depth) panel.setVisible(true); });
  icon.on("pointerout", () => { if (!pinned) panel.setVisible(false); });
  icon.on("pointerdown", () => {
    pinnedInspection.set(scene, panel);
    pinned = true;
    hint.setText("PINNED");
    panel.setVisible(true);
    unpin ??= closesOnEscape(panel, close);
  });
  const close = () => {
    unpin?.();
    unpin = undefined;
    if (pinnedInspection.get(scene) === panel) pinnedInspection.delete(scene);
    pinned = false;
    hint.setText("Click to pin");
    panel.setVisible(false);
  };
  const dismiss = (_: unknown, over: GameObjects.GameObject[]) => {
    if (!pinned || over.includes(icon) || over.includes(back) || over.some(o => o.parentContainer === panel)) return;
    close();
  };
  scene.input.on("pointerdown", dismiss);
  panel.once("destroy", () => {
    scene.input.off("pointerdown", dismiss);
    if (pinnedInspection.get(scene) === panel) pinnedInspection.delete(scene);
  });
  return panel;
}
