import { closesOnEscape } from "./escape";
import { GameObjects, type Scene } from "phaser";
import { runConfig } from "./runConfig";
import { upgradeTargets } from "../game/port";
import { baseModule, type Module, type OwnedModule, type Ship } from "../game/ship";
import { upgradePreview } from "./stats";
import { colors } from "./theme";
import { addButton, addText } from "./ui";

/** The owned modules another copy of `module` would upgrade. */
export const copyTargets = (ship: Ship, module: Module): OwnedModule[] =>
  upgradeTargets(ship, module, runConfig.port.maxUpgrades);

function change(owned: OwnedModule) {
  const before = baseModule(owned);
  const after = baseModule({ ...owned, upgrades: owned.upgrades + 1 });
  return { before, after, changes: upgradePreview(before, after).split("\n").join(" · ") };
}

/** What taking the copy does, to show before it is taken. Nothing when it arrives as a new module. */
export function copyNote(ship: Ship, module: Module): string | undefined {
  const targets = copyTargets(ship, module);
  if (!targets[0]) return undefined;
  if (targets.length > 1) return `Upgrades one of your ${targets.length} copies. You pick which.`;
  const { before, after, changes } = change(targets[0]);
  return `Upgrades your ${before.name}${after.name === before.name ? "" : ` to ${after.name}`}: ${changes}`;
}

function place(ship: Ship, uid: number): string {
  const spot = ship.installed.find((owned) => owned.uid === uid);
  return spot ? `installed at row ${spot.y + 1}, column ${spot.x + 1}` : "packed in cargo";
}

/** Claims at once, unless several copies could take the upgrade: then the player picks one. */
export function claimCopy(scene: Scene, ship: Ship, module: Module, claim: (upgrade?: number) => void): void {
  const targets = copyTargets(ship, module);
  if (targets.length < 2) return claim(targets[0]?.uid);
  const shown: GameObjects.GameObject[] = [];
  const show = <T extends GameObjects.Rectangle | GameObjects.Text | GameObjects.Container>(object: T, depth: number) => {
    shown.push(object.setDepth(depth));
    return object;
  };
  const rows = targets.slice(0, 5);
  const height = 130 + rows.length * 88;
  const top = 360 - height / 2;
  // Covers the screen, so nothing underneath can be clicked.
  const shade = show(scene.add.rectangle(0, 0, 1280, 720, 0x000000, 0.75).setOrigin(0).setInteractive(), 2000);
  const cancel = () => {
    for (const object of shown) object.destroy();
  };
  closesOnEscape(shade, cancel, 2);
  show(scene.add.rectangle(330, top, 620, height, colors.panel).setOrigin(0).setStrokeStyle(1, colors.route), 2001);
  show(addText(scene, 640, top + 26, "Pick which copy to upgrade", 20).setOrigin(0.5), 2002);
  const before = new Set(scene.children.list);
  rows.forEach((owned, index) => {
    const y = top + 52 + index * 88;
    const { before: current, changes } = change(owned);
    addButton(scene, { x: 350, y, width: 580, height: 34 }, `${current.name}, ${place(ship, owned.uid)}`, () => claim(owned.uid));
    addText(scene, 350, y + 40, changes, 13, colors.mutedText).setWordWrapWidth(580);
  });
  addButton(scene, { x: 560, y: top + height - 54, width: 160, height: 36 }, "Cancel", cancel);
  for (const object of scene.children.list.filter((child) => !before.has(child))) {
    show(object as GameObjects.Text, 2002);
  }
}
