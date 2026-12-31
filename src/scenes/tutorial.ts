import type { GameObjects, Scene } from "phaser";
import { addText } from "./ui";

// One guided opening per menu selection. Scene restarts keep the current step.
export const tutorial: { step?: "pick" | "equip" | "leave" | "travel" | "power" } = {};
export const tutorialSeed = 9022;

export function hint(scene: Scene, x: number, y: number, action: string, detail: string, above = false) {
  const cue = addText(scene, x, y, action + "   ·   ?", 16, "#ffdf89")
    .setBackgroundColor("#103444").setPadding(12, 9).setDepth(10).setInteractive({ useHandCursor: true });
  const note = addText(scene, x, above ? y - 2 : y + cue.height + 2, detail + "\nClick to pin  ·  Click outside to close", 15)
    .setOrigin(0, above ? 1 : 0).setBackgroundColor("#09222f").setPadding(12, 10)
    .setWordWrapWidth(310).setLineSpacing(4).setDepth(11).setVisible(false).setInteractive();
  let pinned = false;
  cue.on("pointerover", () => note.setVisible(true));
  cue.on("pointerout", () => { if (!pinned) note.setVisible(false); });
  const pin = (_: unknown, over: GameObjects.GameObject[]) => {
    pinned = over.includes(cue) || over.includes(note);
    note.setVisible(pinned);
  };
  scene.input.on("pointerdown", pin);
  cue.once("destroy", () => scene.input.off("pointerdown", pin));
  return () => { cue.destroy(); note.destroy(); };
}
