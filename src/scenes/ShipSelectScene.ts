import { Scene } from "phaser";
import { defaultRun } from "../content/run";
import { applyAction, createRun, type RunState } from "../game/run";
import { cargoCapacity, cellsOf, coveredCells, type Module, type Ship } from "../game/ship";
import { colors, fontFamily, moduleStyles, viewport } from "./theme";

const card = { width: 380, height: 560, gap: 30, top: 130 };
const cellSize = 30;

/** Starts a run and offers the starting ships. Picking one moves on to the map. */
export class ShipSelectScene extends Scene {
  private run!: RunState;

  constructor() {
    super("shipSelect");
  }

  create(): void {
    this.run = createRun(defaultRun, Date.now());
    const { stage } = this.run;
    if (stage.name !== "pickShip") throw new Error("A new run starts by picking a ship");

    this.addText(viewport.width / 2, 50, "Choose your ship", 34).setOrigin(0.5);
    this.addText(
      viewport.width / 2,
      92,
      `You start with ${this.run.fuel} fuel and ${this.run.credits} credits.`,
      18,
      colors.mutedText,
    ).setOrigin(0.5);

    const left = (viewport.width - 3 * card.width - 2 * card.gap) / 2;
    stage.offers.forEach((ship, index) => this.drawCard(ship, left + index * (card.width + card.gap)));
  }

  private pick(ship: Ship): void {
    const run = applyAction(this.run, { type: "pickShip", designId: ship.design.id });
    this.scene.start("map", { run });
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

    const inner = { x: x + 24, width: card.width - 48 };
    this.addText(inner.x, y + 20, ship.design.name, 28);
    this.addText(inner.x, y + 58, ship.design.description, 16, colors.mutedText);
    this.drawGrid(ship, x + card.width / 2, y + 90);

    const usedCells = ship.modules.flatMap(coveredCells).length;
    const totalCells = cellsOf(ship.design.grid).length;
    this.addText(inner.x, y + 230, `Hull ${ship.hull}`, 20);
    this.addText(inner.x + 120, y + 233, `${usedCells} of ${totalCells} cells used`, 16, colors.mutedText);

    ship.modules.forEach(({ module }, index) => {
      const top = y + 275 + index * 80;
      this.add.rectangle(inner.x, top + 3, 14, 14, moduleStyles[module.type].color).setOrigin(0);
      this.addText(inner.x + 24, top, `${moduleStyles[module.type].label}: ${module.name}`, 18);
      this.addText(inner.x + 24, top + 26, describe(module, ship, this.run.fuel), 15, colors.mutedText).setWordWrapWidth(
        inner.width - 24,
      );
    });

    this.addText(x + card.width / 2, y + card.height - 34, "Pick this ship", 18)
      .setOrigin(0.5)
      .setBackgroundColor("#3a4668")
      .setPadding(14, 6);
  }

  /** Draws the ship's grid centred on x, with each module's cells in its type's colour. */
  private drawGrid(ship: Ship, centerX: number, top: number): void {
    const columns = Math.max(...ship.design.grid.map((row) => row.length));
    const left = centerX - (columns * cellSize) / 2;
    const graphics = this.add.graphics();
    const fillCell = (cell: { x: number; y: number }, color: number) =>
      graphics
        .fillStyle(color)
        .fillRect(left + cell.x * cellSize + 1, top + cell.y * cellSize + 1, cellSize - 2, cellSize - 2);

    for (const cell of cellsOf(ship.design.grid)) fillCell(cell, colors.emptyCell);
    for (const installed of ship.modules) {
      for (const cell of coveredCells(installed)) fillCell(cell, moduleStyles[installed.module.type].color);
    }
  }

  private addText(x: number, y: number, text: string, size: number, color: string = colors.text) {
    return this.add.text(x, y, text, { fontFamily, fontSize: size, color });
  }
}

function describe(module: Module, ship: Ship, fuel: number): string {
  switch (module.type) {
    case "reactor":
      return `${module.energyPerSecond} energy/s, stores ${module.energyCap}, starts battles with ${module.startingEnergy}. Burns 1 fuel every ${module.secondsPerFuel} s.`;
    case "weapon":
      return `${module.damage} damage every ${module.cooldownSeconds} s. ${module.energyPerShot} energy a shot.`;
    case "cargoBay":
      return `Holds ${cargoCapacity(ship)} cargo. Your ${fuel} fuel fills ${fuel}.`;
  }
}
