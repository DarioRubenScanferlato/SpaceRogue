import { moduleInspection, onDeck, outline } from "./moduleInspection";
import { Scene, type GameObjects } from "phaser";
import { weaponStrip } from "./weaponReadout";
import { runConfig } from "./runConfig";
import { powerUp } from "../game/battle";
import { blueprintCost, purchaseDestination, salePrice, sellPrice, type Bonus, type Offer } from "../game/port";
import { Rejected } from "../game/rejected";
import type { RestStage } from "../game/rest";
import { applyAction, currentNode, type RunAction, type RunState } from "../game/run";
import {
  ammoSize, baseModule, canUpgrade, cargoRoom, droneUnitSize,
  canPlace,
  cellsAt,
  cellsOf,
  extensionSpots,
  moduleOnShip,
  needsReactor,
  nextRotation,
  openCargo,
  stowedCargo,
  type Consumable,
  type Module,
  type OwnedModule,
  type Rotation,
  type Ship,
} from "../game/ship";
import { drawShipStatus } from "./shipStatus";
import { drawBackground, goodTexture, instrumentTexture, moduleTexture, itemTexture } from "./art/textures";
import { deckPosition, drawGrid, reservationLabel } from "./shipView";
import { cellPixels } from "./art/modules";
import { generatedNozzles } from "./art/generatedShip";
import { fly, type Flight } from "./flight";
import { describeEffect, moduleNotes, moduleStats } from "./stats";
import { colors, moduleStyles } from "./theme";
import { addButton, addShape, addStatBars, addText } from "./ui";

const gridArea = { x: 56, y: 96, cell: 32 };
const shopLeft = 580;
const columns = [0, 1, 2].map((index) => shopLeft + index * 228);
const columnWidth = 220;

interface PortData {
  run: RunState;
  selected?: number;
  /** The turn the selected module will be placed with. */
  rotation?: Rotation;
  message?: string;
  pinnedOffer?: number;
  packedPage?: number;
  inventoryPage?: number;
  tab?: "outfit" | "cargo";
  /** The player has been told there is no weapon aboard. */
  warned?: boolean;
  /** The module the player is being asked to confirm leaving behind. */
  abandoning?: number;
}

/** Wherever the ship is docked: the space port, a shop on the map or a rest stop. */
export class PortScene extends Scene {
  private view!: PortData;
  private ghost!: GameObjects.Graphics;
  /** Where the grid is drawn. It shrinks and makes a margin while cells are being added. */
  private modules!: ReturnType<typeof moduleInspection>;
  private inspector?: GameObjects.Text;
  private grid = { ...gridArea };

  constructor() {
    super("port");
  }

  init(data: PortData): void {
    this.inspector = undefined;
    this.view = {
      run: data.run,
      selected: data.selected,
      rotation: data.rotation,
      message: data.message,
      tab: data.tab,
      pinnedOffer: data.pinnedOffer,
      packedPage: data.packedPage,
      inventoryPage: data.inventoryPage,
      warned: data.warned,
      abandoning: data.abandoning,
    };
  }

  create(): void {
    this.input.enabled = true;
    const { stage } = this.view.run;
    if (stage.name !== "bonus" && stage.name !== "port" && stage.name !== "rest") throw new Error("The ship isn't docked");
    const kind = currentNode(this.view.run).kind;
    const title = stage.name === "rest" ? "Rest stop" : kind === "shop" ? "Shop" : "Space port";

    if (stage.name !== "rest") drawBackground(this, kind === "shop" ? "shop" : "port", this.view.run);
    addText(this, 24, 18, title, 26);
    drawShipStatus(this, this.view.run, (run) => this.show({ run }));
    this.fitGrid(stage.ship, stage.name === "port" ? stage.freeCells : 0);
    this.modules = moduleInspection(this, 16, 354, 418, 22, this.view.selected !== undefined);
    this.drawShip(stage.ship);
    if (stage.name === "bonus") {
      this.drawBonuses(stage.bonuses);
    } else if (stage.name === "rest") {
      this.drawRest(stage);
    } else {
      this.drawShop(stage, kind === "shop" ? "Leave the shop" : "Leave the port");
    }
    if (this.view.message) addText(this, shopLeft, 694, this.view.message, 16, "#ffb4b4");
    this.ghost = this.add.graphics();
    this.input.keyboard?.on("keydown-R", () => this.turn());
  }

  /** Applies an action and redraws. A rejected action only shows why. */
  private act(action: RunAction, view: Partial<PortData> = {}): void {
    let run: RunState;
    try {
      run = applyAction(runConfig, this.view.run, action);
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
      applyAction(runConfig, this.view.run, action);
      return true;
    } catch (error) {
      if (!(error instanceof Rejected)) throw error;
      return false;
    }
  }

  private show(changes: Partial<PortData>): void {
    this.scene.restart({ ...this.view, pinnedOffer: undefined, message: undefined, abandoning: undefined, ...changes });
  }

  private select(owned: OwnedModule): void {
    this.show({ selected: owned.uid, rotation: "rotation" in owned ? (owned.rotation as Rotation) : 0 });
  }

  /** Turns the selected module, in place when there is room. */
  private turn(): void {
    const { stage } = this.view.run;
    if (stage.name !== "port" && stage.name !== "rest") return;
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
    const editable = run.stage.name === "port" || run.stage.name === "rest";
    const { x, y, cell } = this.grid;
    drawGrid(this, ship, x, y, cell, reactorTags(ship));
    const adding = run.stage.name === "port" && run.stage.freeCells > 0;
    if (adding) this.drawSpots(ship);
    if (ship.design.reserved) {
      addText(this, 24, 328, "Reserved   " + reservationLabel(ship), 15, "#ffd76a").setBackgroundColor("#071b26").setPadding(6, 2);
    }

    const chosen = [...ship.installed, ...ship.stowed].find(({ uid }) => uid === selected);
    for (const at of cellsOf(ship.design.grid)) {
      const zone = this.add
        .zone(x + at.x * cell, y + at.y * cell, cell, cell)
        .setOrigin(0)
        .setInteractive({ useHandCursor: editable });
      const occupant = ship.installed.find((installed) =>
        cellsAt(installed.module, installed.x, installed.y, installed.rotation).some(
          (covered) => covered.x === at.x && covered.y === at.y,
        ),
      );
      if (occupant) this.modules.bind(zone, onDeck(ship, occupant, this.grid));
      if (!editable) continue;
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
    if (chosen) {
      // The selection panel already shows effective stats and the next upgrade.
      const here = ship.installed.find(i => i.uid === chosen.uid);
      if (here) outline(this.add.graphics().setDepth(2), onDeck(ship, here, this.grid));
      this.input.on("pointerdown", (pointer: { x: number; y: number }, over: GameObjects.GameObject[]) => {
        if (over.length || (pointer.x >= 16 && pointer.x <= 434 && pointer.y >= 354 && pointer.y <= 706)) return;
        this.show({ selected: undefined, rotation: undefined });
      });
    }
  }

  /** Sizes the grid to the room there is, above the removed modules. */
  private fitGrid(ship: Ship, freeCells: number): void {
    if (ship.design.deck) {
      this.grid = deckPosition(ship, 66, 62, 6);
      return;
    }
    const margin = freeCells > 0 ? 2 : 0;
    const rows = ship.design.grid.length + margin;
    const columns = Math.max(...ship.design.grid.map((row) => row.length)) + margin;
    const cell = Math.floor(Math.min(gridArea.cell, 168 / rows, 400 / columns));
    const inset = margin ? cell : 0;
    this.grid = { x: gridArea.x + inset, y: gridArea.y + inset, cell };
  }

  /** Where the grid extension's cells can go. */
  private drawSpots(ship: Ship): void {
    const { x, y, cell } = this.grid;
    const outlines = this.add.graphics().lineStyle(2, colors.good);
    for (const at of extensionSpots(ship)) {
      outlines.strokeRect(x + at.x * cell + 4, y + at.y * cell + 4, cell - 8, cell - 8);
      const zone = this.add.zone(x + at.x * cell, y + at.y * cell, cell, cell).setOrigin(0);
      zone.setInteractive({ useHandCursor: true }).on("pointerdown", () => this.act({ type: "extendGrid", ...at }));
    }
  }

  private drawGhost(ship: Ship, owned: OwnedModule, spot: { x: number; y: number }, rotation: Rotation): void {
    const { x, y, cell } = this.grid;
    const fits = canPlace(ship, owned.uid, owned.module, spot.x, spot.y, rotation);
    this.ghost.clear().lineStyle(3, fits ? colors.good : 0xff5a5a);
    for (const at of cellsAt(owned.module, spot.x, spot.y, rotation)) {
      this.ghost.strokeRect(x + at.x * cell + 4, y + at.y * cell + 4, cell - 8, cell - 8);
    }
  }

  private drawStowed(ship: Ship, editable: boolean): void {
    const taken = stowedCargo(ship);
    const x = 440;
    this.add.rectangle(x, 354, 132, 352, colors.panel).setOrigin(0);
    addText(this, x + 8, 362, "PACKED", 13, colors.mutedText);
    addText(this, x + 8, 383, taken ? `${taken} cargo` : "Empty", 14);
    const pages = Math.ceil(ship.stowed.length / 9);
    const page = Math.min(this.view.packedPage ?? 0, Math.max(0, pages - 1));
    ship.stowed.slice(page * 9, page * 9 + 9).forEach((owned, index) => {
      const area = { x: x + 4, y: 406 + index * 29, width: 124, height: 26 };
      const label = owned.uid === this.view.selected ? `> ${owned.module.name}` : owned.module.name;
      const button = addButton(this, area, label, () => editable && this.select(owned), editable);
      this.modules.bind(button, { module: moduleOnShip(ship, owned), cells: [] });
    });
    if (pages > 1) {
      addButton(this, { x: x + 4, y: 672, width: 124, height: 26 }, `Next  ${page + 1}/${pages}`,
        () => this.show({ packedPage: (page + 1) % pages }));
    }
  }

  private drawSelected(ship: Ship, chosen: OwnedModule | undefined, editable: boolean): void {
    const { run } = this.view;
    const top = 362;
    this.add.rectangle(16, top - 8, 418, 352, colors.panel).setOrigin(0).setDepth(-1);
    if (!chosen) {
      const can = run.stage.name === "rest" ? "move it or turn it" : "move it, turn it, sell it or upgrade it";
      const hint = editable ? `Hover for stats. Click to pin a module and ${can}.` : "Take your free bonus to start shopping.";
      addText(this, 28, top, hint, 15, colors.mutedText).setWordWrapWidth(390);
      return;
    }
    const style = moduleStyles[chosen.module.type];
    const { maxUpgrades } = runConfig.port;
    const times = ["", " (upgraded)", " (upgraded twice)"][chosen.upgrades] ?? ` (upgraded ${chosen.upgrades} times)`;
    const name = `${chosen.module.name}${times}`;
    addText(this, 28, top, name, 19);
    addText(this, 28, top + 26, style.label.toUpperCase() + "   •   PINNED", 14, "#" + style.color.toString(16));
    addShape(this, 422, top, chosen.module, 32, this.view.rotation);

    const current = moduleOnShip(ship, chosen);
    const upgradable = canUpgrade(baseModule(chosen));
    const next = run.stage.name !== "rest" && chosen.upgrades < maxUpgrades && upgradable
      ? { ...chosen, upgrades: chosen.upgrades + 1 }
      : undefined;
    const after = next && moduleOnShip(ship, next);
    let y = addStatBars(this, 28, top + 62, 394, moduleStats(current), after && moduleStats(after));
    const notes = moduleNotes(baseModule(chosen));
    const upgradeNotes = next ? moduleNotes(baseModule(next)) : "";
    const shown = upgradeNotes !== notes && upgradeNotes ? `${notes}. Upgraded: ${upgradeNotes}` : notes;
    if (shown) addText(this, 28, y + 4, shown, 13, colors.mutedText).setWordWrapWidth(394);

    if (!editable) return;
    this.drawPlug(ship, chosen);
    y = 616;
    const installed = ship.installed.some(({ uid }) => uid === chosen.uid);
    const stow: RunAction = { type: "stowModule", uid: chosen.uid };
    addButton(this, { x: 28, y, width: 190, height: 32 }, "Turn (R)", () => this.turn());
    if (installed) {
      addButton(this, { x: 232, y, width: 190, height: 32 }, "Remove", () => this.act(stow), this.allowed(stow));
    } else {
      const abandon: RunAction = { type: "abandonModule", uid: chosen.uid };
      addButton(this, { x: 232, y, width: 190, height: 32 }, "Abandon", () => this.abandon(chosen), this.allowed(abandon));
    }
    // A rest stop has nobody to upgrade or buy from.
    if (run.stage.name !== "port") return;
    const upgrade: RunAction = { type: "upgradeModule", uid: chosen.uid };
    const price = run.stage.freeUpgrades > 0 ? "free" : `${runConfig.port.prices.upgrade}`;
    addButton(
      this,
      { x: 28, y: y + 40, width: 190, height: 32 },
      next ? `Upgrade (${price})` : chosen.upgrades < maxUpgrades ? "No upgrade" : "Fully upgraded",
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

  /** There is no getting it back, so it takes two clicks. */
  private abandon({ uid, module }: OwnedModule): void {
    if (this.view.abandoning !== uid) {
      this.show({ abandoning: uid, message: `Leave the ${module.name} behind for nothing? Click Abandon again.` });
      return;
    }
    this.act({ type: "abandonModule", uid }, { selected: undefined });
  }

  /** With several reactors, which one the module draws from. A click moves it to the next. */
  private drawPlug(ship: Ship, chosen: OwnedModule): void {
    const { reactors, weapons, shields, devices, workshops = [] } = powerUp(ship);
    const plugged = [...weapons, ...shields, ...devices, ...workshops].find(({ uid }) => uid === chosen.uid);
    if (!plugged || reactors.length < 2 || !needsReactor(chosen.module)) return;
    const index = reactors.findIndex(({ uid }) => uid === plugged.reactorUid);
    const next = reactors[(index + 1) % reactors.length]!;
    const assign: RunAction = { type: "assignReactor", uid: chosen.uid, reactorUid: next.uid };
    const label = `Draws from ${reactors[index]!.name} (${index + 1}). Click to change`;
    addButton(this, { x: 28, y: 578, width: 394, height: 30 }, label, () => this.act(assign));
  }

  private drawBonuses(bonuses: Bonus[]): void {
    const act = this.view.run.act ?? 1;
    addText(this, shopLeft, 80, act > 1 ? `Act ${act} • Choose one act reward` : "Choose one free bonus", 22);
    bonuses.forEach((bonus, index) => {
      const x = columns[index] ?? shopLeft;
      const take: RunAction = { type: "takeBonus", index };
      this.add.rectangle(x, 118, columnWidth, 330, colors.panel).setOrigin(0);
      if (bonus.kind === "module") {
        this.drawModule(x, 130, bonus.module);
      } else {
        const { title, detail } = describeBonus(bonus);
        const heading = addText(this, x + 12, 130, title, 19).setWordWrapWidth(columnWidth - 24);
        addText(this, x + 12, heading.y + heading.height + 10, detail, 15, colors.mutedText).setWordWrapWidth(columnWidth - 24);
      }
      addButton(this, { x: x + 12, y: 404, width: columnWidth - 24, height: 34 }, "Take this", () => this.act(take), true, true);
    });
  }

  private drawShop(stage: Extract<RunState["stage"], { name: "port" }>, leave: string): void {
    const tab = this.view.tab ?? "outfit";
    (["outfit", "cargo"] as const).forEach((name, index) => {
      const area = { x: 1006 + index * 128, y: 62, width: 122, height: 28 };
      const label = name === "outfit" ? "Outfit" : runConfig.port.consumables ? "Goods" : "Trade goods";
      addButton(this, area, tab === name ? `> ${label}` : label, () => this.show({ tab: name }), tab !== name);
    });
    if (tab === "outfit") this.drawOutfit(stage);
    else this.drawTrade(stage);
    if (stage.freeCells > 0) {
      addText(this, shopLeft + 115, 72, `Extend the deck on an outline · ${stage.freeCells} left.`, 15, "#9be8b0");
    }
    if (stage.freeUpgrades > 0) addText(this, shopLeft + 115, 72, `Select a module · ${stage.freeUpgrades} free upgrades`, 15, "#9be8b0");
    if (!runConfig.port.consumables) this.drawSupplies();
    if (tab === "outfit" || !runConfig.port.consumables) this.drawReroll();
    if (tab === "outfit" && runConfig.port.consumables) {
      addButton(this, { x: shopLeft, y: 646, width: 318, height: 40 }, "Fuel, ammo & goods  ▶",
        () => this.show({ tab: "cargo" }));
    }
    this.drawLeave(leave);
  }

  /** The selected module panel doubles as the offer inspector while hovering. */
  private inspect(target: GameObjects.Rectangle, title: string, lines: string[]): void {
    target.on("pointerover", () => {
      if (this.modules.pinned || this.view.selected !== undefined) return;
      this.inspector?.destroy();
      this.inspector = addText(this, 16, 354, [title, "", ...lines].join("\n"), 16)
        .setBackgroundColor("#0b2531").setPadding(18, 14).setLineSpacing(5)
        .setWordWrapWidth(374).setFixedSize(418, 352).setDepth(20);
    });
    target.on("pointerout", () => {
      this.inspector?.destroy();
      this.inspector = undefined;
    });
  }

  private drawOutfit(stage: Extract<RunState["stage"], { name: "port" }>): void {
    const { ship, shop } = stage;
    addText(this, shopLeft, 72, "Modules", 17);
    shop.modules.forEach((offer, index) => {
      const x = columns[index] ?? shopLeft;
      const module = offer.goods;
      const buy: RunAction = { type: "buyModule", index };
      const destination = offer.bought ? undefined : purchaseDestination(ship, this.view.run, module);
      const available = !offer.bought && destination?.kind !== "blocked" && this.view.run.credits >= offer.price;
      const frame = this.add.rectangle(x, 96, columnWidth, 286, colors.panel)
        .setOrigin(0).setStrokeStyle(1, colors.connection).setInteractive();
      const readout = runConfig.laterActs && module.type === "weapon";
      if (readout) {
        addText(this, x + 12, 104, module.name, 16);
        addText(this, x + 12, 192, "PER VOLLEY", 11, colors.mutedText);
        weaponStrip(this, x + 12, 211, module, true);
      }
      const art = this.add.image(x + columnWidth / 2, readout ? 156 : 201, moduleTexture(this, module));
      art.setScale(Math.min(2, (columnWidth - 24) / art.width, (readout ? 60 : 160) / art.height)).setAlpha(offer.bought ? 0.3 : 1);
      const label = destination?.kind === "cargo" ? `Buy into cargo   ${priceLabel(offer)}` : priceLabel(offer);
      const button = addButton(this, { x: x + 12, y: 338, width: columnWidth - 24, height: 36 },
        label, () => this.act(buy), available);
      if (destination?.kind === "blocked") {
        addText(this, x + 14, 292, destination.reason, 14, "#ffb4b4").setWordWrapWidth(columnWidth - 28);
      } else if (destination?.kind === "cargo") {
        addText(this, x + columnWidth / 2, 308, `Uses ${destination.space} cargo`, 14, colors.mutedText).setOrigin(0.5);
      }
      const subject = {
        module, cells: cellsOf(module.shape),
        grid: { x: art.x - art.displayWidth / 2, y: art.y - art.displayHeight / 2, cell: cellPixels * art.scaleX },
        note: destination?.kind === "grid" ? "Installs on an open grid space." : undefined,
      };
      for (const target of [frame, button]) this.modules.bind(target, subject);
      if (this.view.pinnedOffer === index) this.modules.show(subject, true);
      if (this.view.selected !== undefined) frame.on("pointerdown", () =>
        this.show({ selected: undefined, rotation: undefined, pinnedOffer: index }));
    });

    addText(this, shopLeft, 392, "Items", 17);
    shop.items.forEach((offer, index) => {
      const x = columns[index] ?? shopLeft;
      const buy: RunAction = { type: "buyItem", index };
      const frame = this.add.rectangle(x, 416, columnWidth, 126, colors.panel)
        .setOrigin(0).setStrokeStyle(1, colors.connection).setInteractive();
      this.add.image(x + columnWidth / 2, 458, itemTexture(this, offer.goods.id))
        .setScale(2).setAlpha(offer.bought ? 0.3 : 1);
      const button = addButton(this, { x: x + 12, y: 498, width: columnWidth - 24, height: 36 },
        priceLabel(offer), () => this.act(buy), this.allowed(buy));
      for (const target of [frame, button]) this.inspect(target, offer.goods.name, offer.goods.effects.map(describeEffect));
    });

    const pages = Math.max(1, Math.ceil(ship.items.length / 4), Math.ceil(ship.blueprints.length / 2));
    const page = Math.min(this.view.inventoryPage ?? 0, pages - 1);
    if (pages > 1) {
      addButton(this, { x: 1086, y: 545, width: 170, height: 26 }, `Inventory  ${page + 1}/${pages}  ▶`,
        () => this.show({ inventoryPage: (page + 1) % pages }));
    }
    this.drawOwnedItems(ship, page);
    this.drawBlueprints(ship, page);
  }

  private drawBlueprints(ship: Ship, page: number): void {
    ship.blueprints.slice(page * 2, page * 2 + 2).forEach(({ uid, module }, index) => {
      const build: RunAction = { type: "build", uid };
      const area = { x: shopLeft + (index % 2) * 342, y: 606 + Math.floor(index / 2) * 30, width: 334, height: 28 };
      const label = `Build ${module.name} · ${blueprintCost(module)} Scrap`;
      addButton(this, area, label, () => this.act(build), this.allowed(build));
    });
  }

  /** Trade goods to buy and sell, and fuel or ammo to throw away. */
  private drawTrade(stage: Extract<RunState["stage"], { name: "port" }>): void {
    const { run } = this.view;
    addText(this, shopLeft, 72, "Trade goods", 17);
    const bonus = salePrice(stage.ship, 0);
    if (bonus > 0) addText(this, shopLeft, 298, `Imported goods sell for ${bonus} more.`, 14, "#9be8b0");
    stage.shop.goods.forEach((offer, index) => {
      const y = 100 + index * 66;
      const { id, name, size } = offer.good;
      const held = run.goods.find((entry) => entry.good.id === id)?.units ?? 0;
      this.add.rectangle(shopLeft, y, 676, 58, colors.panel).setOrigin(0);
      this.add.image(shopLeft + 10, y + 13, goodTexture(this, id)).setOrigin(0);
      addText(this, shopLeft + 52, y + 8, name, 17);
      const stock = offer.stock === undefined ? "" : `, ${offer.stock} for sale`;
      const supply = { plentiful: "$", normal: "$$", short: "$$$" }[offer.supply];
      const supplyColour = { plentiful: "#f2b66d", normal: colors.mutedText, short: "#9be8b0" }[offer.supply];
      addText(this, shopLeft + 160, y + 10, supply, 13, supplyColour);
      addText(this, shopLeft + 52, y + 33, `Buy ${offer.price}, sell ${offer.pays}. ${size} cargo each${stock}`, 13, colors.mutedText);
      addText(this, shopLeft + 218, y + 8, `Held ${held}`, 15);
      const trades = [
        ["Buy 1", { type: "buyGood", id, units: 1 }],
        ["Buy 5", { type: "buyGood", id, units: 5 }],
        ["Sell 1", { type: "sellGood", id, units: 1 }],
        ["Sell all", { type: "sellGood", id, units: Math.max(1, held) }],
      ] as const;
      trades.forEach(([label, action], at) => {
        const area = { x: shopLeft + 296 + at * 95, y: y + 14, width: 90, height: 30 };
        let quote: string = label;
        let allowed = true;
        try {
          const after = applyAction(runConfig, run, action);
          const change = after.credits - run.credits;
          quote += `  ${change > 0 ? "+" : ""}${change}`;
        } catch (error) {
          if (!(error instanceof Rejected)) throw error;
          allowed = false;
        }
        addButton(this, area, quote, () => this.act(action), allowed);
      });
    });
    if (runConfig.port.consumables) this.drawResupply(stage.ship);
    this.drawDump(runConfig.port.consumables ? 432 : 324, ["fuel", "ammo"]);
  }

  private drawResupply(ship: Ship): void {
    const { run } = this.view;
    const { prices } = runConfig.port;
    const available = openCargo(ship, run);
    const free = available.size - available.used;
    addText(this, shopLeft, 320, "Resupply", 17);
    addText(this, shopLeft + 676, 320, free < 0 ? `Over capacity by ${-free}` : `${free} shared cargo free`,
      15, free <= 0 ? "#ffb4b4" : "#4fe3b4").setOrigin(1, 0);
    (["fuel", "ammo", "droneUnits"] as const).forEach((resource, index) => {
      const price = prices[resource];
      if (price === undefined) return;
      const x = columns[index]!;
      const drones = resource === "droneUnits";
      const size = drones ? droneUnitSize : resource === "ammo" ? ammoSize(ship) : 1;
      const room = cargoRoom(ship, run, drones ? "other" : resource);
      const name = drones ? "Drone units" : resource === "fuel" ? "Fuel" : "Ammo";
      this.add.rectangle(x, 346, columnWidth, 76, colors.panel).setOrigin(0).setStrokeStyle(1, colors.connection);
      addText(this, x + 10, 354, `${name}  ×${run[resource] ?? 0}`, 15);
      addText(this, x + columnWidth - 10, 356, `${size} cargo/ea`, 12, colors.mutedText).setOrigin(1, 0);
      [1, 5].forEach((amount, slot) => {
        const action: RunAction = { type: "buySupplies", resource, amount };
        const cost = price * amount;
        const button = addButton(this, { x: x + 10 + slot * 103, y: 381, width: 97, height: 32 },
          `+${amount}   ¢${cost}`, () => this.act(action), this.allowed(action));
        const feedback = room < amount * size ? `Needs ${amount * size} cargo, ${room} available.` :
          cost > run.credits ? `Short by ${cost - run.credits} credits.` : `${room - amount * size} cargo left for ${name.toLowerCase()}.`;
        this.inspect(button, `Buy ${amount} · ${name}`, [feedback, `Cost  ¢${cost}`, `Space  ${amount * size} cargo`]);
      });
    });
  }

  private drawRest(stage: RestStage): void {
    const { rested } = stage;
    addText(this, shopLeft, 72, "Rest or explore. You can do one of them here.", 17);
    const choices = [
      {
        title: "Repair",
        detail: `Restore ${Math.round(runConfig.rest.repairShare * 100)}% of your maximum hull.`,
        button: "Rest and repair",
        action: { type: "rest" } as RunAction,
      },
      {
        title: "Explore",
        detail: "Look around. Usually money, sometimes fuel, ammo or scrap.",
        button: "Explore",
        action: { type: "explore" } as RunAction,
      },
    ];
    choices.forEach(({ title, detail, button, action }, index) => {
      const x = columns[index] ?? shopLeft;
      this.add.rectangle(x, 104, columnWidth, 160, colors.panel).setOrigin(0);
      addText(this, x + 12, 116, title, 19);
      addText(this, x + 12, 150, detail, 15, colors.mutedText).setWordWrapWidth(columnWidth - 24);
      addButton(this, { x: x + 12, y: 218, width: columnWidth - 24, height: 34 }, button, () => this.act(action), this.allowed(action));
    });
    if (rested) addText(this, shopLeft, 280, describeRest(rested), 17, "#9be8b0");
    addText(this, shopLeft, 320, "You can also move and turn your modules.", 14, colors.mutedText);
    const held = this.view.run.goods.map(({ good }) => good.id);
    this.drawDump(356, ["fuel", "ammo", ...held]);
    this.drawLeave("Move on");
  }

  /** Rows for throwing cargo away, which is how a full hold is put right without a shop. */
  private drawDump(top: number, cargo: string[]): void {
    const { run } = this.view;
    const { stage } = run;
    if (stage.name !== "port" && stage.name !== "rest") return;
    const open = openCargo(stage.ship, run);
    const over = open.used - open.size;
    const heading = over > 0 ? `Over capacity by ${over} · Make room` : "Throw cargo away";
    addText(this, shopLeft, top, heading, 15, over > 0 ? "#ffb4b4" : colors.mutedText);
    if (runConfig.port.consumables) {
      const shop = stage.name === "port";
      const x = shopLeft + 320;
      addText(this, x, top, "Battle supplies", 16, colors.mutedText);
      runConfig.port.consumables.forEach((item, index) => {
        const y = top + 28 + index * 44;
        const count = run.consumables?.filter(c => c.id === item.id).length ?? 0;
        this.add.image(x + 16, y + 16, itemTexture(this, item.id));
        addText(this, x + 36, y + 8, `${item.name} ×${count}`, 13);
        if (shop) {
          const action = { type: "buyConsumable", id: item.id } as const;
          const buy = addButton(this, { x: x + 162, y, width: 90, height: 32 }, `Buy ¢${item.price}`, () => this.act(action), this.allowed(action));
          this.inspect(buy, item.name, [describeSupply(item), `Single use · ${item.size} cargo`]);
        }
        const dump = { type: "dump", what: item.id, units: 1 } as const;
        if (count) addButton(this, { x: x + 258, y, width: 96, height: 32 }, "Discard 1", () => this.act(dump));
      });
    }
    if (run.droneUnits) cargo.push("droneUnits");
    cargo.forEach((what, index) => {
      const y = top + 28 + index * 34;
      const held = run.goods.find((entry) => entry.good.id === what);
      const name = held?.good.name ?? (what === "fuel" ? "Fuel" : what === "droneUnits" ? "Drones" : "Ammo");
      const units = held?.units ?? (what === "fuel" ? run.fuel : what === "droneUnits" ? run.droneUnits : run.ammo);
      addText(this, shopLeft, y + 5, `${name}: ${units}`, 15);
      [1, 5].forEach((amount, at) => {
        const dump: RunAction = { type: "dump", what, units: amount };
        addButton(this, { x: shopLeft + 126 + at * 90, y, width: 84, height: 28 }, `Dump ${amount}`, () => this.act(dump), this.allowed(dump));
      });
    });
  }

  private drawLeave(label: string): void {
    const leave: RunAction = { type: "undock" };
    const available = this.allowed(leave);
    const { stage } = this.view.run;
    const finished = stage.name === "port" && available &&
      !stage.shop.modules.some((_, index) => this.allowed({ type: "buyModule", index })) &&
      !runConfig.port.consumables?.some(c => this.allowed({ type: "buyConsumable", id: c.id })) &&
      !stage.shop.items.some((_, index) => this.allowed({ type: "buyItem", index })) &&
      !stage.shop.goods.some(({ good }) => this.allowed({ type: "buyGood", id: good.id, units: 1 })) &&
      !this.allowed({ type: "buySupplies", resource: "ammo", amount: 1 }) &&
      !this.allowed({ type: "buySupplies", resource: "fuel", amount: 1 });
    const area = { x: 1086, y: 644, width: 170, height: 44 };
    addButton(this, area, `${label}   ▶`, () => this.leave(leave), available, true);
    if (finished) this.add.rectangle(1171, 666, 174, 48, 0, 0).setStrokeStyle(2, 0x87edb8);
  }

  /** Leaving unarmed is allowed, but not by accident. */
  private leave(action: RunAction): void {
    const { stage } = this.view.run;
    const armed = stage.name !== "pickShip" && stage.ship.installed.some(({ module }) => module.type === "weapon");
    if (!armed && !this.view.warned && this.allowed(action)) {
      this.show({ warned: true, message: "No weapon installed: you can't win a battle. Click again to leave anyway." });
      return;
    }
    if (stage.name === "port" && this.allowed(action)) this.depart(stage.ship, () => this.act(action));
    else this.act(action);
  }

  /** The shop closes and the whole station shows while the ship backs off its berth and flies away. */
  private depart(ship: Ship, done: () => void): void {
    this.input.enabled = false;
    this.children.removeAll(true);
    drawBackground(this, currentNode(this.view.run).kind === "shop" ? "shop" : "port", this.view.run);
    const { deck } = ship.design;
    let flight: Flight | undefined;
    if (deck) {
      const zoom = 4;
      const at = { x: 180 + deck.x * zoom, y: 240 + deck.y * zoom, cell: deck.pitch * zoom };
      drawGrid(this, ship, at.x, at.y, at.cell);
      const art = { x: at.x - deck.x * zoom, y: at.y - deck.y * zoom, zoom };
      // The middle of the 76 by 48 hull picture.
      const centre = { x: art.x + 38 * zoom, y: art.y + 24 * zoom };
      flight = fly(this, [...this.children.list.slice(1)], centre, art, generatedNozzles(deck.seed));
    }
    const started = this.time.now;
    const seconds = 3.5;
    const step = () => {
      const part = Math.min(1, (this.time.now - started) / (seconds * 1000));
      if (flight) {
        // It lifts off the berth first, then accelerates off the right of the screen.
        flight.travel.y = -60 * Math.min(1, part * 3);
        flight.travel.x = 1500 * Math.max(0, part - 0.25) ** 2 / 0.75 ** 2;
        flight.update(this.time.now, 1 + 2 * Math.max(0, part - 0.2));
      }
      if (part < 1) return;
      this.events.off("update", step);
      done();
    };
    this.events.on("update", step);
  }

  private drawModule(x: number, y: number, module: Module): void {
    addText(this, x + 12, y, module.name, 17);
    addText(this, x + 12, y + 24, moduleStyles[module.type].label, 13, colors.mutedText);
    addShape(this, x + columnWidth - 10, y + 21, module, 14);
    const bottom = addStatBars(this, x + 12, y + 66, columnWidth - 24, moduleStats(module));
    const notes = moduleNotes(module);
    if (notes) addText(this, x + 12, bottom + 6, notes, 13).setWordWrapWidth(columnWidth - 24);
  }

  private drawOwnedItems(ship: Ship, page: number): void {
    addText(this, shopLeft, 552, ship.items.length ? "Your items (click to sell)" : "You own no items", 14, colors.mutedText);
    ship.items.slice(page * 4, page * 4 + 4).forEach(({ uid, item }, index) => {
      const area = { x: shopLeft + (index % 4) * 171, y: 574 + Math.floor(index / 4) * 30, width: 163, height: 26 };
      const sell: RunAction = { type: "sellItem", uid };
      addButton(this, area, `${item.name} +${sellPrice(item)}`, () => this.act(sell), this.allowed(sell));
    });
  }

  private drawSupplies(): void {
    const { prices } = runConfig.port;
    const y = 646;
    (["fuel", "ammo"] as const).forEach((resource, index) => {
      const x = shopLeft + index * 165;
      const name = resource === "fuel" ? "Fuel" : "Ammo";
      const use = resource === "fuel" ? "Used for travel and reactor power." : "Feeds kinetic weapons.";
      const frame = this.add.rectangle(x, y, 40, 40, colors.panel).setOrigin(0).setInteractive();
      this.add.image(x + 20, y + 20, instrumentTexture(this, resource));
      this.inspect(frame, name, [use, `${prices[resource]} credit per unit`]);
      [1, 5].forEach((amount, at) => {
        const buy: RunAction = { type: "buySupplies", resource, amount };
        const cost = prices[resource] * amount;
        const button = addButton(this, { x: x + 42 + at * 59, y, width: 56, height: 40 },
          `+${amount}  ¢${cost}`, () => this.act(buy), this.allowed(buy));
        this.inspect(button, `Buy ${amount} ${resource}`, [use, `${cost} credit${cost === 1 ? "" : "s"}`]);
      });
    });
  }

  private drawReroll(): void {
    const { prices } = runConfig.port;
    const reroll: RunAction = { type: "reroll" };
    const x = shopLeft + 330;
    const button = addButton(this, { x, y: 646, width: 170, height: 40 },
      `     Reroll ¢${prices.reroll}`, () => this.act(reroll), this.allowed(reroll));
    this.add.image(x + 25, 666, instrumentTexture(this, "reroll"));
    this.inspect(button, "Re-roll offers", [`Replace modules and items for ${prices.reroll} credits.`, "Trade prices and stock stay the same."]);
  }
}

function describeSupply(item: Consumable): string {
  switch (item.id) {
    case "flask": return "Fill every reactor’s energy store.";
    case "chaff": return `The next ${item.shots} enemy shots miss. Each shot in a volley counts.`;
    case "thermite": return `Plant ${item.stacks} Overheat directly on the enemy hull through shields.`;
    case "primer": return "Restore every shield to full strength.";
  }
}

function describeRest(rested: NonNullable<RestStage["rested"]>): string {
  if (rested.kind === "rest") return `You repaired ${rested.repaired} hull.`;
  const { found, amount, leftBehind } = rested;
  const name = typeof found === "string" ? found : found.name.toLowerCase();
  const left = leftBehind > 0 ? ` There was no room for ${leftBehind} more.` : "";
  return `You found ${amount} ${name}.${left}`;
}

/** With several reactors, numbers each one and every module plugged into it. */
function reactorTags(ship: Ship): Map<number, string> {
  const { reactors, weapons, shields, devices, workshops = [] } = powerUp(ship);
  if (reactors.length < 2) return new Map();
  const number = (uid: number) => reactors.findIndex((reactor) => reactor.uid === uid) + 1;
  return new Map([
    ...reactors.map(({ uid }) => [uid, ` ${number(uid)}`] as const),
    ...[...weapons, ...shields, ...devices, ...workshops]
      .filter((module) => !("energyPerShot" in module) || module.energyPerShot > 0)
      .map(({ uid, reactorUid }) => [uid, ` ${number(reactorUid)}`] as const),
  ]);
}

function priceLabel(offer: Offer<unknown>): string {
  if (offer.bought) return "Sold";
  return offer.discounted ? `¢${offer.price}   −25%` : `¢${offer.price}`;
}

function describeBonus(bonus: Exclude<Bonus, { kind: "module" }>): { title: string; detail: string } {
  switch (bonus.kind) {
    case "item":
      return { title: `Item: ${bonus.item.name}`, detail: bonus.item.effects.map(describeEffect).join(". ") };
    case "upgrade":
      if (bonus.count) return { title: "Free upgrades", detail: `Upgrade modules ${bonus.count} times for free at this port.` };
      return { title: "Free upgrade", detail: "Upgrade one module at no cost, before you leave the port." };
    case "credits":
      return { title: "Credits", detail: `+${bonus.amount} credits to spend.` };
    case "maxHull":
      return { title: "Reinforced hull", detail: `+${bonus.amount} maximum hull for the whole run.` };
    case "gridExtension":
      return { title: "Grid extension", detail: `${bonus.cells} more cells of ship space, wherever you want them.` };
    case "goods":
      return { title: "Trade goods", detail: `${bonus.units} ${bonus.good.name.toLowerCase()}, to sell at a shop. It takes cargo space.` };
    case "fuel":
      return { title: "Extra fuel", detail: `+${bonus.amount} fuel, as far as there is cargo room.` };
    case "blueprint": {
      const cost = blueprintCost(bonus.module);
      return { title: `Blueprint: ${bonus.module.name}`, detail: `Build one at a shop or port for ${cost} Scrap.` };
    }
    case "bounty":
      return { title: "Bounty contract", detail: `${bonus.credits} credits for beating a ${bonus.name}.` };
  }
}
