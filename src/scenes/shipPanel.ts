import { moduleInspection, onDeck } from "./moduleInspection";
import type { GameObjects, Scene } from "phaser";
import { Rejected } from "../game/rejected";
import { applyAction, type RunAction, type RunState } from "../game/run";
import { cellsOf, coveredCells, type Rotation } from "../game/ship";
import { runConfig } from "./runConfig";
import { deckPosition, drawGrid } from "./shipView";
import { colors, viewport } from "./theme";
import { addButton, addText } from "./ui";

/** What the pinned panel keeps between redraws. */
export interface PanelView {
  /** The module picked to move, installed or packed. */
  selected?: number;
  rotation?: Rotation;
  message?: string;
  /** The thing a second click will throw away for good. */
  confirm?: string;
}

/**
 * The ship, held open: modules on the deck, packed modules, cargo and items. Modules move only at a
 * port or rest stop; cargo and items can be thrown away anywhere but in a fight (D48). Without
 * `change` it only shows.
 */
export function openShipPanel(
  scene: Scene,
  run: RunState,
  view: PanelView,
  change: ((next: RunState, view: PanelView) => void) | undefined,
  close: () => void,
): () => void {
  if (run.stage.name === "pickShip") return () => {};
  const { ship, name: place } = { ship: run.stage.ship, name: run.stage.name };
  const before = scene.children.list.length;
  const docked = !!change && (place === "port" || place === "rest");
  const canDrop = !!change && place !== "battle" && place !== "bonus";
  let parts: GameObjects.GameObject[] = [];
  const shut = () => {
    scene.input.keyboard?.off("keydown-ESC", leave);
    parts.forEach((part) => part.destroy());
    parts = [];
  };
  const leave = () => {
    shut();
    close();
  };
  const redraw = (next: PanelView) => {
    shut();
    openShipPanel(scene, run, next, change, close);
  };
  const act = (action: RunAction, after: PanelView = {}) => {
    try {
      const next = applyAction(runConfig, run, action);
      shut();
      change!(next, after);
    } catch (error) {
      if (!(error instanceof Rejected)) throw error;
      redraw({ ...view, confirm: undefined, message: error.message });
    }
  };
  /** A button for something that can't be undone: the first click only asks. */
  const discard = (x: number, y: number, key: string, label: string, action: RunAction) => {
    const asked = view.confirm === key;
    addButton(scene, { x, y, width: 110, height: 22 }, asked ? "Sure?" : label,
      () => (asked ? act(action) : redraw({ ...view, confirm: key, message: "This can't be undone" })), true, asked);
  };

  // Everything behind is out of reach while the panel is open.
  scene.add.rectangle(0, 0, viewport.width, viewport.height, 0x02070d, 0.75).setOrigin(0).setInteractive();
  scene.add.rectangle(100, 72, 1080, 600, colors.panel).setOrigin(0).setStrokeStyle(2, 0x6893aa).setInteractive();
  addText(scene, 124, 88, ship.design.name, 24);
  const rule = docked ? "Click a module, then a cell to move it." : canDrop
    ? "Modules move only at a port or rest stop." : "View only here.";
  addText(scene, 124, 122, rule, 14, colors.mutedText);
  addButton(scene, { x: 1070, y: 84, width: 92, height: 30 }, "Close", leave);
  scene.input.keyboard?.on("keydown-ESC", leave);

  const all = [...ship.installed, ...ship.stowed];
  const chosen = all.find((owned) => owned.uid === view.selected);
  const deck = ship.design.deck!;
  const scale = 7;
  const at = deckPosition(ship, 130, 190, scale);
  const origin = deck ? at : { x: 180, y: 220, cell: 40 };
  drawGrid(scene, ship, origin.x, origin.y, origin.cell);
  const inspect = moduleInspection(scene, 690, 147, 460, 42);
  for (const cell of cellsOf(ship.design.grid)) {
    const here = ship.installed.find((owned) => coveredCells(owned).some((c) => c.x === cell.x && c.y === cell.y));
    const zone = scene.add.zone(origin.x + cell.x * origin.cell, origin.y + cell.y * origin.cell, origin.cell, origin.cell)
      .setOrigin(0).setInteractive({ useHandCursor: !!here || docked });
    if (here) inspect.bind(zone, onDeck(ship, here, origin));
    if (docked) zone.on("pointerdown", () => {
      if (here && here.uid !== view.selected) redraw({ selected: here.uid, rotation: here.rotation });
      else if (chosen) {
        const action = { type: "placeModule", uid: chosen.uid, x: cell.x, y: cell.y, rotation: view.rotation ?? 0 } as const;
        act(action);
      }
    });
  }
  if (chosen) {
    addText(scene, 124, 520, `${chosen.module.name} selected. The clicked cell is its top left.`, 15);
    addButton(scene, { x: 124, y: 546, width: 110, height: 26 }, "Rotate",
      () => redraw({ ...view, rotation: (((view.rotation ?? 0) + 1) % 4) as Rotation, message: undefined }));
    if (ship.installed.some((owned) => owned.uid === chosen.uid)) {
      addButton(scene, { x: 244, y: 546, width: 110, height: 26 }, "Pack", () => act({ type: "stowModule", uid: chosen.uid }));
    }
    addText(scene, 370, 550, `Turned ${(view.rotation ?? 0) * 90}°`, 14, colors.mutedText);
  }
  if (view.message) addText(scene, 124, 590, view.message, 15, "#ffb4b4").setWordWrapWidth(520);

  let y = 150;
  const heading = (text: string) => {
    addText(scene, 690, y, text, 16);
    y += 28;
  };
  const row = (text: string) => {
    addText(scene, 690, y + 2, text, 15, colors.mutedText);
    y += 28;
    return y - 28;
  };
  if (ship.stowed.length) heading("Packed modules");
  for (const owned of ship.stowed) {
    const line = row(owned.module.name);
    if (docked) {
      addButton(scene, { x: 930, y: line, width: 100, height: 22 }, "Install", () => redraw({ selected: owned.uid, rotation: 0 }));
    }
    if (canDrop) discard(1040, line, `module:${owned.uid}`, "Leave", { type: "abandonModule", uid: owned.uid });
  }
  heading("Cargo");
  const cargo: [string, string, number][] = [
    ["fuel", "Fuel", run.fuel], ["ammo", "Ammo", run.ammo], ["droneUnits", "Drone units", run.droneUnits ?? 0],
    ...run.goods.map(({ good, units }): [string, string, number] => [good.id, good.name, units]),
  ];
  const supplies = new Map<string, [string, number]>();
  for (const { id, name } of run.consumables ?? []) supplies.set(id, [name, (supplies.get(id)?.[1] ?? 0) + 1]);
  for (const [id, [name, units]] of supplies) cargo.push([id, name, units]);
  for (const [what, name, units] of cargo) {
    if (!units) continue;
    const line = row(`${units} × ${name}`);
    if (!canDrop) continue;
    discard(930, line, `one:${what}`, "Dump 1", { type: "dump", what, units: 1 });
    discard(1040, line, `all:${what}`, "Dump all", { type: "dump", what, units });
  }
  heading("Items");
  if (!ship.items.length) row("None");
  for (const { uid, item } of ship.items) {
    const line = row(item.name);
    if (canDrop) discard(1040, line, `item:${uid}`, "Discard", { type: "dumpItem", uid });
  }

  parts = scene.children.list.slice(before);
  for (const part of parts) (part as unknown as { setDepth(depth: number): void }).setDepth(40);
  inspect.card.setDepth(42);
  inspect.edge.setDepth(41);
  const selected = ship.installed.find(item => item.uid === view.selected);
  if (selected) inspect.show(onDeck(ship, selected, origin), true);
  return shut;
}
