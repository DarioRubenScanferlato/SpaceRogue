import { chartTexture, markerTexture } from "./art/textures";
import { Scene, type GameObjects, type Input } from "phaser";
import type { MapNode } from "../game/map";
import { runConfig } from "./runConfig";
import { applyAction, canTravel, isOutOfFuel, scannedNodes, travelCost, type RunState } from "../game/run";
import { describeTerm } from "./EventScene";
import { verticalRoute, type Point } from "./mapLayout";
import { addButton } from "./ui";
import { drawShipStatus } from "./shipStatus";
import { colors, fontFamily, nodeStyles, viewport } from "./theme";

const nodeRadius = 24;


/** Shows the run's map and lets the player travel along it. */
export class MapScene extends Scene {
  private run!: RunState;
  private chart?: GameObjects.Container;
  private markers = new Map<string, GameObjects.Image>();

  constructor() {
    super("map");
  }

  init(data: { run: RunState }): void {
    this.run = data.run;
    this.markers.clear();
    this.chart = undefined;
  }

  create(): void {
    this.draw();
  }

  /** Restarting the scene destroys the old game objects, so nothing stale stays clickable. */
  private travelTo(nodeId: string): void {
    const run = applyAction(runConfig, this.run, { type: "travel", to: nodeId });
    // Battles, events, shops and rest stops have their own screen. Everything else stays on the map.
    if (run.stage.name === "travel") this.scene.restart({ run });
    else if (run.stage.name === "battle" || run.stage.name === "event") this.scene.start(run.stage.name, { run });
    else this.scene.start("port", { run });
  }

  private draw(): void {
    const sky = this.add.image(0, 72, chartTexture(this, this.run)).setOrigin(0).setScale(2);
    const route = verticalRoute(this.run.map, this.run.currentNodeId);
    const { positions } = route;
    const start = this.children.getChildren().length;
    const nodes = Object.values(this.run.map);
    for (const node of nodes) this.drawConnections(node, positions);
    for (const node of nodes) this.drawNode(node, positions);
    this.drawScans(positions);
    this.chart = this.add.container(0, route.home, this.children.getChildren().slice(start));
    this.enablePan(this.chart, route, sky);
    this.drawStatus();
  }

  private enablePan(chart: GameObjects.Container, route: ReturnType<typeof verticalRoute>, sky: GameObjects.Image): void {
    // Opaque strips also intercept pointer hits on off-screen nodes.
    this.add.rectangle(0, 0, viewport.width, 72, colors.background).setOrigin(0).setInteractive();
    this.add.rectangle(0, 640, viewport.width, 80, colors.background).setOrigin(0).setInteractive();
    this.add.rectangle(1242, 98, 4, 516, colors.connection).setOrigin(0);
    const thumb = this.add.rectangle(1240, 98, 8, 110, colors.route).setOrigin(0);
    const pan = (offset: number) => {
      chart.y = route.clamp(offset);
      const fraction = (route.max - chart.y) / Math.max(1, route.max - route.min);
      thumb.y = 98 + 406 * fraction;
      sky.y = Math.round(72 - fraction * (sky.displayHeight - 568));
    };
    pan(route.home);
    addButton(this, { x: 1032, y: 658, width: 222, height: 36 }, "Return to ship", () => pan(route.home));
    let drag: { x: number; y: number; offset: number; moved: boolean; target?: string } | undefined;
    const inChart = (p: Input.Pointer) => p.y > 72 && p.y < 640;
    const target = (over: GameObjects.GameObject[]) =>
      [...this.markers].find(([id, marker]) => over.includes(marker) && canTravel(this.run, id))?.[0];
    this.input.on("pointerdown", (p: Input.Pointer, over: GameObjects.GameObject[]) => {
      drag = inChart(p) ? { x: p.x, y: p.y, offset: chart.y, moved: false, target: target(over) } : undefined;
    });
    this.input.on("pointermove", (p: Input.Pointer) => {
      if (!drag || !p.isDown) return;
      if (Math.hypot(p.x - drag.x, p.y - drag.y) > 5) drag.moved = true;
      if (drag.moved) pan(drag.offset + p.y - drag.y);
    });
    this.input.on("pointerupoutside", () => { drag = undefined; });
    this.input.on("pointerup", (p: Input.Pointer, over: GameObjects.GameObject[]) => {
      const press = drag;
      drag = undefined;
      if (press?.target && !press.moved && inChart(p) && Math.hypot(p.x - press.x, p.y - press.y) <= 5 &&
          press.target === target(over)) this.travelTo(press.target);
    });
    this.input.on("wheel", (p: Input.Pointer, _over: unknown, _dx: number, dy: number) => {
      if (inChart(p)) {
        drag = undefined;
        pan(chart.y - dy);
      }
    });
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
      // Two crossing edges may share a midpoint. Offset cost labels toward the departure.
      const t = 0.37;
      this.addText(from.x + (to.x - from.x) * t, from.y + (to.y - from.y) * t, String(travelCost(this.run, fuelCost)), 16)
        .setColor(isCurrent ? colors.text : colors.mutedText)
        .setBackgroundColor("#071b26")
        .setPadding(4, 1);
    }
  }

  private drawNode(node: MapNode, positions: Map<string, Point>): void {
    const position = positions.get(node.id);
    if (!position) return;
    const label = node.elite ? "Elite" : nodeStyles[node.kind].label;
    const isCurrent = node.id === this.run.currentNodeId;
    const isOpen = canTravel(this.run, node.id);

    const { x, y } = position;
    const frame = this.add.graphics();
    frame.fillStyle(colors.background, 0.9).fillRoundedRect(x - 25, y - 25, 50, 50, 9);
    if (isCurrent || isOpen) {
      frame.lineStyle(isCurrent ? 4 : 1, isCurrent ? colors.good : colors.route)
        .strokeRoundedRect(x - 26, y - 26, 52, 52, 9);
    }
    const marker = this.add.image(x, y, markerTexture(this, node.elite ? "elite" : node.kind)).setScale(2);
    this.markers.set(node.id, marker);
    marker.setAlpha(isCurrent || isOpen ? 1 : 0.78);
    if (isOpen) {
      marker.setInteractive({ useHandCursor: true });
      marker.on("pointerover", () => marker.setScale(2.3));
      marker.on("pointerout", () => marker.setScale(2));
    }
    this.addText(position.x, position.y + nodeRadius + 16, node.kind === "boss" ? (runConfig.laterActs?.[(this.run.act ?? 1) - 2]?.boss.name ?? runConfig.boss.name) : label, 16)
      .setBackgroundColor("#04101a").setPadding(6, 0);
  }

  /** What a Sensor mast sees: the name under the node, and an event's odds on hover. */
  private drawScans(positions: Map<string, Point>): void {
    for (const id of scannedNodes(this.run)) {
      const { x, y } = positions.get(id)!;
      const { encounter, kind } = this.run.map[id]!;
      const found = kind === "battle"
        ? runConfig.enemies.find((enemy) => enemy.id === encounter)!.name
        : runConfig.events.find((event) => event.id === encounter)!.name;
      // Columns are close together, so a long name takes two lines.
      this.addText(x, y + nodeRadius + 24, found, 13)
        .setOrigin(0.5, 0)
        .setColor("#9be8b0")
        .setAlign("center")
        .setWordWrapWidth(84)
        .setLineSpacing(-3)
        .setBackgroundColor("#071b26");
      const event = runConfig.events.find((candidate) => candidate.id === encounter);
      if (kind !== "event" || !event) continue;
      const lines = event.choices.map((choice) => {
        const total = choice.outcomes.reduce((sum, outcome) => sum + outcome.weight, 0);
        const outcomes = choice.outcomes.map(({ weight, effects }) => {
          const gets = effects.map((effect) => describeTerm(effect).text).join(", ") || "nothing";
          return choice.outcomes.length > 1 ? `${Math.round((weight / total) * 100)}% ${gets}` : gets;
        });
        const cost = choice.fuelCost ? ` (${choice.fuelCost} fuel)` : choice.creditCost ? ` (${choice.creditCost} credits)` : choice.ammoCost ? ` (${choice.ammoCost} ammo)` : "";
        return `${choice.label}${cost}: ${outcomes.join("; ")}`;
      });
      // Above the node, and kept on the screen.
      const odds = this.addText(x, y - nodeRadius - 10, lines.join("\n"), 15)
        .setOrigin(0.5, 1)
        .setBackgroundColor("#0e2c39")
        .setPadding(10, 8)
        .setDepth(1)
        .setVisible(false);
      odds.setX(Math.max(odds.width / 2 + 8, Math.min(viewport.width - odds.width / 2 - 8, x)));
      const marker = this.markers.get(id)!;
      // A node you can travel to already listens. The others only need to for this.
      if (!marker.input) marker.setInteractive();
      marker.on("pointerover", () => {
        if (this.chart) {
          const top = 80 - this.chart.y;
          const above = y - nodeRadius - 10;
          odds.setY(above - odds.height < top ? y + nodeRadius + 10 + odds.height : above);
          this.chart.bringToTop(odds);
        }
        odds.setVisible(true);
      }).on("pointerout", () => odds.setVisible(false));
    }
  }

  private drawStatus(): void {
    drawShipStatus(this, this.run);
    const footerY = viewport.height - 44;
    const outcome = this.outcome();
    if (!outcome) {
      this.addText(476, footerY, `Act ${this.run.act ?? 1}   ·   Drag or scroll to pan   ·   Select a connected node   ·   Numbers show fuel cost`, 17);
      return;
    }
    this.addText(viewport.width / 2, footerY - 22, outcome, 22);
    this.addText(viewport.width / 2, footerY + 14, "New run", 22)
      .setBackgroundColor("#134050")
      .setPadding(14, 6)
      .setInteractive({ useHandCursor: true })
      .on("pointerdown", () => this.scene.start("shipSelect"));
  }

  private outcome(): string | undefined {
    if (isOutOfFuel(this.run)) return "Out of fuel. The run is over.";
    return undefined;
  }

  private addText(x: number, y: number, text: string, size: number) {
    return this.add
      .text(x, y, text, { fontFamily, fontSize: size, color: colors.text })
      .setOrigin(0.5);
  }
}
