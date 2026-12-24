import { Scene } from "phaser";
import { defaultRun } from "../content/run";
import { applyAction, createRun, type RunState } from "../game/run";
import { cargoCapacity, cellsOf, coveredCells, maxHull, moduleOnShip, type Ship } from "../game/ship";
import { drawGrid, gridWidth } from "./shipView";
import { moduleStats, type Stat } from "./stats";
import { colors, moduleStyles, viewport } from "./theme";
import { addStatBars, addText } from "./ui";

const card = { width: 390, height: 600, gap: 25, top: 108 };
const cellSize = 28;

const designs = defaultRun.startingShips;
const mostHull = Math.max(...designs.map((design) => design.maxHull));
const mostCells = Math.max(...designs.map((design) => cellsOf(design.grid).length));
const mostCargo = Math.max(...defaultRun.startingModules.cargoBays.map((bay) => bay.capacity));

/** Starts a run and offers the starting ships. Picking one docks at the space port. */
export class ShipSelectScene extends Scene {
  private run!: RunState;

  constructor() {
    super("shipSelect");
  }

  create(): void {
    this.run = createRun(defaultRun, Date.now());
    const { stage } = this.run;
    if (stage.name !== "pickShip") throw new Error("A new run starts by picking a ship");

    addText(this, viewport.width / 2, 40, "Choose your ship", 34).setOrigin(0.5);
    addText(
      this,
      viewport.width / 2,
      80,
      `You start with ${this.run.fuel} fuel and ${this.run.credits} credits.`,
      18,
      colors.mutedText,
    ).setOrigin(0.5);

    const left = (viewport.width - 3 * card.width - 2 * card.gap) / 2;
    stage.offers.forEach((ship, index) => this.drawCard(ship, left + index * (card.width + card.gap)));
  }

  private pick(ship: Ship): void {
    const run = applyAction(defaultRun, this.run, { type: "pickShip", designId: ship.design.id });
    this.scene.start("port", { run });
  }

  private drawCard(ship: Ship, x: number): void {
    const y = card.top;
    const background = this.add
      .rectangle(x, y, card.width, card.height, colors.panel)
      .setOrigin(0)
      .setStrokeStyle(2, colors.connection)
      .setInteractive({ useHandCursor: true });
    background.on("pointerover", () => background.setStrokeStyle(3, colors.route));
    background.on("pointerout", () => background.setStrokeStyle(2, colors.connection));
    background.on("pointerdown", () => this.pick(ship));

    const inner = { x: x + 20, width: card.width - 40 };
    addText(this, inner.x, y + 14, ship.design.name, 26);
    addText(this, inner.x, y + 48, ship.design.description, 15, colors.mutedText);
    drawGrid(this, ship, x + (card.width - gridWidth(ship) * cellSize) / 2, y + 76, cellSize);

    ship.installed.forEach(({ module }, index) => {
      const top = y + 200 + index * 22;
      this.add.rectangle(inner.x, top + 4, 12, 12, moduleStyles[module.type].color).setOrigin(0);
      addText(this, inner.x + 20, top, `${moduleStyles[module.type].label}: ${module.name}`, 15);
    });

    let top = addStatBars(this, inner.x, y + 278, inner.width, this.shipStats(ship)) + 10;
    for (const owned of ship.installed) {
      if (owned.module.type === "cargoBay") continue;
      addText(this, inner.x, top, owned.module.name, 14, colors.mutedText);
      const stats = moduleStats(moduleOnShip(ship, owned)).filter(({ label }) => label !== "Grid cells");
      top = addStatBars(this, inner.x, top + 20, inner.width, stats) + 6;
    }

    addText(this, x + card.width / 2, y + card.height - 24, "Pick this ship", 16)
      .setOrigin(0.5)
      .setBackgroundColor("#3a4668")
      .setPadding(14, 5);
  }

  private shipStats(ship: Ship): Stat[] {
    const used = ship.installed.flatMap(coveredCells).length;
    const total = cellsOf(ship.design.grid).length;
    return [
      { label: "Hull", value: maxHull(ship), max: mostHull, text: `${maxHull(ship)}` },
      { label: "Ship space", value: total, max: mostCells, text: `${total - used} free` },
      { label: "Cargo", value: cargoCapacity(ship), max: mostCargo, text: `${cargoCapacity(ship)}` },
    ];
  }
}
