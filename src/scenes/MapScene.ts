import { hint, tutorial } from "./tutorial";
import { renderScale } from "./theme";
import { drawRunSummary } from "./runSummary";
import { baseModule } from "../game/ship";
import { encounterFleet } from "../game/variants";
import { chartTexture, markerTexture } from "./art/textures";
import { Scene, type GameObjects, type Input } from "phaser";
import { laneStart, lanes, type MapNode } from "../game/map";
import { runConfig } from "./runConfig";
import { reaches } from "../game/encounters";
import { manifests, gatePrice, stationGuard, stationRefusal, stationWeapons, currentNode, applyAction, canTravel, isOutOfFuel, scannedNodes, travelCost, type RunState } from "../game/run";
import { describeTerm } from "./EventScene";
import { verticalRoute, type Point } from "./mapLayout";
import { addButton, scope } from "./ui";
import { drawShipStatus } from "./shipStatus";
import { colors, fontFamily, nodeStyles, viewport } from "./theme";

const laneNames = { dealer: "Weapons dealer", blockade: "Blockade", smugglers: "Smugglers’ gate" };
const nodeRadius = 24;


/** Shows the run's map and lets the player travel along it. */
export class MapScene extends Scene {
  private selection: number[] = [];
  private page = 0;
  private run!: RunState;
  private chart?: GameObjects.Container;
  private markers = new Map<string, GameObjects.Image>();

  /** `viewOnly` draws the route over another screen: nothing on it can be travelled to (T251). */
  constructor(key = "map", private readonly viewOnly = false) {
    super(key);
  }

  init(data: { run: RunState; selection?: number[]; page?: number }): void {
    this.selection = data.selection ?? [];
    this.page = data.page ?? 0;
    this.run = data.run;
    this.markers.clear();
    this.chart = undefined;
  }

  create(): void {
    this.cameras.main.setOrigin(0, 0).setZoom(renderScale);
    if (this.viewOnly) {
      // Hides the paused screen underneath.
      this.add.rectangle(0, 0, viewport.width, viewport.height, colors.background).setOrigin(0).setInteractive();
      this.draw();
    }
    else if (this.run.stage.name === "travel") {
      this.draw();
      if (tutorial.step === "equip" || tutorial.step === "leave") tutorial.step = "travel";
      if (tutorial.step === "travel") hint(this, 40, 464, "Choose the red Battle above Start ↗",
        "Click a connected node to jump. The number on each line is its fuel cost. An event offers a different route.", true);
    }
    else this.drawStation();
  }

  /** Restarting the scene destroys the old game objects, so nothing stale stays clickable. */
  private travelTo(nodeId: string): void {
    const run = applyAction(runConfig, this.run, { type: "travel", to: nodeId });
    if (tutorial.step === "travel") tutorial.step = "power";
    this.showResult(run);
  }

  private showResult(run: RunState): void {
    if (run.stage.name === "travel" || run.stage.name === "station" || run.stage.name === "victory") this.scene.restart({ run });
    else if (run.stage.name === "battle" || run.stage.name === "event") this.scene.start(run.stage.name, { run });
    else this.scene.start("port", { run });
  }

  private drawStation(): void {
    const { stage } = this.run;
    if (stage.name !== "station" && stage.name !== "victory") return;
    this.add.image(0, 0, chartTexture(this, this.run)).setOrigin(0).setScale(2);
    drawShipStatus(this, this.run, stage.name === "station" ? run => this.scene.restart({ run }) : undefined);
    scope(this, 220, 106, 840, 528);
    if (stage.name === "victory") {
      this.addText(640, 275, "Victory  ·  Three acts complete", 34);
      this.addText(640, 345, `${stage.ship.design.name} cleared the final gate. The gate has filed a complaint.`, 21);
      drawRunSummary(this, this.run, 403);
      addButton(this, { x: 525, y: 460, width: 230, height: 48 }, "New run", () => this.scene.start("shipSelect"), true, true);
      return;
    }
    const dealer = stage.lane === "dealer";
    const guard = stationGuard(this.actConfig(), stage.lane);
    this.addText(640, 140, `ACT ${this.run.act}    /    HYPERJUMP`, 15).setColor(colors.mutedText);
    this.addText(640, 185, laneNames[stage.lane], 34);
    this.addText(640, 233, dealer ? "The dealer wants two spare weapons. Keep one installed." :
      `Passage costs ${gatePrice} credits. You have ${this.run.credits}.`, 20);
    const guns = stationWeapons(stage.ship);
    const ids = this.selection;
    const refusal = stationRefusal(this.run, ids);
    const refresh = (selection: number[], page = this.page) => this.scene.restart({ run: this.run, selection, page });
    if (dealer) {
      const first = this.page * 8;
      guns.slice(first, first + 8).forEach(({ uid, module, upgrades }, i) => {
        const picked = ids.includes(uid);
        const installed = stage.ship.installed.some(m => m.uid === uid);
        const label = `${picked ? "✓ " : ""}${baseModule({ uid, module, upgrades }).name} · ${installed ? "fitted" : "packed"} #${uid}`;
        addButton(this, { x: 293 + i % 2 * 353, y: 266 + Math.floor(i / 2) * 40, width: 340, height: 34 }, label,
          () => {
            if (picked) refresh(ids.filter(id => id !== uid));
            else if (ids.length < 2) refresh([...ids, uid]);
          }, picked || ids.length < 2, picked);
      });
      if (first) addButton(this, { x: 246, y: 320, width: 36, height: 42 }, "<", () => refresh(ids, this.page - 1));
      if (guns.length > first + 8) addButton(this, { x: 997, y: 320, width: 36, height: 42 }, ">", () => refresh(ids, this.page + 1));
    } else {
      this.add.image(640, 341, markerTexture(this, "elite")).setScale(5);
    }
    this.addText(640, 454, refusal ?? (dealer ? "Confirm to surrender the two highlighted weapons." :
      `After payment you keep ${this.run.credits - gatePrice} credits.`), 18).setColor(refusal ? "#ffc56e" : "#71e5be");
    this.addText(640, 495, `Or fight the ${guard.name}  ·  ${guard.hull} hull  ·  Win to pass. Defeat ends the run.`, 17);
    addButton(this, { x: 311, y: 547, width: 310, height: 46 }, dealer ? "Hand over two weapons" : `Pay ${gatePrice} credits`, () => {
      if (!refusal) this.showResult(applyAction(runConfig, this.run, { type: "payStation", weapons: ids }));
    }, !refusal, !refusal);
    addButton(this, { x: 659, y: 547, width: 310, height: 46 }, "Fight for passage", () =>
      this.showResult(applyAction(runConfig, this.run, { type: "fightStation" })));
  }

  private actConfig() {
    return runConfig.laterActs?.[(this.run.act ?? 1) - 2] ?? runConfig;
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
    this.drawManifests(positions);
    this.drawPassenger(positions);
    this.chart = this.add.container(0, route.home, this.children.getChildren().slice(start));
    this.enablePan(this.chart, route, sky);
    this.drawStatus();
    this.drawPassengerNote();
  }

  /** Says where the passenger is going, since the stop may be off the screen. */
  private drawPassengerNote(): void {
    const passenger = this.run.stage.name === "travel" ? this.run.stage.ship.passenger : undefined;
    const news = this.run.news;
    const { escort } = this.run;
    if (escort) this.addText(1100, 92, `Escort: ${escort.name}`, 15).setColor("#9be8b0").setPadding(10, 4).setDepth(10);
    if (!passenger && !news) return;
    const stop = passenger && this.run.map[passenger.to]!;
    const ahead = stop && stop.layer - currentNode(this.run).layer;
    const note = !passenger ? news! : reaches(this.run.map, this.run.currentNodeId, passenger.to)
      ? `Passenger for the ${nodeStyles[stop!.kind].label.toLowerCase()} ${ahead} jump${ahead === 1 ? "" : "s"} ahead. Pan up to see it.`
      : "Your passenger's stop is out of reach. They get off at the next shop.";
    this.addText(640, 92, note, 15).setColor("#ffd76a").setPadding(10, 4).setDepth(10);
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
    addButton(this, { x: 1106, y: 658, width: 156, height: 36 }, "Return to ship", () => pan(route.home));
    let drag: { x: number; y: number; offset: number; moved: boolean; target?: string } | undefined;
    const inChart = (p: Input.Pointer) => p.worldY > 72 && p.worldY < 640;
    const target = (over: GameObjects.GameObject[]) =>
      this.viewOnly ? undefined : [...this.markers].find(([id, marker]) => over.includes(marker) && canTravel(this.run, id))?.[0];
    this.input.on("pointerdown", (p: Input.Pointer, over: GameObjects.GameObject[]) => {
      drag = inChart(p) ? { x: p.worldX, y: p.worldY, offset: chart.y, moved: false, target: target(over) } : undefined;
    });
    this.input.on("pointermove", (p: Input.Pointer) => {
      if (!drag || !p.isDown) return;
      if (Math.hypot(p.worldX - drag.x, p.worldY - drag.y) > 5) drag.moved = true;
      if (drag.moved) pan(drag.offset + p.worldY - drag.y);
    });
    this.input.on("pointerupoutside", () => { drag = undefined; });
    this.input.on("pointerup", (p: Input.Pointer, over: GameObjects.GameObject[]) => {
      const press = drag;
      drag = undefined;
      if (press?.target && !press.moved && inChart(p) && Math.hypot(p.worldX - press.x, p.worldY - press.y) <= 5 &&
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
    const exit = node.kind === "boss" ? node.lane : undefined;
    const label = exit ? laneNames[exit] : node.elite ? "Elite" : nodeStyles[node.kind].label;
    if (node.lane && node.layer === laneStart(runConfig.map)) {
      this.addText(position.x, position.y - 42, laneNames[node.lane], 16)
        .setBackgroundColor("#04101a").setPadding(6, 0).setColor("#74e7cf");
    }
    const icon = exit === "dealer" ? "shop" : exit === "smugglers" || node.elite ? "elite" : node.kind;
    const isCurrent = node.id === this.run.currentNodeId;
    const isOpen = canTravel(this.run, node.id);

    const { x, y } = position;
    const frame = this.add.graphics();
    frame.fillStyle(colors.background, 0.9).fillRoundedRect(x - 25, y - 25, 50, 50, 9);
    if (isCurrent || isOpen) {
      frame.lineStyle(isCurrent ? 4 : 1, isCurrent ? colors.good : colors.route)
        .strokeRoundedRect(x - 26, y - 26, 52, 52, 9);
    }
    const marker = this.add.image(x, y, markerTexture(this, icon)).setScale(2);
    this.markers.set(node.id, marker);
    marker.setAlpha(isCurrent || isOpen ? 1 : 0.78);
    if (isOpen && !this.viewOnly) {
      marker.setInteractive({ useHandCursor: true });
      marker.on("pointerover", () => marker.setScale(2.3));
      marker.on("pointerout", () => marker.setScale(2));
    }
    this.addText(position.x, position.y + nodeRadius + 16, label, 16)
      .setBackgroundColor("#04101a").setPadding(6, 0);
  }

  /** Marks the passenger's stop, and every next jump that would leave it behind. */
  private drawPassenger(positions: Map<string, Point>): void {
    const passenger = this.run.stage.name === "travel" ? this.run.stage.ship.passenger : undefined;
    if (!passenger) return;
    const here = currentNode(this.run);
    const mark = (id: string, text: string, color: string) => {
      const at = positions.get(id);
      if (at) this.addText(at.x, at.y - nodeRadius - 12, text, 14).setColor(color).setPadding(6, 1).setDepth(2);
    };
    mark(passenger.to, "Passenger stop", "#ffd76a");
    if (!reaches(this.run.map, here.id, passenger.to)) return;
    for (const { to } of here.connections) if (!reaches(this.run.map, to, passenger.to)) mark(to, "Misses passenger", "#ffb4b4");
  }

  /** The stock badge pins the preview without committing fuel to the trip. */
  private drawManifests(positions: Map<string, Point>): void {
    let pinned: GameObjects.Text | undefined;
    for (const [id, stock] of manifests(runConfig.port, this.run)) {
      const { x, y } = positions.get(id)!;
      const badge = this.addText(x, y - 41, "STOCK", 13)
        .setBackgroundColor("#154455").setColor("#8df5e0").setPadding(6, 2)
        .setInteractive({ useHandCursor: true });
      const lines = ["SHOP MANIFEST", ...[...stock.modules, ...stock.items].map(o => o.goods.name + "   " + o.price + " cr")];
      if (stock.supply) lines.push(stock.supply.name + "   " + stock.supply.price + " cr");
      const card = this.addText(x, y, lines.join("\n"), 16)
        .setOrigin(0, 0).setBackgroundColor("#0b2936").setPadding(14, 10).setLineSpacing(4).setVisible(false);
      card.setX(x > viewport.width / 2 ? x - 44 - card.width : x + 44);
      const show = () => {
        if (!this.chart || pinned) return;
        card.setY(Math.max(80 - this.chart.y, Math.min(628 - this.chart.y - card.height, y - card.height / 2)));
        this.chart.bringToTop(card);
        card.setVisible(true);
      };
      const marker = this.markers.get(id)!;
      if (!marker.input) marker.setInteractive();
      for (const target of [badge, marker]) {
        target.on("pointerover", show).on("pointerout", () => { if (pinned !== card) card.setVisible(false); });
      }
      badge.on("pointerdown", () => {
        pinned?.setVisible(false);
        pinned = undefined;
        show();
        pinned = card;
      });
      this.input.on("pointerdown", (_p: Input.Pointer, over: GameObjects.GameObject[]) => {
        if (pinned === card && !over.includes(badge)) {
          card.setVisible(false);
          pinned = undefined;
        }
      });
    }
  }

  /** What a Sensor mast sees: the name under the node, and an event's odds on hover. */
  private drawScans(positions: Map<string, Point>): void {
    for (const id of scannedNodes(this.run)) {
      const { x, y } = positions.get(id)!;
      const { encounter, kind, enemySeed } = this.run.map[id]!;
      const foe = kind === "battle" ? this.actConfig().enemies.find(enemy => enemy.id === encounter) : undefined;
      const fleet = foe && enemySeed !== undefined ? encounterFleet(foe, { ...this.run.map[id]!, enemySeed }) : undefined;
      const faction = foe && runConfig.factions?.find(candidate => candidate.enemies.includes(foe.id));
      const found = kind === "battle"
        ? [fleet && fleet.length > 1 && !fleet[1]!.frame?.support ? `×${fleet.length}` : fleet?.[0].frame?.size, foe!.name,
          fleet?.[1]?.frame?.support && `+ ${fleet[1].name}`].filter(Boolean).join(" ") + (faction ? `\n${faction.short}` : "")
        : this.actConfig().events.find((event) => event.id === encounter)!.name;
      // Columns are close together, so a long name takes two lines.
      this.addText(x, y + nodeRadius + 24, found, 13)
        .setOrigin(0.5, 0)
        .setColor("#9be8b0")
        .setAlign("center")
        .setWordWrapWidth(84)
        .setLineSpacing(-3)
        .setBackgroundColor("#071b26");
      const event = kind === "event" ? this.actConfig().events.find((candidate) => candidate.id === encounter) : undefined;
      // Hovering tells an event's odds, or what a fight's faction does (T273).
      if (!event && !faction) continue;
      const lines = !event ? [faction!.name, `${faction!.bonus}: ${faction!.sentence}`] : event.choices.map((choice) => {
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
      if (!event) odds.setWordWrapWidth(420);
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
    if (this.viewOnly) this.addText(20, 34, `Route   ·   ${this.run.fuel} fuel`, 20).setOrigin(0, 0.5);
    else drawShipStatus(this, this.run, (run) => this.scene.restart({ run }));
    const footerY = viewport.height - 44;
    const outcome = this.viewOnly ? undefined : this.outcome();
    if (!outcome) {
      const current = currentNode(this.run).lane;
      const act = this.actConfig();
      const terms = { dealer: "2 spare weapons or fight", blockade: "Beat " + act.boss.name, smugglers: gatePrice + " credits or fight" };
      lanes.forEach((lane, i) => {
        const x = 264 + i * 376;
        const active = !current || current === lane;
        this.addText(x, 658, laneNames[lane], 16).setColor(active ? "#74e7cf" : colors.mutedText);
        this.addText(x, 679, terms[lane], 15).setColor(active ? colors.text : colors.mutedText);
      });
      this.addText(640, 705, `Act ${this.run.act ?? 1}   ·   ${current ? laneNames[current] : `Choose a lane at jump ${laneStart(runConfig.map)}`}   ·   Drag or scroll to pan   ·   Numbers show fuel cost`, 14)
        .setColor(colors.mutedText);
      return;
    }
    this.add.rectangle(640, 356, 1280, 568, 0x040818, 0.7).setDepth(11).setInteractive();
    drawRunSummary(this, this.run, 370);
    this.addText(viewport.width / 2, footerY - 22, outcome, 22);
    this.addText(viewport.width / 2, footerY + 14, "New run", 22)
      .setBackgroundColor("#134050")
      .setPadding(14, 6)
      .setInteractive({ useHandCursor: true })
      .on("pointerdown", () => this.scene.start("shipSelect"));
  }

  private outcome(): string | undefined {
    if (isOutOfFuel(this.run)) return "Out of fuel. The run is over. The view is excellent.";
    return undefined;
  }

  private addText(x: number, y: number, text: string, size: number) {
    return this.add
      .text(x, y, text, { resolution: renderScale, fontFamily, fontSize: size, color: colors.text, backgroundColor: "#04101a" })
      .setVertexRoundMode("full")
      .setOrigin(0.5);
  }
}
