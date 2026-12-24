import { Scene, type GameObjects } from "phaser";
import { defaultRun } from "../content/run";
import { sellPrice, type Bonus, type Offer } from "../game/port";
import { Rejected } from "../game/rejected";
import { applyAction, type RunAction, type RunState } from "../game/run";
import {
  baseModule,
  canPlace,
  cellsAt,
  cellsOf,
  hasRoomFor,
  moduleOnShip,
  nextRotation,
  upgradedModule,
  type Item,
  type Module,
  type OwnedModule,
  type Rotation,
  type Ship,
} from "../game/ship";
import { drawShipStatus } from "./shipStatus";
import { drawGrid } from "./shipView";
import { describeEffect, moduleNotes, moduleStats } from "./stats";
import { colors, moduleStyles } from "./theme";
import { addButton, addShape, addStatBars, addText } from "./ui";

const gridArea = { x: 24, y: 96, cell: 40 };
const shopLeft = 450;
const columns = [0, 1, 2].map((index) => shopLeft + index * 272);
const columnWidth = 262;

interface PortData {
  run: RunState;
  selected?: number;
  /** The turn the selected module will be placed with. */
  rotation?: Rotation;
  message?: string;
}

/** The space port: the free bonus, then the shop and the ship's grid. */
export class PortScene extends Scene {
  private view!: PortData;
  private ghost!: GameObjects.Graphics;

  constructor() {
    super("port");
  }

  init(data: PortData): void {
    this.view = { run: data.run, selected: data.selected, rotation: data.rotation, message: data.message };
  }

  create(): void {
    const { stage } = this.view.run;
    if (stage.name !== "bonus" && stage.name !== "port") throw new Error("The ship isn't docked");

    addText(this, 24, 18, "Space port", 26);
    drawShipStatus(this, this.view.run, 220);
    this.drawShip(stage.ship);
    if (stage.name === "bonus") {
      this.drawBonuses(stage.bonuses);
    } else {
      this.drawShop(stage);
    }
    if (this.view.message) addText(this, shopLeft, 694, this.view.message, 16, "#ffb4b4");
    this.ghost = this.add.graphics();
    this.input.keyboard?.on("keydown-R", () => this.turn());
  }

  /** Applies an action and redraws. A rejected action only shows why. */
  private act(action: RunAction, view: Partial<PortData> = {}): void {
    let run: RunState;
    try {
      run = applyAction(defaultRun, this.view.run, action);
    } catch (error) {
      if (!(error instanceof Rejected)) throw error;
      this.show({ message: error.message });
      return;
    }
    if (run.stage.name === "travel") {
      this.scene.start("map", { run });
      return;
    }
    this.show({ run, message: undefined, ...view });
  }

  private allowed(action: RunAction): boolean {
    try {
      applyAction(defaultRun, this.view.run, action);
      return true;
    } catch (error) {
      if (!(error instanceof Rejected)) throw error;
      return false;
    }
  }

  private show(changes: Partial<PortData>): void {
    this.scene.restart({ ...this.view, message: undefined, ...changes });
  }

  private select(owned: OwnedModule): void {
    this.show({ selected: owned.uid, rotation: "rotation" in owned ? (owned.rotation as Rotation) : 0 });
  }

  /** Turns the selected module, in place when there is room. */
  private turn(): void {
    const { stage } = this.view.run;
    if (stage.name !== "port") return;
    const { selected } = this.view;
    const rotation = nextRotation(this.view.rotation ?? 0);
    const installed = stage.ship.installed.find(({ uid }) => uid === selected);
    if (installed) {
      const { x, y, uid } = installed;
      const action: RunAction = { type: "placeModule", uid, x, y, rotation };
      if (this.allowed(action)) {
        this.act(action, { rotation });
      } else {
        this.show({ rotation, message: "No room to turn it here. Click a cell to place it turned." });
      }
    } else if (selected !== undefined) {
      this.show({ rotation });
    }
  }

  private drawShip(ship: Ship): void {
    const { run, selected } = this.view;
    const editable = run.stage.name === "port";
    const { x, y, cell } = gridArea;
    drawGrid(this, ship, x, y, cell, selected);

    const chosen = [...ship.installed, ...ship.stowed].find(({ uid }) => uid === selected);
    for (const at of cellsOf(ship.design.grid)) {
      const zone = this.add
        .zone(x + at.x * cell, y + at.y * cell, cell, cell)
        .setOrigin(0)
        .setInteractive({ useHandCursor: editable });
      if (!editable) continue;
      const occupant = ship.installed.find((installed) =>
        cellsAt(installed.module, installed.x, installed.y, installed.rotation).some(
          (covered) => covered.x === at.x && covered.y === at.y,
        ),
      );
      // Clicking a cell picks up its module. Any other cell places the selected one there.
      if (occupant && occupant.uid !== selected) {
        zone.on("pointerdown", () => this.select(occupant));
      } else if (chosen) {
        const rotation = this.view.rotation ?? 0;
        const anchor = cellsAt(chosen.module, 0, 0, rotation)[0] ?? { x: 0, y: 0 };
        const spot = { x: at.x - anchor.x, y: at.y - anchor.y };
        zone.on("pointerover", () => this.drawGhost(ship, chosen, spot, rotation));
        zone.on("pointerout", () => this.ghost.clear());
        zone.on("pointerdown", () =>
          this.act({ type: "placeModule", uid: chosen.uid, ...spot, rotation }, { rotation }),
        );
      }
    }

    this.drawStowed(ship, editable);
    this.drawSelected(ship, chosen, editable);
  }

  private drawGhost(ship: Ship, owned: OwnedModule, spot: { x: number; y: number }, rotation: Rotation): void {
    const { x, y, cell } = gridArea;
    const fits = canPlace(ship, owned.uid, owned.module, spot.x, spot.y, rotation);
    this.ghost.clear().lineStyle(3, fits ? colors.good : 0xff5a5a);
    for (const at of cellsAt(owned.module, spot.x, spot.y, rotation)) {
      this.ghost.strokeRect(x + at.x * cell + 4, y + at.y * cell + 4, cell - 8, cell - 8);
    }
  }

  private drawStowed(ship: Ship, editable: boolean): void {
    addText(this, 24, 266, ship.stowed.length ? "Removed modules" : "No removed modules", 14, colors.mutedText);
    ship.stowed.forEach((owned, index) => {
      const area = { x: 24 + (index % 3) * 134, y: 288 + Math.floor(index / 3) * 30, width: 128, height: 26 };
      const label = owned.uid === this.view.selected ? `> ${owned.module.name}` : owned.module.name;
      addButton(this, area, label, () => editable && this.select(owned), editable);
    });
  }

  private drawSelected(ship: Ship, chosen: OwnedModule | undefined, editable: boolean): void {
    const top = 362;
    this.add.rectangle(16, top - 8, 418, 352, colors.panel).setOrigin(0).setDepth(-1);
    if (!chosen) {
      const hint = editable
        ? "Click a module to see its numbers, move it, turn it, sell it or upgrade it."
        : "Take your free bonus to start shopping.";
      addText(this, 28, top, hint, 15, colors.mutedText).setWordWrapWidth(390);
      return;
    }
    const { run } = this.view;
    const style = moduleStyles[chosen.module.type];
    const name = chosen.upgraded ? `${chosen.module.name} (upgraded)` : chosen.module.name;
    addText(this, 28, top, name, 19);
    addText(this, 28, top + 26, style.label, 14, colors.mutedText);
    addShape(this, 340, top + 4, chosen.module, 18, this.view.rotation);

    const current = moduleOnShip(ship, chosen);
    const after = chosen.upgraded
      ? undefined
      : moduleOnShip(ship, { ...chosen, upgraded: true });
    let y = addStatBars(this, 28, top + 62, 394, moduleStats(current), after && moduleStats(after));
    const notes = moduleNotes(baseModule(chosen));
    const upgradeNotes = chosen.upgraded ? "" : moduleNotes(upgradedModule(chosen.module));
    const shown = upgradeNotes !== notes && upgradeNotes ? `${notes}. Upgraded: ${upgradeNotes}` : notes;
    if (shown) addText(this, 28, y + 4, shown, 13, colors.mutedText).setWordWrapWidth(394);

    if (!editable || run.stage.name !== "port") return;
    y = 616;
    const installed = ship.installed.some(({ uid }) => uid === chosen.uid);
    const stow: RunAction = { type: "stowModule", uid: chosen.uid };
    const upgrade: RunAction = { type: "upgradeModule", uid: chosen.uid };
    const price = run.stage.freeUpgrades > 0 ? "free" : `${defaultRun.port.prices.upgrade}`;
    addButton(this, { x: 28, y, width: 190, height: 32 }, "Turn (R)", () => this.turn());
    addButton(this, { x: 232, y, width: 190, height: 32 }, "Remove", () => this.act(stow), installed && this.allowed(stow));
    addButton(
      this,
      { x: 28, y: y + 40, width: 190, height: 32 },
      chosen.upgraded ? "Upgraded" : `Upgrade (${price})`,
      () => this.act(upgrade),
      this.allowed(upgrade),
    );
    const sell: RunAction = { type: "sellModule", uid: chosen.uid };
    addButton(
      this,
      { x: 232, y: y + 40, width: 190, height: 32 },
      `Sell (+${sellPrice(chosen.module)})`,
      () => this.act(sell, { selected: undefined }),
      this.allowed(sell),
    );
  }

  private drawBonuses(bonuses: Bonus[]): void {
    addText(this, shopLeft, 80, "Choose one free bonus", 22);
    bonuses.forEach((bonus, index) => {
      const x = columns[index] ?? shopLeft;
      const take: RunAction = { type: "takeBonus", index };
      this.add.rectangle(x, 118, columnWidth, 330, colors.panel).setOrigin(0);
      if (bonus.kind === "module") {
        this.drawModule(x, 130, bonus.module);
      } else {
        const { title, detail } = describeBonus(bonus);
        addText(this, x + 12, 130, title, 19);
        addText(this, x + 12, 166, detail, 15, colors.mutedText).setWordWrapWidth(columnWidth - 24);
      }
      addButton(this, { x: x + 12, y: 404, width: columnWidth - 24, height: 34 }, "Take this", () => this.act(take));
    });
  }

  private drawShop(stage: Extract<RunState["stage"], { name: "port" }>): void {
    const { ship, shop, freeUpgrades } = stage;
    addText(this, shopLeft, 72, "Modules", 17);
    shop.modules.forEach((offer, index) => {
      const x = columns[index] ?? shopLeft;
      const buy: RunAction = { type: "buyModule", index };
      this.add.rectangle(x, 96, columnWidth, 286, colors.panel).setOrigin(0);
      this.drawModule(x, 102, offer.goods);
      if (!offer.bought && !hasRoomFor(ship, offer.goods)) {
        addText(this, x + 12, 326, "No free space for it now", 13, "#ffb4b4");
      }
      addButton(this, { x: x + 12, y: 344, width: columnWidth - 24, height: 30 }, priceLabel(offer), () => this.act(buy), this.allowed(buy));
    });

    addText(this, shopLeft, 392, "Items", 17);
    shop.items.forEach((offer, index) => {
      const x = columns[index] ?? shopLeft;
      const buy: RunAction = { type: "buyItem", index };
      this.add.rectangle(x, 416, columnWidth, 126, colors.panel).setOrigin(0);
      this.drawItem(x, 422, offer.goods);
      addButton(this, { x: x + 12, y: 506, width: columnWidth - 24, height: 30 }, priceLabel(offer), () => this.act(buy), this.allowed(buy));
    });

    this.drawOwnedItems(ship);
    this.drawSupplies();

    if (freeUpgrades > 0) addText(this, shopLeft + 90, 72, "You have a free upgrade: select a module.", 15, "#9be8b0");
    addButton(this, { x: 1086, y: 646, width: 170, height: 40 }, "Leave the port", () => this.act({ type: "undock" }), this.allowed({ type: "undock" }));
  }

  private drawModule(x: number, y: number, module: Module): void {
    addText(this, x + 12, y, module.name, 17);
    addText(this, x + 12, y + 24, moduleStyles[module.type].label, 13, colors.mutedText);
    addShape(this, x + columnWidth - 70, y + 4, module, 14);
    const bottom = addStatBars(this, x + 12, y + 66, columnWidth - 24, moduleStats(module));
    const notes = moduleNotes(module);
    if (notes) addText(this, x + 12, bottom + 6, notes, 13).setWordWrapWidth(columnWidth - 24);
  }

  private drawItem(x: number, y: number, item: Item): void {
    addText(this, x + 12, y, item.name, 16);
    addText(this, x + 12, y + 24, item.effects.map(describeEffect).join(". "), 12, colors.mutedText).setWordWrapWidth(
      columnWidth - 24,
    );
  }

  private drawOwnedItems(ship: Ship): void {
    addText(this, shopLeft, 552, ship.items.length ? "Your items (click to sell)" : "You own no items", 14, colors.mutedText);
    ship.items.forEach(({ uid, item }, index) => {
      const area = { x: shopLeft + (index % 4) * 203, y: 574 + Math.floor(index / 4) * 30, width: 196, height: 26 };
      const sell: RunAction = { type: "sellItem", uid };
      addButton(this, area, `${item.name} +${sellPrice(item)}`, () => this.act(sell), this.allowed(sell));
    });
  }

  private drawSupplies(): void {
    const { prices } = defaultRun.port;
    const y = 646;
    (["fuel", "ammo"] as const).forEach((resource, index) => {
      const x = shopLeft + index * 220;
      const name = resource === "fuel" ? "Fuel" : "Ammo";
      addText(this, x, y - 2, name, 16);
      addText(this, x, y + 20, `${prices[resource]} each`, 12, colors.mutedText);
      [1, 5].forEach((amount, at) => {
        const buy: RunAction = { type: "buySupplies", resource, amount };
        addButton(this, { x: x + 58 + at * 64, y, width: 58, height: 40 }, `+${amount}`, () => this.act(buy), this.allowed(buy));
      });
    });
    const reroll: RunAction = { type: "reroll" };
    addButton(this, { x: shopLeft + 450, y, width: 150, height: 40 }, `Re-roll (${prices.reroll})`, () => this.act(reroll), this.allowed(reroll));
  }
}

function priceLabel(offer: Offer<unknown>): string {
  if (offer.bought) return "Sold";
  return offer.discounted ? `Buy: ${offer.price} (25% off)` : `Buy: ${offer.price}`;
}

function describeBonus(bonus: Exclude<Bonus, { kind: "module" }>): { title: string; detail: string } {
  switch (bonus.kind) {
    case "item":
      return { title: `Item: ${bonus.item.name}`, detail: bonus.item.effects.map(describeEffect).join(". ") };
    case "upgrade":
      return { title: "Free upgrade", detail: "Upgrade one module at no cost, before you leave the port." };
    case "credits":
      return { title: "Credits", detail: `+${bonus.amount} credits to spend.` };
    case "maxHull":
      return { title: "Reinforced hull", detail: `+${bonus.amount} maximum hull for the whole run.` };
  }
}
