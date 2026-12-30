import { hint, tutorial, tutorialSeed } from "./tutorial";
import { renderScale } from "./theme";
import { itemIcon } from "./itemInspection";
import { moduleInspection, onDeck } from "./moduleInspection";
import { describeEffect } from "./stats";
import { Scene, type GameObjects } from "phaser";
import { runConfig } from "./runConfig";
import { applyAction, createRun, type RunState } from "../game/run";
import type { Ship } from "../game/ship";
import { drawShipStatus } from "./shipStatus";
import { hullTexture } from "./art/textures";
import { deckPosition, drawGrid, reservationLabel } from "./shipView";
import { shipComparison } from "./shipComparison";
import { colors, mono, viewport } from "./theme";
import { addDescription, addBar, addText, scope } from "./ui";

const card = { width: 390, height: 564, gap: 25, top: 140 };


/** Starts a run and offers the starting ships. Picking one docks at the space port. */
export class ShipSelectScene extends Scene {
  private run!: RunState;
  private showStatus!: (next: RunState, preview?: boolean) => void;

  constructor() {
    super("shipSelect");
  }

  create(): void {
    this.cameras.main.setOrigin(0, 0).setZoom(renderScale);
    // A fresh run replaces every generated hull in the shared texture cache.
    for (const key of this.textures.getTextureKeys()) {
      if (key.startsWith("hull:ship-") || key.startsWith("fitted:") || key.startsWith("enemy:")) this.textures.remove(key);
    }
    if (tutorial.step !== "pick") tutorial.step = undefined;
    this.run = createRun(runConfig, tutorial.step ? tutorialSeed : Date.now());
    const { stage } = this.run;
    if (stage.name !== "pickShip") throw new Error("A new run starts by picking a ship");

    this.showStatus = drawShipStatus(this, this.run);
    addText(this, viewport.width / 2, 86, "Choose your ship", 34).setOrigin(0.5);
    addDescription(this, viewport.width / 2, 118, `Act 1   •   ${runConfig.boss.name}   /   Shielded artillery, then Overheat at half hull`, 16, colors.mutedText)
      .setOrigin(0.5);

    if (tutorial.step) hint(this, 26, 82, "↓ Pick a ship. Try Dove of Ashes",
      "Hover a ship to see its deck. Hull absorbs damage. Free cells give you space for new equipment.");

    const left = (viewport.width - 3 * card.width - 2 * card.gap) / 2;
    const offers = stage.offers.map(shipComparison);
    const markers: GameObjects.Text[][] = [];
    const compare = (selected?: number) => {
      markers.forEach((row, i) => row.forEach((marker, stat) => {
        if (selected === undefined || selected === i) {
          marker.setText("");
          return;
        }
        const difference = offers[i]!.stats[stat]!.value - offers[selected]!.stats[stat]!.value;
        marker.setText(difference > 0 ? "▲" : difference < 0 ? "▼" : "=")
          .setColor(difference > 0 ? "#70e7ad" : difference < 0 ? "#ff9789" : colors.mutedText);
      }));
    };
    stage.offers.forEach((ship, index) => {
      const x = left + index * (card.width + card.gap);
      this.drawCard(ship, x, active => compare(active ? index : undefined));
      const offer = offers[index]!;
      markers.push(offer.stats.map(({ label, value, color }, j) => {
        const y = card.top + 270 + j * 29;
        const max = Math.max(1, ...offers.map(item => item.stats[j]!.value));
        addText(this, x + 24, y, label, 15);
        addBar(this, { x: x + 152, y: y + 5, width: 140, height: 9 }, max, [{ value, color }]);
        addText(this, x + 338, y, String(value), 16).setOrigin(1, 0);
        return addText(this, x + 352, y, "", 15);
      }));
      offer.equipment.forEach(([name, detail], j) => {
        const y = card.top + 400 + j * 33;
        addText(this, x + 24, y, name!, 15);
        addDescription(this, x + card.width - 24, y, detail!, 14, colors.mutedText).setOrigin(1, 0);
      });
    });
  }

  /** The run as it would be with this ship. */
  private picked(ship: Ship): RunState {
    return applyAction(runConfig, this.run, { type: "pickShip", designId: ship.design.id });
  }

  private pick(ship: Ship): void {
    if (tutorial.step) tutorial.step = "equip";
    this.scene.start("port", { run: this.picked(ship) });
  }

  private drawCard(ship: Ship, x: number, compare: (active: boolean) => void): void {
    const y = card.top;
    const background = this.add
      .rectangle(x, y, card.width, card.height, colors.panel)
      .setOrigin(0)
      .setStrokeStyle(2, colors.connection)
      .setInteractive({ useHandCursor: true });
    const preview = () => {
      exterior.setVisible(false);
      compare(true);
      background.setStrokeStyle(3, colors.route);
      this.showStatus(this.picked(ship), true);
    };
    background.on("pointerover", preview);
    const leave = () => {
      if (!inspect.pinned) exterior.setVisible(true);
      compare(false);
      background.setStrokeStyle(2, colors.connection);
      this.showStatus(this.run);
    };
    background.on("pointerout", leave);
    background.on("pointerdown", () => this.pick(ship));

    scope(this, x + 12, y + 71, card.width - 24, 188);
    const inner = { x: x + 20, width: card.width - 40 };
    const title = addText(this, inner.x, y + 14, ship.design.name, 26);
    if (title.width > inner.width) title.setFontSize(Math.floor(26 * inner.width / title.width));
    addText(this, inner.x, y + 48, ship.design.description, 15, colors.mutedText);
    const left = x + 43, top = y + 68;
    const deck = deckPosition(ship, left, top, 4);
    drawGrid(this, ship, deck.x, deck.y, deck.cell);
    const exterior = this.add.image(left, top, hullTexture(this, ship.design)).setOrigin(0).setScale(4);
    const inspect = moduleInspection(this, x + 12, 405, card.width - 24);
    for (const item of ship.installed) {
      const subject = onDeck(ship, item, deck);
      for (const cell of subject.cells) {
        const zone = this.add.zone(deck.x + cell.x * deck.cell, deck.y + cell.y * deck.cell, deck.cell, deck.cell)
          .setOrigin(0).setInteractive().on("pointerover", preview).on("pointerout", leave);
        inspect.bind(zone, subject);
      }
    }
    this.input.on("pointerdown", (pointer: { worldX: number; worldY: number }) => {
      if (!inspect.pinned && (pointer.worldX < x || pointer.worldX > x + card.width || pointer.worldY < y || pointer.worldY > y + card.height)) exterior.setVisible(true);
    });
    addText(this, x + card.width - 18, y + 49, "Hover for deck", 13, "#8cc9da").setOrigin(1, 0);
    if (ship.design.reserved) {
      addText(this, x + card.width / 2, y + 389, "Reserved   " + reservationLabel(ship), 14, "#ffd76a").setOrigin(0.5);
    }
    const owned = ship.items[0];
    if (owned) {
      itemIcon(this, owned.item, x + 36, y + 505, 34, x + 11, y + 310);
      addText(this, x + 62, y + 488, `Ship mod · ${owned.item.name}`, 14, "#8fe0b4");
      addDescription(this, x + 62, y + 506, owned.item.effects.map(describeEffect).join(". "), 11, colors.mutedText)
        .setWordWrapWidth(card.width - 72);
    }
    addText(this, x + card.width / 2, y + card.height - 24, "PICK THIS SHIP   ▶", 14)
      .setFontFamily(mono).setColor("#21120a")
      .setOrigin(0.5)
      .setBackgroundColor("#ffb03a")
      .setPadding(22, 6);
  }
}
