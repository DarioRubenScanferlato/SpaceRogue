import { Scene } from "phaser";
import { defaultRun } from "../content/run";
import type { MapNode } from "../game/map";
import {
  applyAction,
  canTravel,
  createRun,
  currentNode,
  isOutOfFuel,
  type RunState,
} from "../game/run";
import { layOutMap, type Point } from "./mapLayout";
import { colors, fontFamily, nodeStyles, viewport } from "./theme";

const nodeRadius = 24;
const mapArea = { x: 90, y: 110, width: viewport.width - 180, height: viewport.height - 220 };

/** Shows the run's map and lets the player travel along it. */
export class MapScene extends Scene {
  private run!: RunState;

  constructor() {
    super("map");
  }

  create(): void {
    this.startRun();
  }

  private startRun(): void {
    this.run = createRun(defaultRun, Date.now());
    this.draw();
  }

  private travelTo(nodeId: string): void {
    this.run = applyAction(this.run, { type: "travel", to: nodeId });
    this.draw();
  }

  private draw(): void {
    this.children.removeAll(true);
    const positions = layOutMap(this.run.map, mapArea);
    const nodes = Object.values(this.run.map);
    for (const node of nodes) this.drawConnections(node, positions);
    for (const node of nodes) this.drawNode(node, positions);
    this.drawStatus();
  }

  private drawConnections(node: MapNode, positions: Map<string, Point>): void {
    const from = positions.get(node.id);
    if (!from) return;
    const isCurrent = node.id === this.run.currentNodeId;
    for (const { to: targetId, fuelCost } of node.connections) {
      const to = positions.get(targetId);
      if (!to) continue;
      const isOpen = isCurrent && canTravel(this.run, targetId);
      this.add
        .graphics()
        .lineStyle(isOpen ? 4 : 2, isOpen ? colors.route : colors.connection)
        .lineBetween(from.x, from.y, to.x, to.y);
      this.addText((from.x + to.x) / 2, (from.y + to.y) / 2, String(fuelCost), 16)
        .setColor(isCurrent ? colors.text : colors.mutedText)
        .setBackgroundColor("#0b1020")
        .setPadding(4, 1);
    }
  }

  private drawNode(node: MapNode, positions: Map<string, Point>): void {
    const position = positions.get(node.id);
    if (!position) return;
    const { label, color } = nodeStyles[node.kind];
    const isCurrent = node.id === this.run.currentNodeId;
    const isOpen = canTravel(this.run, node.id);

    const circle = this.add.circle(position.x, position.y, nodeRadius, color);
    circle.setAlpha(isCurrent || isOpen ? 1 : 0.45);
    if (isCurrent) circle.setStrokeStyle(5, colors.route);
    if (isOpen) {
      circle.setInteractive({ useHandCursor: true });
      circle.on("pointerover", () => circle.setScale(1.15));
      circle.on("pointerout", () => circle.setScale(1));
      circle.on("pointerdown", () => this.travelTo(node.id));
    }
    this.addText(position.x, position.y + nodeRadius + 16, label, 16);
  }

  private drawStatus(): void {
    this.addText(viewport.width / 2, 40, `Fuel: ${this.run.fuel}`, 28);
    const footerY = viewport.height - 44;
    const outcome = this.outcome();
    if (!outcome) {
      this.addText(viewport.width / 2, footerY, "Pick a connected node. Numbers show the fuel cost.", 20);
      return;
    }
    this.addText(viewport.width / 2, footerY - 22, outcome, 22);
    this.addText(viewport.width / 2, footerY + 14, "New run", 22)
      .setBackgroundColor("#3a4668")
      .setPadding(14, 6)
      .setInteractive({ useHandCursor: true })
      .on("pointerdown", () => this.startRun());
  }

  private outcome(): string | undefined {
    if (isOutOfFuel(this.run)) return "Out of fuel. The run is over.";
    if (currentNode(this.run).kind === "boss") return "You reached the boss.";
    return undefined;
  }

  private addText(x: number, y: number, text: string, size: number) {
    return this.add
      .text(x, y, text, { fontFamily, fontSize: size, color: colors.text })
      .setOrigin(0.5);
  }
}
