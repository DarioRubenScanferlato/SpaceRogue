import { closesOnEscape } from "./escape";
import { itemIcon } from "./itemInspection";
import { placementChanges } from "./boosterLinks";
import { moduleInspection, onDeck, outlineLinks } from "./moduleInspection";
import type { GameObjects, Scene } from "phaser";
import { sellPrice } from "../game/port";
import { Rejected } from "../game/rejected";
import { heldPart, partNames, type PartType } from "../game/parts";
import { drawPowerPanel, powerGlass } from "./powerPanel";
import { applyAction, currentNode, type RunAction, type RunState } from "../game/run";
import { swapSpots, baseModule, canPlace, cellsAt, maxHull, cellsOf, coveredCells, type Rotation } from "../game/ship";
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
  amount?: number;
  page?: number;
  power?: boolean;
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
  const canDrop = !!change && (run.stage.name !== "battle" || run.stage.battle.outcome === "won");
  const glass = !!view.power && (place === "port" || place === "bonus") && currentNode(run).kind !== "shop";
  // drawBackground keeps the sky and yard at -10 and -9. Remember only visible controls,
  // so switching tabs never reveals a hidden tooltip or a dismissed card.
  const hidden: { visible: boolean }[] = [];
  if (glass) for (const part of scene.children.list) {
    if ("depth" in part && typeof part.depth === "number" && part.depth > -9 &&
        "visible" in part && part.visible === true) {
      hidden.push(part as { visible: boolean });
      part.visible = false;
    }
  }
  let parts: GameObjects.GameObject[] = [];
  const shut = () => {
    parts.forEach((part) => part.destroy());
    parts = [];
    for (const part of hidden.splice(0)) part.visible = true;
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
  const shade = scene.add.rectangle(0, 0, viewport.width, viewport.height, glass ? 0x010812 : 0x02070d, glass ? 0.38 : 0.75).setOrigin(0).setInteractive();
  closesOnEscape(shade, leave, 2);
  if (glass) powerGlass(scene, 100, 72, 1080, 600, "panel").setInteractive();
  else scene.add.rectangle(100, 72, 1080, 600, colors.panel).setOrigin(0).setStrokeStyle(2, 0x6893aa).setInteractive();
  addText(scene, 124, 88, ship.design.name, 24);
  const rule = docked ? "Click a module, then a cell to move it or another module to swap." : canDrop
    ? "Modules move only at a port or rest stop." : "View only here.";
  addText(scene, 124, 122, rule, 14, colors.mutedText);
  addButton(scene, { x: 1070, y: 84, width: 92, height: 30 }, "Close", leave);
  if (place !== "victory") {
    const tab = (x: number, text: string, power: boolean) => {
      const current = !!view.power === power;
      addButton(scene, { x, y: 84, width: 156, height: 30 }, text, () => redraw({ power }));
      if (current) scene.add.rectangle(x, 114, 156, 3, colors.route).setOrigin(0);
    };
    tab(690, "Inventory", false);
    tab(854, "Power", true);
  }

  const all = [...ship.installed, ...ship.stowed];
  const chosen = all.find((owned) => owned.uid === view.selected);
  const origin = deckPosition(ship, 130, 190, 7);
  drawGrid(scene, ship, origin.x, origin.y, origin.cell);
  const inspect = moduleInspection(scene, 690, 147, 460, 42);
  const links = scene.add.graphics();
  const changes = addText(scene, 124, 585, "", 14, "#ffe19c").setWordWrapWidth(520)
    .setBackgroundColor("#0b2936").setPadding(6, 3).setVisible(false);
  for (const cell of cellsOf(ship.design.grid)) {
    const here = ship.installed.find((owned) => coveredCells(owned).some((c) => c.x === cell.x && c.y === cell.y));
    const zone = scene.add.zone(origin.x + cell.x * origin.cell, origin.y + cell.y * origin.cell, origin.cell, origin.cell)
      .setOrigin(0).setInteractive({ useHandCursor: !!here || docked });
    if (here) inspect.bind(zone, onDeck(ship, here, origin));
    const held = ship.installed.find((owned) => owned.uid === view.selected);
    if (docked && held && here && here.uid !== held.uid) {
      // Where both would end up if they traded places (T279).
      zone.on("pointerover", () => {
        const spots = swapSpots(ship, held, here);
        links.clear().lineStyle(2, spots ? colors.good : 0xff5a5a);
        const shown = spots ? [held, here].map((part, i) => cellsAt(part.module, spots[i]!.x, spots[i]!.y, spots[i]!.rotation))
          : [coveredCells(held), coveredCells(here)];
        for (const at of shown.flat()) links.strokeRect(origin.x + at.x * origin.cell + 2, origin.y + at.y * origin.cell + 2, origin.cell - 4, origin.cell - 4);
      }).on("pointerout", () => links.clear());
    }
    if (docked && chosen && (!here || here.uid === chosen.uid)) {
      const spot = { ...cell, rotation: view.rotation ?? 0 };
      zone.on("pointerover", () => {
        if (!canPlace(ship, chosen.uid, chosen.module, cell.x, cell.y, spot.rotation)) return;
        const preview = placementChanges(ship, chosen.uid, spot);
        outlineLinks(links, origin, preview.related);
        links.lineStyle(2, colors.good);
        for (const at of cellsAt(chosen.module, cell.x, cell.y, spot.rotation)) {
          links.strokeRect(origin.x + at.x * origin.cell + 2, origin.y + at.y * origin.cell + 2, origin.cell - 4, origin.cell - 4);
        }
        changes.setText(preview.note).setVisible(!!preview.note);
      }).on("pointerout", () => { links.clear(); changes.setVisible(false); });
    }
    if (docked) zone.on("pointerdown", () => {
      if (here && held && here.uid !== held.uid) act({ type: "swapModules", uid: held.uid, other: here.uid });
      else if (here && here.uid !== view.selected) redraw({ selected: here.uid, rotation: here.rotation });
      else if (chosen) {
        const action = { type: "placeModule", uid: chosen.uid, x: cell.x, y: cell.y, rotation: view.rotation ?? 0 } as const;
        act(action);
      }
    });
  }
  if (chosen) {
    addText(scene, 124, 520, `${baseModule(chosen).name} selected. A clicked cell is its top left.`, 15);
    addButton(scene, { x: 124, y: 546, width: 110, height: 26 }, "Rotate",
      () => redraw({ ...view, rotation: (((view.rotation ?? 0) + 1) % 4) as Rotation, message: undefined }));
    if (ship.installed.some((owned) => owned.uid === chosen.uid)) {
      addButton(scene, { x: 244, y: 546, width: 110, height: 26 }, "Pack", () => act({ type: "stowModule", uid: chosen.uid }));
    }
    addText(scene, 370, 550, `Turned ${(view.rotation ?? 0) * 90}°`, 14, colors.mutedText);
    addButton(scene, { x: 464, y: 546, width: 110, height: 26 }, "Let go", () => redraw({ ...view, selected: undefined, rotation: undefined, message: undefined }));
  }
  if (view.message) addText(scene, 124, 590, view.message, 15, "#ffb4b4").setWordWrapWidth(520);

  // Keep the entire inventory reachable even on a heavily stocked ship.
  const entries: ((top: number) => void)[] = [];
  const heading = (text: string) => {
    entries.push(y => addText(scene, 690, y, text.toUpperCase(), 14, "#80d9ee"));
  };
  if (ship.stowed.length) heading("Packed modules");
  for (const owned of ship.stowed) entries.push(line => {
    addText(scene, 690, line, baseModule(owned).name, 15, colors.mutedText);
    if (docked) {
      addButton(scene, { x: 930, y: line, width: 100, height: 22 }, "Install", () => redraw({ selected: owned.uid, rotation: 0 }));
    }
    if (canDrop && place !== "port") discard(1040, line, `module:${owned.uid}`, "Leave", { type: "abandonModule", uid: owned.uid });
  });
  heading("Cargo");
  const battle = run.stage.name === "battle" ? run.stage.battle : undefined;
  const cargo: [string, string, number][] = [
    ["fuel", "Fuel", battle?.fuel ?? run.fuel], ["ammo", "Ammo", battle?.ammo ?? run.ammo], ["droneUnits", "Drone units", battle?.droneUnits ?? run.droneUnits ?? 0],
    ...run.goods.map(({ good, units }): [string, string, number] => [good.id, good.name, units]),
  ];
  if (ship.delivery) {
    const { space, payout } = ship.delivery;
    entries.push(line => addText(scene, 690, line, `${space} sealed crates · +${payout} credits at next shop`, 15, "#ffe19c"));
  }
  const supplies = new Map<string, [string, number]>();
  for (const { id, name } of run.consumables ?? []) supplies.set(id, [name, (supplies.get(id)?.[1] ?? 0) + 1]);
  for (const [id, [name, units]] of supplies) cargo.push([id, name, units]);
  for (const [what, name, units] of cargo) {
    if (!units) continue;
    entries.push(line => {
      addText(scene, 690, line, `${units} × ${name}`, 15, colors.mutedText);
      if (!canDrop) return;
      const key = `cargo:${what}`;
      const select = (amount: number) => redraw({ page: view.page, confirm: key, amount });
      if (view.confirm !== key) {
        if (what === "patch-kit" && place === "travel") {
          addButton(scene, { x: 850, y: line, width: 70, height: 22 }, "Use",
            () => act({ type: "useConsumable", id: what }, { page: view.page }), ship.hull < maxHull(ship), true);
        }
        addButton(scene, { x: 930, y: line, width: 100, height: 22 }, "Dump 1", () => select(1));
        addButton(scene, { x: 1040, y: line, width: 110, height: 22 }, "Dump all", () => select(units));
        return;
      }
      const amount = view.amount ?? 1;
      addButton(scene, { x: 888, y: line, width: 32, height: 22 }, "−", () => select(Math.max(1, amount - 1)), amount > 1);
      addButton(scene, { x: 925, y: line, width: 32, height: 22 }, "+", () => select(Math.min(units, amount + 1)), amount < units);
      addButton(scene, { x: 962, y: line, width: 78, height: 22 }, "Cancel", () => redraw({ page: view.page }));
      addButton(scene, { x: 1045, y: line, width: 105, height: 22 }, `Dump ${amount}?`,
        () => act({ type: "dump", what, units: amount }, { page: view.page }), true, true);
    });
  }
  const fittedParts = (Object.keys(partNames) as PartType[]).flatMap(type => {
    const held = heldPart(ship, type, runConfig.port.stationModules);
    const perk = ship.perks?.find(entry => entry.id === held?.id);
    return held ? [{ title: `${partNames[type]}  ·  ${held.name}`,
      detail: perk?.description ?? "Its module moves and sells like any other. Another part of this type takes both." }] : [];
  });
  if (fittedParts.length) heading("Ship parts    /    One of each type");
  for (const part of fittedParts) entries.push(line => {
    addText(scene, 690, line - 4, part.title, 15);
    addText(scene, 690, line + 15, part.detail, 12, colors.mutedText).setWordWrapWidth(480);
  });
  const tips: GameObjects.Container[] = [];
  heading(ship.items.length ? "Ship mods    /    Hover an icon for details" : "Ship mods    /    None");
  for (const { uid, item } of ship.items) entries.push(line => {
    const below = 155 + entries.length * 42;
    tips.push(itemIcon(scene, item, 709, line + 10, 36, below <= 475 ? 690 : 302,
      below <= 475 ? below : Math.min(484, line - 24), 43));
    addText(scene, 740, line, item.name, 16);
    if (!canDrop) return;
    if (view.confirm === `item:${uid}`) {
      addButton(scene, { x: 930, y: line, width: 100, height: 22 }, "Cancel",
        () => redraw({ ...view, confirm: undefined, message: undefined }));
    }
    if (place === "port") discard(1040, line, `item:${uid}`, `Sell +${sellPrice(item)}`, { type: "sellItem", uid });
    else discard(1040, line, `item:${uid}`, "Discard", { type: "dumpItem", uid });
  });
  if (view.power) {
    drawPowerPanel(scene, run, view.page ?? 0, glass, change && ((uid, energyPerSecond) =>
      act({ type: "planPower", uid, energyPerSecond }, { power: true, page: view.page })),
    page => redraw({ power: true, page }));
  } else {
    const pages = Math.ceil(entries.length / 11);
    const page = Math.min(view.page ?? 0, pages - 1);
    entries.slice(page * 11, page * 11 + 11).forEach((draw, index) => draw(155 + index * 42));
    if (pages > 1) addButton(scene, { x: 930, y: 614, width: 220, height: 28 }, `Next page  ${page + 1} / ${pages}`,
      () => redraw({ page: (page + 1) % pages }));
  }

  parts = scene.children.list.slice(before);
  for (const part of parts) (part as unknown as { setDepth(depth: number): void }).setDepth(40);
  for (const tip of tips) tip.setDepth(43);
  inspect.card.setDepth(42);
  inspect.edge.setDepth(41);
  links.setDepth(42);
  changes.setDepth(42);
  const selected = ship.installed.find(item => item.uid === view.selected);
  if (selected) inspect.show(onDeck(ship, selected, origin), true);
  return shut;
}
