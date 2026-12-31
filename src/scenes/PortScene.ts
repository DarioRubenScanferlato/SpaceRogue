import { closesOnEscape } from "./escape";
import { hint, tutorial } from "./tutorial";
import { renderScale } from "./theme";
import { describeSupply } from "./supplies";
import { deckSummary } from "./shopDeck";
import { launch, welds } from "./art/shipyard";
import { shopBerth } from "./art/shopfront";
import { itemDetails, itemIcon, pinnedInspection } from "./itemInspection";
import { boostDetails, placementChanges } from "./boosterLinks";
import { moduleInspection, onDeck, outline, outlineLinks } from "./moduleInspection";
import { Scene, TintModes, type GameObjects } from "phaser";
import { weaponStrip } from "./weaponReadout";
import { runConfig } from "./runConfig";
import { powerUp, resolvedDeck } from "../game/battle";
import { blueprintCost, purchaseDestination, salePrice, sellPrice, type Bonus, type Offer } from "../game/port";
import { Rejected } from "../game/rejected";
import type { RestStage } from "../game/rest";
import { applyAction, currentNode, type RunAction, type RunState } from "../game/run";
import { type InstalledModule, coveredCells, swapSpots,
  ammoSize, maxHull, baseModule, canUpgrade, cargoRoom, droneUnitSize,
  canPlace,
  cellsAt,
  cellsOf,
  extensionSpots,
  moduleOnShip,
  needsReactor,
  nextRotation,
  openCargo,
  stowedCargo,
  type Module,
  type OwnedModule,
  type Rotation,
  type Ship,
} from "../game/ship";
import { drawShipStatus } from "./shipStatus";
import { partNames, planPart, typeOf, type PartOffer, type PartPlan } from "../game/parts";
import { replacement } from "./partText";
import { rewardTexture, drawBackground, hullTexture, goodTexture, instrumentTexture, itemTexture } from "./art/textures";
import { deckPosition, drawGrid, reservationLabel } from "./shipView";
import { claimCopy, copyNote, copyTargets } from "./copies";
import { machinery, shopModule } from "./shopModule";
import { playerNozzles } from "./art/generatedShip";
import { fly, type Flight } from "./flight";
import { describeEffect, gunMarks, moduleNotes, moduleStats, upgradePreview } from "./stats";
import { colors, moduleStyles, mono } from "./theme";
import { addDescription, addButton, addStatBars, addText } from "./ui";

const shopLeft = 580;
const columns = [0, 1, 2].map((index) => shopLeft + index * 228);
const columnWidth = 220;

interface PortData {
  /** The bonus whose new component is being tried on the ship. */
  fitting?: number;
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
}

/** Wherever the ship is docked: the space port, a shop on the map or a rest stop. */
export class PortScene extends Scene {
  private view!: PortData;
  private ghost!: GameObjects.Graphics;
  /** Where the grid is drawn. It shrinks and makes a margin while cells are being added. */
  private modules!: ReturnType<typeof moduleInspection>;
  private changes!: GameObjects.Text;
  private inspector?: GameObjects.Text;
  private grid!: ReturnType<typeof deckPosition>;

  constructor() {
    super("port");
  }

  init(data: PortData): void {
    this.inspector = undefined;
    this.view = {
      run: data.run,
      fitting: data.fitting,
      selected: data.selected,
      rotation: data.rotation,
      message: data.message,
      tab: data.tab,
      pinnedOffer: data.pinnedOffer,
      packedPage: data.packedPage,
      inventoryPage: data.inventoryPage,
      warned: data.warned,
    };
  }

  create(): void {
    this.cameras.main.setOrigin(0, 0).setZoom(renderScale);
    this.input.enabled = true;
    const { stage } = this.view.run;
    if (stage.name !== "bonus" && stage.name !== "port" && stage.name !== "rest") throw new Error("The ship isn't docked");
    const kind = currentNode(this.view.run).kind;
    const title = stage.name === "rest" ? "Rest stop" : kind === "shop" ? "Shop" : "Space port";

    if (stage.name !== "rest") drawBackground(this, kind === "shop" ? "shop" : "port", this.view.run, kind === "shop" ? 0.8 : 0.28);
    if (stage.name === "port") {
      // At a shop the store shows through, behind your ship (T282).
      this.add.rectangle(12, 64, 558, 284, 0x061924, kind === "shop" ? 0.45 : 0.62).setOrigin(0).setStrokeStyle(1, colors.connection);
      this.add.rectangle(574, 60, 688, 632, colors.background, 0.94).setOrigin(0);
      this.add.rectangle(16, 62, 76, 2, colors.route).setOrigin(0);
    }
    addText(this, 24, 2, title, 14).setDepth(1);
    drawShipStatus(this, this.view.run, (run) => this.show({ run }));
    this.grid = deckPosition(stage.ship, 66, 62, 6);
    this.modules = moduleInspection(this, 16, 354, 418, 22, this.view.selected !== undefined);
    if (stage.name === "port") this.coverSummary(this.modules.card);
    if (stage.name === "bonus" && this.view.fitting !== undefined) this.drawFitting(stage.ship, this.view.fitting);
    else this.drawShip(stage.ship);
    if (stage.name === "bonus") {
      this.drawBonuses(stage.bonuses, stage.ship, stage.repaired);
      if (tutorial.step === "equip") hint(this, 590, 470, "↑ Take one free bonus",
        "Choose Take this under a card. Reinforced hull raises your maximum health for the whole run.");
    } else if (stage.name === "rest") {
      this.drawRest(stage);
    } else {
      this.drawShop(stage, kind === "shop" ? "Leave the shop" : "Leave the port");
    }
    if (stage.name === "port" && (tutorial.step === "equip" || tutorial.step === "leave")) {
      const offer = stage.shop.modules.findIndex(({ goods, bought }, index) => goods.type === "thrusters" && !bought &&
        purchaseDestination(stage.ship, this.view.run, goods).kind === "grid" && this.allowed({ type: "buyModule", index }));
      if (tutorial.step === "leave") {
        hint(this, 934, 583, "Leave the port ↘", "Installed modules are ready. Packed gear must be placed on the deck before it works.", true);
      } else {
        hint(this, 918, 583, this.view.tab === "cargo" ? "↑ Open Outfit to equip your ship" :
          offer < 0 ? "↑ Buy a module that fits on deck" : "Buy " + stage.shop.modules[offer]!.goods.name + " to equip it ↗",
          "Look for Fits on deck. Buy installs it automatically. Click a fitted module and then a free spot to move it.", true);
      }
    }
    if (this.view.message) addText(this, shopLeft, 694, this.view.message, 16, "#ffb4b4");
    else if (stage.name === "port" && stage.deliveryPaid) {
      addText(this, shopLeft, 694, `Crates delivered · +${stage.deliveryPaid} credits`, 16, "#8fe0b4");
    }
    if (this.view.run.news) addText(this, shopLeft, 674, this.view.run.news, 16, "#8fe0b4");
    this.ghost = this.add.graphics().setDepth(4);
    this.changes = addText(this, 16, 354, "", 15, "#ffe19c").setBackgroundColor("#0b2936")
      .setPadding(10, 8).setWordWrapWidth(385).setLineSpacing(3).setVisible(false).setDepth(24);
    this.input.keyboard?.on("keydown-R", () => this.turn());
    // A picked-up module or a held offer is let go by Escape before the menu opens.
    if (this.view.selected !== undefined || this.view.pinnedOffer !== undefined || this.view.fitting !== undefined) {
      closesOnEscape(this.ghost, () => this.show({ selected: undefined, rotation: undefined, fitting: undefined }),
        this.view.fitting === undefined ? 1 : 2);
    }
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
    if (tutorial.step === "equip" && action.type === "buyModule" && run.stage.name === "port" &&
        this.view.run.stage.name === "port" &&
        (action.upgrade !== undefined || run.stage.ship.installed.length > this.view.run.stage.ship.installed.length)) {
      tutorial.step = "leave";
    }
    if (run.stage.name === "travel") {
      this.scene.start("map", { run });
      return;
    }
    this.show({ run, message: undefined, ...view });
  }

  private refusal(action: RunAction): string | undefined {
    try {
      applyAction(runConfig, this.view.run, action);
      return undefined;
    } catch (error) {
      if (!(error instanceof Rejected)) throw error;
      return error.message;
    }
  }

  private allowed(action: RunAction): boolean {
    return !this.refusal(action);
  }

  private show(changes: Partial<PortData>): void {
    this.scene.restart({ ...this.view, pinnedOffer: undefined, message: undefined, ...changes });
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
    if (ship.design.reserved?.length) {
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
      // Clicking a module picks it up. With one picked up, another module trades places with it (T279),
      // and any other cell is where it goes.
      const held = ship.installed.find((installed) => installed.uid === selected);
      if (occupant && held && occupant.uid !== selected) {
        zone.on("pointerover", () => this.drawSwap(ship, held, occupant));
        zone.on("pointerout", () => this.ghost.clear());
        zone.on("pointerdown", () =>
          this.act({ type: "swapModules", uid: held.uid, other: occupant.uid }, { selected: undefined, rotation: undefined }),
        );
      } else if (occupant && occupant.uid !== selected) {
        zone.on("pointerdown", () => this.select(occupant));
      } else if (chosen) {
        const rotation = this.view.rotation ?? 0;
        const anchor = cellsAt(chosen.module, 0, 0, rotation)[0] ?? { x: 0, y: 0 };
        const spot = { x: at.x - anchor.x, y: at.y - anchor.y };
        zone.on("pointerover", () => this.drawGhost(ship, chosen, spot, rotation));
        zone.on("pointerout", () => { this.ghost.clear(); this.changes.setVisible(false); });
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
      this.input.on("pointerdown", (pointer: { worldX: number; worldY: number }, over: GameObjects.GameObject[]) => {
        if (over.length || (pointer.worldX >= 16 && pointer.worldX <= 434 && pointer.worldY >= 354 && pointer.worldY <= 706)) return;
        this.show({ selected: undefined, rotation: undefined });
      });
    }
  }

  /** The ship as it would be after the chosen bonus, its new cells lit. */
  private drawFitting(ship: Ship, index: number): void {
    const after = this.fitted(ship, index);
    if (!after) return;
    this.grid = deckPosition(after, 66, 62, 6);
    const { x, y, cell } = this.grid;
    drawGrid(this, after, x, y, cell, reactorTags(after));
    // Compared by their place on the hull, which holds when the grid grows up or left.
    const before = new Set(cellsOf(ship.design.grid).map(at => hullPlace(ship, at)));
    const outline = this.add.graphics();
    for (const at of cellsOf(after.design.grid)) {
      if (before.has(hullPlace(after, at))) continue;
      const left = x + at.x * cell, top = y + at.y * cell;
      outline.fillStyle(0x43e8ac, 0.3).fillRect(left, top, cell, cell);
      outline.lineStyle(2, colors.good).strokeRect(left + 1, top + 1, cell - 2, cell - 2);
    }
  }

  /** The ship as a reward would leave it. A part that can't be taken still shows where it would go. */
  private fitted(ship: Ship, index: number): Ship | undefined {
    const { stage } = this.view.run;
    const part = stage.name === "bonus" ? partOf(stage.bonuses[index]!) : undefined;
    if (part) return planPart(ship, part, this.view.run, runConfig.port.stationModules).ship;
    const next = applyAction(runConfig, this.view.run, { type: "takeBonus", index }).stage;
    return next.name === "port" ? next.ship : undefined;
  }

  /** What a part on offer would do, or nothing if this hull has no room to grow it. */
  private plan(ship: Ship, part: PartOffer): PartPlan | undefined {
    try {
      return planPart(ship, part, this.view.run, runConfig.port.stationModules);
    } catch (error) {
      if (!(error instanceof Rejected)) throw error;
    }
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
    this.ghost.clear();
    if (fits && (owned.module.type === "booster" || ship.installed.some(m => m.module.type === "booster"))) {
      const preview = placementChanges(ship, owned.uid, { ...spot, rotation });
      outlineLinks(this.ghost, this.grid, preview.related);
      this.changes.setText("PLACEMENT   /   " + baseModule(owned).name + "\n\n" + preview.note)
        .setFixedSize(418, 213).setVisible(!!preview.note);
    }
    this.ghost.lineStyle(3, fits ? colors.good : 0xff5a5a);
    for (const at of cellsAt(owned.module, spot.x, spot.y, rotation)) {
      this.ghost.strokeRect(x + at.x * cell + 4, y + at.y * cell + 4, cell - 8, cell - 8);
    }
  }

  /** Where the two modules would end up, or both of them in red when they can't trade. */
  private drawSwap(ship: Ship, held: InstalledModule, other: InstalledModule): void {
    const { x, y, cell } = this.grid;
    const spots = swapSpots(ship, held, other);
    this.ghost.clear().lineStyle(3, spots ? colors.good : 0xff5a5a);
    const shown = spots
      ? [held, other].map((part, i) => cellsAt(part.module, spots[i]!.x, spots[i]!.y, spots[i]!.rotation))
      : [coveredCells(held), coveredCells(other)];
    for (const at of shown.flat()) this.ghost.strokeRect(x + at.x * cell + 4, y + at.y * cell + 4, cell - 8, cell - 8);
  }

  private drawStowed(ship: Ship, editable: boolean): void {
    const taken = stowedCargo(ship);
    const x = 440;
    this.add.rectangle(x, 354, 132, 352, colors.panel).setOrigin(0);
    addText(this, x + 10, 370, "PACKED", 13, "#88cadc").setFontFamily(mono);
    addText(this, x + 10, 388, taken ? `${taken} cargo` : "Empty", 14);
    const pages = Math.ceil(ship.stowed.length / 9);
    const page = Math.min(this.view.packedPage ?? 0, Math.max(0, pages - 1));
    ship.stowed.slice(page * 9, page * 9 + 9).forEach((owned, index) => {
      const area = { x: x + 4, y: 406 + index * 29, width: 124, height: 26 };
      const label = owned.uid === this.view.selected ? `> ${baseModule(owned).name}` : baseModule(owned).name;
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
    if (!chosen && run.stage.name === "port" && currentNode(run).kind === "shop") {
      this.drawStoreWindow(ship);
      return;
    }
    this.add.rectangle(16, top - 8, 418, 352, colors.panel).setOrigin(0).setDepth(-1);
    if (!chosen && run.stage.name === "port") {
      deckSummary(this, ship, run);
      return;
    }
    if (!chosen) {
      const can = run.stage.name === "rest" ? "move, swap or turn it" : "move, swap, turn, sell or upgrade it";
      const hint = editable ? `Hover for stats. Click to pin a module and ${can}.` :
        (run.act ?? 1) > 1 ? "Attach one module or skip to start shopping." : "Take your free bonus to start shopping.";
      addText(this, 28, top, hint, 15, colors.mutedText).setWordWrapWidth(390);
      return;
    }
    const style = moduleStyles[chosen.module.type];
    const { maxUpgrades } = runConfig.port;
    const form = baseModule(chosen);
    const title = addText(this, 28, top, form.name, 19);
    title.setScale(Math.min(1, 290 / title.width));
    const label = form.rank ? `${chosen.module.name}  /  ${form.rank === 1 ? "I" : "II"}` : style.label.toUpperCase();
    addText(this, 28, top + 25, label, 13, form.rank ? "#bcdeed" : "#" + style.color.toString(16));
    const rotation = this.view.rotation ?? 0;
    machinery(this, form, ship.design.deck?.seed ?? 0, rotation, 422, top, 16).setOrigin(1, 0);

    const deck = resolvedDeck(ship);
    chosen = deck.installed.find(m => m.uid === chosen?.uid) ?? chosen;
    const current = moduleOnShip(deck, chosen);
    const upgradable = canUpgrade(baseModule(chosen));
    const next = run.stage.name !== "rest" && chosen.upgrades < maxUpgrades && upgradable
      ? { ...chosen, upgrades: chosen.upgrades + 1 }
      : undefined;
    const after = next && moduleOnShip(deck, next);
    if (after) {
      const preview = addText(this, 28, top + 44, `NEXT   →   ${after.name}`, 14, "#91ecbd");
      preview.setScale(Math.min(1, 285 / preview.width));
    }
    let y = addStatBars(this, 28, top + 66, 394, moduleStats(current), after && moduleStats(after));
    const notes = [...gunMarks(current), moduleNotes(baseModule(chosen))].filter(Boolean).join("\n");
    const upgradeNotes = next ? moduleNotes(baseModule(next)) : "";
    const fitted = deck.installed.find(m => m.uid === chosen?.uid);
    const links = fitted ? boostDetails(deck, fitted).note : "";
    const shown = [notes, upgradeNotes && upgradeNotes !== notes ? `Next → ${upgradeNotes}` : "", links].filter(Boolean).join("\n");
    if (shown) {
      const detail = addDescription(this, 28, y + 4, shown, 13, colors.mutedText).setWordWrapWidth(394);
      const bottom = ship.installed.filter(m => m.module.type === "reactor").length > 1 ? 574 : 612;
      if (detail.height > bottom - y - 4) detail.setScale((bottom - y - 4) / detail.height);
    }

    if (!editable) return;
    this.drawPlug(ship, chosen);
    y = 616;
    const installed = ship.installed.some(({ uid }) => uid === chosen.uid);
    const stow: RunAction = { type: "stowModule", uid: chosen.uid };
    addButton(this, { x: 28, y, width: 190, height: 32 }, "Turn (R)", () => this.turn());
    if (installed) {
      addButton(this, { x: 232, y, width: 190, height: 32 }, "Remove", () => this.act(stow), this.allowed(stow));
    }
    // A rest stop has nobody to upgrade or buy from.
    if (run.stage.name !== "port") return;
    const upgrade: RunAction = { type: "upgradeModule", uid: chosen.uid };
    const price = run.stage.freeUpgrades > 0 ? "free" : `${runConfig.port.prices.upgrade}`;
    const upgradeButton = addButton(
      this,
      { x: 28, y: y + 40, width: 190, height: 32 },
      next ? `Upgrade (${price})` : chosen.upgrades < maxUpgrades ? "No upgrade" : "Fully upgraded",
      () => this.act(upgrade),
      this.allowed(upgrade),
    );
    if (after) {
      const differences = upgradePreview(current, after) || "No change with the current loadout.";
      const comparison = addText(this, 444, y + 35, after.name + "\n" + differences, 16, "#bdffdf")
        .setOrigin(0, 1).setBackgroundColor("#092332").setPadding(14, 12).setWordWrapWidth(398)
        .setLineSpacing(6).setDepth(30).setVisible(false);
      upgradeButton.on("pointerover", () => comparison.setVisible(true));
      upgradeButton.on("pointerout", () => comparison.setVisible(false));
    }
    // A borrowed module can be paid for, never sold.
    const loan = chosen.loan;
    const sell: RunAction = loan === undefined ? { type: "sellModule", uid: chosen.uid } : { type: "keepLoan", uid: chosen.uid };
    addButton(
      this,
      { x: 232, y: y + 40, width: 190, height: 32 },
      loan === undefined ? `Sell (+${sellPrice(chosen.module)})` : `Keep it (${loan} credits)`,
      () => this.act(sell, { selected: undefined }),
      this.allowed(sell),
    );
  }

  /** Nothing picked at a shop: a window onto the store, with what the summary there would say. */
  private drawStoreWindow(ship: Ship): void {
    this.add.rectangle(16, 354, 418, 352).setOrigin(0).setStrokeStyle(1, colors.connection);
    this.add.rectangle(17, 650, 416, 55, colors.panel, 0.92).setOrigin(0);
    const cells = cellsOf(ship.design.grid).length - ship.installed.flatMap(coveredCells).length;
    const cargo = openCargo(ship, this.view.run);
    addText(this, 28, 656, `Deck ${cells} cells free   ·   Cargo ${Math.max(0, cargo.size - cargo.used)} free`, 15);
    addText(this, 28, 680, "Click a fitted module to move, turn or upgrade it.", 14, colors.mutedText);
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

  private drawBonuses(bonuses: Bonus[], ship: Ship, repaired?: number): void {
    const act = this.view.run.act ?? 1;
    addText(this, shopLeft, 80, act > 1 ? `Act ${act} • Choose one act reward` : "Choose one free bonus", 22);
    if (repaired !== undefined) {
      addText(this, 914, 84, repaired ? `Free repair +${repaired} HP` : "Hull already full", 16, "#9be8b0");
    }
    if (act > 1) addButton(this, { x: 1110, y: 76, width: 140, height: 30 }, "Skip reward",
      () => this.act({ type: "skipActReward" }), true);
    const { fitting } = this.view;
    if (fitting !== undefined) {
      const bonus = bonuses[fitting]!;
      const reward = bonus.kind === "module";
      const perk = bonus.kind === "perk" ? bonus.perk : undefined;
      const part = partOf(bonus);
      const plan = part && this.plan(ship, part);
      addText(this, shopLeft, 148, reward ? bonus.module.name : perk?.name ?? "Hull refit", 24);
      addDescription(this, shopLeft, 192, reward
        ? "The hull grows a component for it, and the module sits on the green cells. The part stays if you sell the module."
        : perk ? `${perk.description}\n\nThe hull grows a component for it. The part takes no deck space.`
        : "The hull grows a pair of blisters. Their green cells are free deck space for the rest of the run.", 17)
        .setWordWrapWidth(620);
      if (reward) this.drawModule(shopLeft, 262, bonus.module, 500, ship);
      const change = plan && replacement(plan);
      if (change) addText(this, shopLeft, 588, change, 16, "#ffda88").setWordWrapWidth(660);
      if (plan?.refusal) addText(this, shopLeft, 640, `Can’t fit it: ${plan.refusal}.`, 16, "#ffb4b4").setWordWrapWidth(660);
      addButton(this, { x: 580, y: 530, width: 140, height: 40 }, "Cancel", () => this.show({ fitting: undefined }));
      addButton(this, { x: 730, y: 530, width: 200, height: 40 }, reward || perk ? "Confirm refit" : "Take the refit", () =>
        this.act({ type: "takeBonus", index: fitting }, { fitting: undefined }), !plan?.refusal, true);
      return;
    }
    if (act > 1) addText(this, shopLeft, 466, "Each reward is a ship part. A ship holds one part of each type, and another of that type replaces it with its cells and bonus.", 16, "#9be8b0")
      .setWordWrapWidth(660);
    bonuses.forEach((bonus, index) => {
      const x = columns[index] ?? shopLeft;
      const take: RunAction = { type: "takeBonus", index };
      const frame = this.add.rectangle(x, 118, columnWidth, 330, colors.panel).setOrigin(0);
      if (bonus.kind === "module" || bonus.kind === "blueprint") {
        const { module } = bonus;
        const blueprint = bonus.kind === "blueprint";
        const cost = blueprint ? `Build at a shop for ${blueprintCost(module)} Scrap` : undefined;
        if (blueprint) {
          frame.setStrokeStyle(1, colors.route);
          addText(this, x + 12, 129, "BLUEPRINT", 13, "#8bdcff");
          addText(this, x + 12, 378, cost!, 14, "#ffda88");
        }
        const labelled = blueprint || (bonus.kind === "module" && bonus.edge);
        const preview = this.drawModule(x, labelled ? 150 : 130, module, blueprint ? 372 : 396, ship);
        const copy = blueprint ? undefined : copyNote(ship, module);
        this.modules.bind(frame.setInteractive(), { ...preview, note: cost ?? copy });
        if (copy) {
          const note = addText(this, x + 12, 400, copy, 12, "#8de1ba").setOrigin(0, 1).setWordWrapWidth(columnWidth - 24);
          this.add.rectangle(x + 8, note.y - note.height - 3, columnWidth - 16, note.height + 5, colors.panel).setOrigin(0);
          this.children.bringToTop(note);
        }
      } else {
        if (bonus.kind === "item") {
          itemIcon(this, bonus.item, x + columnWidth / 2, 185, 80, 580, 464);
        } else {
          this.add.image(x + columnWidth / 2, 185, rewardTexture(this, bonus.kind)).setScale(2);
        }
        const { title, detail } = describeBonus(bonus);
        const heading = addText(this, x + 12, 244, title, 19).setWordWrapWidth(columnWidth - 24);
        addDescription(this, x + 12, heading.y + heading.height + 10, detail, 15, colors.mutedText).setWordWrapWidth(columnWidth - 24);
      }
      const part = partOf(bonus);
      const plan = part && this.plan(ship, part);
      if (part) {
        addText(this, x + 12, 129, `SHIP PART · ${partNames[typeOf(part)].toUpperCase()}`, 13, "#8bdcff");
        if (plan?.replaced) addText(this, x + 12, 392, `Replaces ${plan.replaced.name}`, 13, "#ffda88").setOrigin(0, 1);
      }
      if (part || (bonus.kind === "gridExtension" && bonus.refit)) {
        const room = part ? !!plan : !this.refusal(take);
        addButton(this, { x: x + 12, y: 404, width: columnWidth - 24, height: 34 },
          room ? "Preview on the ship" : "No room on this hull", () => this.show({ fitting: index }), room);
        return;
      }
      const reason = bonus.kind === "item" ? this.refusal(take) : undefined;
      addButton(this, { x: x + 12, y: 404, width: columnWidth - 24, height: 34 },
        reason ?? (bonus.kind === "module" && copyNote(ship, bonus.module) ? "Upgrade yours" : "Take this"),
        () => bonus.kind === "module"
          ? claimCopy(this, ship, bonus.module, upgrade => this.act({ type: "takeBonus", index, upgrade }))
          : this.act(take),
        !reason, true);
    });
  }

  private drawShop(stage: Extract<RunState["stage"], { name: "port" }>, leave: string): void {
    const tab = this.view.tab ?? "outfit";
    (["outfit", "cargo"] as const).forEach((name, index) => {
      const area = { x: 1006 + index * 128, y: 62, width: 122, height: 28 };
      const label = name === "outfit" ? "Outfit" : runConfig.port.consumables ? "Goods" : "Trade goods";
      if (tab === name) {
        this.add.rectangle(area.x, area.y, area.width, area.height, 0x174456).setOrigin(0);
        this.add.rectangle(area.x, area.y + area.height - 2, area.width, 2, colors.route).setOrigin(0);
        addText(this, area.x + area.width / 2, 76, label.toUpperCase(), 14, "#a9efff").setFontFamily(mono).setOrigin(0.5);
      } else {
        addButton(this, area, label, () => this.show({ tab: name }));
      }
    });
    if (tab === "outfit") this.drawOutfit(stage);
    else this.drawTrade(stage);
    if (stage.freeCells > 0) {
      addText(this, shopLeft + 115, 72, `Extend the deck on an outline · ${stage.freeCells} left.`, 15, "#9be8b0");
    }
    if (stage.freeUpgrades > 0) addText(this, shopLeft + 115, 72, `Select a module · ${stage.freeUpgrades} free upgrades`, 15, "#9be8b0");
    if (!runConfig.port.consumables) this.drawSupplies();
    if (tab === "outfit" || !runConfig.port.consumables) this.drawReroll();
    if (runConfig.port.consumables) {
      this.add.rectangle(shopLeft, 638, 676, 1, colors.connection).setOrigin(0);
      const price = runConfig.port.prices.repair;
      if (price) {
        const missing = maxHull(stage.ship) - stage.ship.hull;
        const amount = Math.min(missing, Math.floor(this.view.run.credits / price));
        const one: RunAction = { type: "buyRepair", amount: 1 };
        if (!missing) {
          addText(this, shopLeft + 8, 656, `Hull full  ·  Repairs ¢${price} / HP`, 16, "#9be8b0");
        } else {
          addButton(this, { x: shopLeft, y: 646, width: 150, height: 40 }, `Repair +1  ¢${price}`,
            () => this.act(one), this.allowed(one));
          if (amount > 1) {
            addButton(this, { x: shopLeft + 158, y: 646, width: 160, height: 40 },
              `${amount === missing ? "Full" : "Max"} +${amount}  ¢${price * amount}`,
              () => this.act({ type: "buyRepair", amount }));
          } else {
            addText(this, shopLeft + 166, 656, `${missing} HP missing`, 16, colors.mutedText);
          }
        }
      }
    }
    this.drawLeave(leave);
  }

  /** Keep short inspection cards from cutting across a summary row. */
  private coverSummary(card: GameObjects.Container): void {
    card.addAt(this.add.rectangle(0, 0, 418, 352, colors.panel).setOrigin(0), 0);
  }

  /** The selected module panel doubles as the offer inspector while hovering. */
  private inspect(target: GameObjects.Rectangle, title: string, lines: string[]): void {
    target.on("pointerover", () => {
      if (pinnedInspection.has(this) || this.view.selected !== undefined) return;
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
    addText(this, shopLeft, 68, "Modules", 19);
    shop.modules.forEach((offer, index) => {
      const x = columns[index] ?? shopLeft;
      const module = offer.goods;
      const buy: RunAction = { type: "buyModule", index };
      const copy = offer.bought ? undefined : copyNote(ship, module);
      const destination = offer.bought || copy ? undefined : purchaseDestination(ship, this.view.run, module);
      const available = !offer.bought && destination?.kind !== "blocked" && this.view.run.credits >= offer.price;
      const frame = this.add.rectangle(x, 96, columnWidth, 286, colors.panel)
        .setOrigin(0).setStrokeStyle(1, colors.connection).setInteractive();
      const preview = shopModule(this, module, ship.design.deck?.seed ?? 0, x + columnWidth / 2, 185, offer.bought);
      const style = moduleStyles[module.type];
      this.add.rectangle(x, 96, columnWidth, 2, offer.bought ? colors.connection : style.color).setOrigin(0);
      const title = addText(this, x + 12, 104, module.name, 17);
      title.setScale(Math.min(1, (columnWidth - 24) / title.width));
      addText(this, x + 12, 126, style.label.toUpperCase(), 12, "#" + style.color.toString(16));
      const count = preview.cells.length;
      addText(this, x + columnWidth - 12, 126, count + (count === 1 ? " CELL" : " CELLS"), 12, colors.mutedText).setOrigin(1, 0);
      if (module.type === "weapon") {
        weaponStrip(this, x + 12, 230, module, true);
      } else {
        const stats = moduleStats(module).filter(stat => stat.label !== "Grid cells");
        const cost = module.type === "reactor" && module.hullDamageSeconds
          ? `−1 hull / ${module.hullDamageSeconds}s producing`
          : module.type === "shield" && typeof module.restores === "object"
            ? `+${module.restores.points} on ${module.restores.minCooldown}s+ guns · −1/${module.restores.decaySeconds}s`
            : module.type === "reactor" && module.perWeapon ? `+${module.perWeapon} energy/s per weapon touched` : undefined;
        const bottom = addStatBars(this, x + 12, 230, columnWidth - 24, stats.slice(0, cost ? 2 : 3));
        if (cost) addText(this, x + 12, bottom, cost, 13, "#ffcc88");
        if (stats.length < 2) this.drawNotes(module, x, bottom + 2, 290);
      }
      const label = copy ? `Upgrade yours   ${priceLabel(offer)}`
        : destination?.kind === "cargo" ? `Buy into cargo   ${priceLabel(offer)}`
        : offer.bought ? "Sold" : `Buy   ${priceLabel(offer)}`;
      const button = addButton(this, { x: x + 12, y: 338, width: columnWidth - 24, height: 36 },
        label, () => claimCopy(this, ship, module, upgrade => this.act({ ...buy, upgrade })), available);
      if (copy) {
        const note = addText(this, x + 12, 334, copy, 12, "#8de1ba").setOrigin(0, 1).setWordWrapWidth(columnWidth - 24);
        this.add.rectangle(x + 8, note.y - note.height - 3, columnWidth - 16, note.height + 5, colors.panel).setOrigin(0);
        this.children.bringToTop(note);
      } else if (destination?.kind === "blocked") {
        addText(this, x + 14, 292, destination.reason, 14, "#ffb4b4").setWordWrapWidth(columnWidth - 28);
      } else if (destination) {
        const install = destination.kind === "grid";
        addText(this, x + columnWidth / 2, 313, install ? "Fits on deck" : `Uses ${destination.space} cargo`,
          14, install ? "#8de1ba" : "#ffd08c").setOrigin(0.5);
      }
      const subject = {
        ...preview,
        note: copy ?? (destination?.kind === "grid" ? "Installs on an open grid space." : undefined),
      };
      for (const target of [frame, button]) this.modules.bind(target, subject);
      if (this.view.pinnedOffer === index) this.modules.show(subject, true);
      if (this.view.selected !== undefined) frame.on("pointerdown", () =>
        this.show({ selected: undefined, rotation: undefined, pinnedOffer: index }));
    });

    const supply = shop.supply;
    const slot = supply ? 171 : 228;
    const width = slot - 8;
    addText(this, shopLeft, 392, "Ship mods  ·  1 cargo each", 17);
    shop.items.forEach((offer, index) => {
      const x = shopLeft + index * slot;
      const buy: RunAction = { type: "buyItem", index };
      const frame = this.add.rectangle(x, 416, width, 126, colors.panel)
        .setOrigin(0).setStrokeStyle(1, colors.connection).setInteractive();
      this.add.image(x + width / 2, 447, itemTexture(this, offer.goods.id))
        .setScale(1.5).setAlpha(offer.bought ? 0.3 : 1);
      const name = addText(this, x + width / 2, 474, offer.goods.name, 14).setOrigin(0.5, 0);
      name.setScale(Math.min(1, (width - 12) / name.width));
      const reason = this.refusal(buy);
      addButton(this, { x: x + 12, y: 498, width: width - 24, height: 36 },
        offer.bought ? "Sold" : reason && reason.length <= 18 ? reason : `Buy   ${priceLabel(offer)}`, () => this.act(buy), !reason);
      this.coverSummary(itemDetails(this, frame, offer.goods.name, offer.goods.effects.map(describeEffect).join("\n"), 16, 354, 22, 418));
    });
    if (supply) {
      const x = shopLeft + slot * shop.items.length;
      const count = this.view.run.consumables?.filter(c => c.id === supply.id).length ?? 0;
      addText(this, x, 392, "Consumable", 17, "#ffda88");
      if (count) addText(this, x + width, 395, `${count} held`, 13, colors.mutedText).setOrigin(1, 0);
      const frame = this.add.rectangle(x, 416, width, 126, colors.panel)
        .setOrigin(0).setStrokeStyle(1, colors.cost).setInteractive();
      this.add.image(x + width / 2, 447, itemTexture(this, supply.id)).setScale(1.5);
      addText(this, x + width / 2, 474, supply.name, 14).setOrigin(0.5, 0);
      this.coverSummary(itemDetails(this, frame, supply.name, `${describeSupply(supply)}\nSingle use · ${supply.size} cargo · ${count} owned`, 16, 354, 22, 418));
      const buy = { type: "buyConsumable", id: supply.id } as const;
      addButton(this, { x: x + 12, y: 498, width: width - 24, height: 36 }, `Buy ¢${supply.price}`,
        () => this.act(buy), this.allowed(buy));
    }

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
      const verb = copyTargets(ship, module).length ? "Upgrade your" : "Build";
      const label = `${verb} ${module.name} · ${blueprintCost(module)} Scrap`;
      addButton(this, area, label, () => claimCopy(this, ship, module, upgrade => this.act({ type: "build", uid, upgrade })), this.allowed(build));
    });
  }

  /** Trade goods to buy and sell, and fuel or ammo to throw away. */
  private drawTrade(stage: Extract<RunState["stage"], { name: "port" }>): void {
    const { run } = this.view;
    addText(this, shopLeft, 68, "Trade goods", 19);
    const bonus = salePrice(stage.ship, 0);
    if (bonus > 0) addText(this, shopLeft, 298, `Imported goods sell for ${bonus} more.`, 14, "#9be8b0");
    stage.shop.goods.forEach((offer, index) => {
      const y = 100 + index * 66;
      const { id, name, size } = offer.good;
      const held = run.goods.find((entry) => entry.good.id === id)?.units ?? 0;
      this.add.rectangle(shopLeft, y, 676, 58, colors.panel).setOrigin(0);
      this.add.image(shopLeft + 10, y + 13, goodTexture(this, id)).setOrigin(0);
      addText(this, shopLeft + 52, y + 8, name, 17);
      const stock = offer.stock === undefined ? "" : `  ·  ${offer.stock} left`;
      const supply = { plentiful: "Surplus", normal: "Normal", short: "Scarce" }[offer.supply];
      const supplyColour = { plentiful: "#f2b66d", normal: colors.mutedText, short: "#9be8b0" }[offer.supply];
      addText(this, shopLeft + 153, y + 10, supply, 13, supplyColour);
      addText(this, shopLeft + 52, y + 33, `Buy ¢${offer.price}  ·  Sell ¢${offer.pays}  ·  ${size} cargo${stock}`, 13, colors.mutedText);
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
    if (runConfig.port.consumables) {
      this.add.rectangle(shopLeft, 432, 676, 200, 0x0b2531).setOrigin(0);
      this.add.rectangle(shopLeft + 311, 443, 1, 176, colors.connection).setOrigin(0);
    }
    this.drawDump(runConfig.port.consumables ? 442 : 324, ["fuel", "ammo"]);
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
    addText(this, shopLeft, 72, "Rest or explore, not both. The station only has one chair.", 17);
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
      addDescription(this, x + 12, 150, detail, 15, colors.mutedText).setWordWrapWidth(columnWidth - 24);
      addButton(this, { x: x + 12, y: 218, width: columnWidth - 24, height: 34 }, button, () => this.act(action), this.allowed(action));
    });
    if (rested) addText(this, shopLeft, 280, describeRest(rested), 17, "#9be8b0");
    addText(this, shopLeft, 320, "You can also move, turn and swap your modules.", 14, colors.mutedText);
    addText(this, shopLeft, 352, "Click SHIP in the top bar to discard ship mods or unload cargo.", 15, "#80d9ee");
    this.drawLeave("Move on");
  }

  /** Rows for throwing cargo away, which is how a full hold is put right without a shop. */
  private drawDump(top: number, cargo: string[]): void {
    const { run } = this.view;
    const { stage } = run;
    if (stage.name !== "port" && stage.name !== "rest") return;
    const open = openCargo(stage.ship, run);
    const over = open.used - open.size;
    const heading = over > 0 ? `Over capacity by ${over} · Make room` : "Unload cargo";
    addText(this, shopLeft + 10, top, heading, 15, over > 0 ? "#ffb4b4" : colors.mutedText);
    if (stage.name === "port" && runConfig.port.consumables && !run.consumables?.length) {
      addText(this, shopLeft + 326, top, "Carried supplies", 16, colors.mutedText);
      addText(this, shopLeft + 326, top + 36, "No consumables on board", 15);
    }
    if (run.consumables?.length) {
      const x = shopLeft + 326;
      addText(this, x, top, "Carried supplies", 16, colors.mutedText);
      const carried = [...new Map(run.consumables.map(item => [item.id, item])).values()];
      carried.forEach((item, index) => {
        const y = top + 25 + index * 40;
        const count = run.consumables!.filter(c => c.id === item.id).length;
        this.add.image(x + 16, y + 16, itemTexture(this, item.id));
        addText(this, x + 36, y + 8, `${item.name} ×${count}`, 13);
        const dump = { type: "dump", what: item.id, units: 1 } as const;
        addButton(this, { x: x + 244, y, width: 96, height: 32 }, "Discard 1", () => this.act(dump));
      });
    }
    if (run.droneUnits) cargo.push("droneUnits");
    cargo.forEach((what, index) => {
      const y = top + 28 + index * 34;
      const held = run.goods.find((entry) => entry.good.id === what);
      const name = held?.good.name ?? (what === "fuel" ? "Fuel" : what === "droneUnits" ? "Drones" : "Ammo");
      const units = held?.units ?? (what === "fuel" ? run.fuel : what === "droneUnits" ? run.droneUnits : run.ammo);
      addText(this, shopLeft + 10, y + 5, `${name}  ×${units}`, 15);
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
      !this.allowed({ type: "buyRepair", amount: 1 }) &&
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
    const port = currentNode(this.view.run).kind !== "shop";
    const berth = port ? launch : shopBerth;
    const sky = drawBackground(this, port ? "port" : "shop", this.view.run);
    const offsetY = sky.y;
    const lights = port ? this.add.graphics() : undefined;
    const { deck } = ship.design;
    let flight: Flight | undefined;
    const shadow = port && deck ? this.add.image(0, 0, hullTexture(this, ship))
      .setScale(berth.scale).setTint(0x020713).setTintMode(TintModes.FILL) : undefined;
    if (deck) {
      const firstPart = this.children.list.length;
      const zoom = berth.scale;
      const at = { x: (berth.x - 38 + deck.x) * zoom, y: offsetY + (berth.y - 24 + deck.y) * zoom, cell: deck.pitch * zoom };
      drawGrid(this, ship, at.x, at.y, at.cell);
      const art = { x: at.x - deck.x * zoom, y: at.y - deck.y * zoom, zoom };
      // The middle of the 76 by 48 hull picture.
      const centre = { x: art.x + 38 * zoom, y: art.y + 24 * zoom };
      flight = fly(this, [...this.children.list.slice(firstPart)], centre, art, playerNozzles(ship));
    }
    const started = this.time.now;
    const seconds = port ? 4.5 : 3.5;
    const step = () => {
      const part = Math.min(1, (this.time.now - started) / (seconds * 1000));
      if (lights) {
        sky.setAlpha(0.28 + 0.72 * Math.min(1, part * 7));
        // The camera follows the ship across the port, leaving the sky fixed.
        const pan = Math.max(0, (part - 0.22) / 0.78);
        const offsetX = -Math.round(1550 * pan * pan * (3 - 2 * pan));
        sky.setX(offsetX);
        lights.setPosition(offsetX, offsetY).clear();
        // Stagger the torches. Sparks leave the weld, then cool and fall.
        for (const [index, joint] of welds.entries()) {
          const cycle = (part * 4 + index * 0.5) % 1;
          const reach = Math.round(12 * Math.sin(cycle * Math.PI) ** 2);
          const x = joint.x * berth.scale + (index ? reach : -reach), y = joint.y * berth.scale;
          lights.fillStyle(0x233349).fillRect(x - (index ? reach : 0) - 4, y - 4, reach + 9, 9);
          lights.fillStyle(0x90b4c9).fillRect(x - 4, y - 3, 9, 4);
          if (cycle < 0.22 || cycle > 0.66) continue;
          const radius = 18 + Math.round(6 * Math.sin(cycle * 64));
          lights.fillStyle(0x43baff, 0.11).fillCircle(x, y, radius * 2);
          lights.fillStyle(0x93f7ff, 0.55).fillCircle(x, y, 8);
          lights.fillStyle(0x43baff, 0.28).fillCircle(x, y, radius);
          lights.fillStyle(0xeaffff).fillRect(x - 5, y - 1, 10, 2).fillRect(x - 1, y - 5, 2, 10);
          for (let n = 0; n < 8; n++) {
            const t = (cycle * 2 + n / 8) % 1;
            const dx = Math.cos(n * 7) * 26 * t, dy = Math.sin(n * 7) * 18 * t + 15 * t * t;
            lights.fillStyle(0xffcf73, 1 - t).fillRect(x + Math.round(dx), y + Math.round(dy), 3, 3);
          }
        }
        for (const side of [-1, 1]) {
          const y = (berth.y + side * 24) * berth.scale;
          const x = (berth.x - 36 + (Math.floor(part * 36) % 13) * 12) * berth.scale;
          lights.fillStyle(0x71edff, 0.12).fillRect(x - 8, y - 8, 28, 20);
          lights.fillStyle(0x71edff, 0.42).fillRect(x - 4, y - 4, 20, 12);
          lights.fillStyle(0xffffff).fillRect(x, y, 12, 4);
        }
      }
      if (flight) {
        // It lifts off the berth first, then accelerates off the right of the screen.
        flight.travel.y = -60 * Math.min(1, Math.max(0, part - (port ? 0.12 : 0)) * 3);
        flight.travel.x = port
          ? 950 * (Math.max(0, part - 0.43) / 0.57) ** 2.5
          : 1500 * Math.max(0, part - 0.25) ** 2 / 0.75 ** 2;
        shadow?.setPosition(sky.x + berth.x * berth.scale + flight.travel.x + 10, offsetY + berth.y * berth.scale + 14)
          .setAlpha(Math.max(0, 0.7 - part * 1.4));
        flight.update(this.time.now, 1 + 2 * Math.max(0, part - 0.2));
      }
      if (part < 1) return;
      this.events.off("update", step);
      done();
    };
    step();
    this.events.on("update", step);
  }

  private drawModule(x: number, y: number, module: Module, limit: number, ship: Ship) {
    const title = addText(this, x + 12, y, module.name, 17);
    const preview = shopModule(this, module, ship.design.deck?.seed ?? 0, x + columnWidth / 2, y + 64);
    const count = preview.cells.length;
    addText(this, x + columnWidth - 12, y + 1, count + (count === 1 ? " CELL" : " CELLS"), 12, colors.mutedText)
      .setOrigin(1, 0);
    title.setScale(Math.min(1, (columnWidth - 83) / title.width));
    const stats = moduleStats(module).filter(stat => stat.label !== "Grid cells");
    const bottom = addStatBars(this, x + 12, y + 108, columnWidth - 24, stats);
    this.drawNotes(module, x, bottom + 4, limit);
    return preview;
  }

  private drawNotes(module: Module, x: number, top: number, limit: number) {
    const notes = moduleNotes(module);
    if (notes) {
      const detail = addDescription(this, x + 12, top, notes, 13).setWordWrapWidth(columnWidth - 24);
      if (detail.y + detail.height > limit) detail.setText("Hover for full effects");
    }
  }

  private drawOwnedItems(ship: Ship, page: number): void {
    addText(this, shopLeft, 550, `On board  ·  ${ship.items.length} ${ship.items.length === 1 ? "ship mod" : "ship mods"}`, 15);
    if (ship.items.length) addText(this, shopLeft + 215, 552, "Hover an icon for details", 13, colors.mutedText);
    ship.items.slice(page * 4, page * 4 + 4).forEach(({ uid, item }, index) => {
      const area = { x: shopLeft + index * 171, y: 574, width: 163, height: 26 };
      this.add.rectangle(area.x, area.y, area.width, area.height, colors.panel).setOrigin(0);
      this.coverSummary(itemIcon(this, item, area.x + 13, area.y + 13, 26, 16, 354));
      const name = addText(this, area.x + 30, area.y + 13, item.name, 13).setOrigin(0, 0.5);
      if (name.width > 68) name.setWordWrapWidth(68).setFontSize(11);
      if (name.height > 26) name.setText(item.name.slice(0, 8) + "…");
      const sell = { type: "sellItem", uid } as const;
      addButton(this, { x: area.x + 102, y: area.y, width: 61, height: 26 },
        `Sell +${sellPrice(item)}`, () => this.act(sell), this.allowed(sell));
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
    this.inspect(button, "Re-roll offers", [`Reroll modules, ship mods and consumables for ${prices.reroll} credits.`, "Trade prices and stock stay the same."]);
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

/** The ship part a bonus is, if it is one. */
function partOf(bonus: Bonus): PartOffer | undefined {
  return bonus.kind === "perk" || (bonus.kind === "module" && bonus.edge) ? bonus : undefined;
}

function priceLabel(offer: Offer<unknown>): string {
  if (offer.bought) return "Sold";
  return offer.discounted ? `¢${offer.price}   −25%` : `¢${offer.price}`;
}

function describeBonus(bonus: Exclude<Bonus, { kind: "module" | "blueprint" }>): { title: string; detail: string } {
  switch (bonus.kind) {
    case "perk":
      return { title: bonus.perk.name, detail: bonus.perk.description };
    case "item":
      return { title: `Ship mod · ${bonus.item.name}`, detail: "1 cargo · " + bonus.item.effects.map(describeEffect).join(". ") };
    case "upgrade":
      if (bonus.count) return { title: "Free upgrades", detail: `Upgrade modules ${bonus.count} times for free at this port.` };
      return { title: "Free upgrade", detail: "Upgrade one module at no cost, before you leave the port." };
    case "credits":
      return { title: "Credits", detail: `+${bonus.amount} credits to spend.` };
    case "glassGunner":
      return { title: "Glass gunner", detail: "Your starting weapon deals double damage. Your maximum hull is cut by a third." };
    case "maxHull":
      return { title: "Reinforced hull", detail: `+${bonus.amount} maximum hull for the whole run.` };
    case "gridExtension":
      if (bonus.refit) return { title: "Hull refit", detail: `${bonus.cells} more cells of ship space, on a pair of blisters the yard adds to your hull.` };
      return { title: "Grid extension", detail: `${bonus.cells} more cells of ship space, wherever you want them.` };
    case "goods":
      return { title: "Trade goods", detail: `${bonus.units} ${bonus.good.name.toLowerCase()}, to sell at a shop. It takes cargo space.` };
    case "fuel":
      return { title: "Extra fuel", detail: `+${bonus.amount} fuel, as far as there is cargo room.` };
    case "bounty":
      return { title: "Bounty contract", detail: `${bonus.credits} credits for beating a ${bonus.name}.` };
  }
}

/** A grid cell's top-left corner in hull pixels. */
function hullPlace({ design }: Ship, at: { x: number; y: number }): string {
  const { x, y, pitch } = design.deck!;
  return `${x + at.x * pitch},${y + at.y * pitch}`;
}
