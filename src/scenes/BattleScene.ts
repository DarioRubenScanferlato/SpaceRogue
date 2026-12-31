import { closesOnEscape } from "./escape";
import { claimCopy, copyNote, copyTargets } from "./copies";
import { hint, tutorial } from "./tutorial";
import { renderScale } from "./theme";
import { drawRunSummary } from "./runSummary";
import { itemIcon } from "./itemInspection";
import { moduleInspection, onDeck } from "./moduleInspection";
import { GRID_H } from "../game/hull";
import { Scene, type GameObjects } from "phaser";
import { litOfCell } from "./chargeSegments";
import { bindPowerControl, cellWidthFor, controlWidth, drawPowerControl, energyCells } from "./powerCells";
import { runConfig } from "./runConfig";
import { tip } from "./tips";
import { blackoutWarning,
  opponents,
  canBurst,
  defenceSteps,
  shieldMultiplier,
  volleyCost,
  allocationLimit,
  energyFlow,
  evasionOf,
  maxAllocation,
  maxShield,
  shieldPoints,
  spareRate,
  enemyShotSeconds,
  outputRate,
  stepSeconds,
  type BattleEvent,
  type BattleReactor,
  type BattleShield,
  type BattleState,
  type BattleDevice,
  type BattleWeapon,
  type BattleWorkshop,
  releaseBlocked,
  volleyOf,
 haste,
} from "../game/battle";
import { Rejected } from "../game/rejected";
import type { Prize } from "../game/event";
import { interviewOptions } from "../game/interview";
import { advanceBattle, applyAction, battleReport, currentNode, escapeSecondsLeft, type RunState } from "../game/run";
import { cargoCapacity, cargoPerModuleCell, cargoUsed, cellsOf, coveredCells, type Consumable, type Ship } from "../game/ship";
import { drawShipStatus } from "./shipStatus";
import { lookOfEnemy } from "./art/fleet";
import { playerNozzles } from "./art/generatedShip";
import { fly, type Flight } from "./flight";
import { paintDamage } from "./damage";
import { ShieldView } from "./shieldView";
import { describeSupply } from "./supplies";
import { timingHint } from "./timingHint";
import { allyTexture, chartTexture, rewardTexture, itemTexture, moduleTexture } from "./art/textures";
import { lookOf } from "./art/shots";
import { burnPuff, explode, fire } from "./effects";
import { deckPosition, drawEnemyShip, drawGrid, gridWidth } from "./shipView";
import { describeEffect, moduleNotes, moduleStats } from "./stats";
import { colors, moduleStyles, viewport } from "./theme";
import { addDescription, addButton, addShape, addText, scope } from "./ui";

function moduleStatus(module?: { slowLeft?: number; stunLeft?: number }): string {
  return ([["Stun", module?.stunLeft], ["Slow", module?.slowLeft]] as const)
    .flatMap(([name, left]) => (left ? [`${name} ${(left * stepSeconds).toFixed(1)}s`] : []))
    .join(" · ");
}

function limits(reactor: Pick<BattleReactor, "brownouts">): string {
  return reactor.brownouts ? "Brownout " + reactor.brownouts.map(effect =>
    `−${effect.reduction}/s ${(effect.left * stepSeconds).toFixed(1)}s`).join("  ") : "";
}

const player = { x: 24, width: 560 };
const enemy = { x: 696, width: 560 };
/** Overheat damage and the stacks still on a hull. */
const heatColor = "#ff7a2f";
function shieldReadout(shield: BattleShield, battle: BattleState) {
  if (typeof shield.restores === "object") {
    const { minCooldown, points, decaySeconds } = shield.restores;
    const interval = Math.round(decaySeconds / stepSeconds);
    const left = interval - battle.step % interval;
    const gain = shield.stunLeft ? "Stunned" : `+${points} on ${minCooldown}s+ volley`;
    const loss = shield.points ? ` · −1 in ${(left * stepSeconds).toFixed(1)}s` : "";
    return { short: shield.stunLeft ? "Stunned" : shield.points ? `−1 in ${(left * stepSeconds).toFixed(1)}s` : "", text: gain + loss, progress: shield.points / shield.capacity };
  }
  const full = shield.points >= shield.capacity;
  const needed = shield.restores ? shield.cooldownSteps : shield.energyPerShot;
  const progress = full ? 1 : needed ? Math.min(1, shield.charge / needed) : 0;
  const rate = shield.burstSteps && shield.allocation ? shieldMultiplier : 1;
  const seconds = Number((shield.cooldownSteps * stepSeconds / rate).toFixed(1));
  const price = shield.restores === "onFuel" ? "1 fuel / 2 pts" :
    shield.restores === "atStoreCap" ? "full store" : `${Number((shield.energyPerShot / rate).toFixed(2))} energy`;
  const reactor = battle.reactors.find(r => r.uid === shield.reactorUid);
  const percent = `${Math.floor(progress * 100)}%`;
  let text = `${percent} · ${price} / ${seconds}s`;
  if (shield.emergency) text = `Below half hull · ${shield.emergency.energy} energy`;
  else if (shield.restores === "never") text = shield.points ? "No recharge" : "Spent";
  else if (full) text = "Full · idle";
  else if (shield.stunLeft) text = "Stunned · paused";
  else if (shield.restores === "onFuel" && progress === 1) text = "Needs 1 fuel";
  else if (shield.restores === "atStoreCap" && reactor && reactor.energy < reactor.energyCap - 1e-9)
    text = `${Math.floor(progress * 100)}% · needs full store`;
  else if (!shield.restores && !shield.allocation && !shield.freeRate) text = `${Math.floor(progress * 100)}% · no power`;
  // The price and the time are the long part: the card has them.
  const short = text.startsWith(`${percent} · ${price}`) ? percent : shield.emergency ? "Below half hull" : text;
  return { short, text, progress: shield.restores === "never" ? Number(shield.points > 0) : progress };
}

/** Where a module's power cells start, from the left edge of the player's side, and the room they have. */
const controlAt = { x: 412, room: 148 };
/** Charge bars that are marked in energy, short of the control. */
const trackWidth = 338;
/** Where a Plasma gun's Release button sits, in place of the end of its charge bar. */
const releaseAt = { x: 228, width: 112 };

/** Energy a second, without a tail of rounding errors. */
const amount = (value: number) => String(Math.round(value * 100) / 100);
const signed = (value: number) => `${value > 0 ? "+" : ""}${amount(value)}`;

/** Shows the fight and sends the player's energy settings. The rules decide everything. */
export class BattleScene extends Scene {
  private run!: RunState;
  private aiming?: number;
  private droneIcons = new Map<number, GameObjects.Graphics>();

  private droneX(index: number): number {
    return this.droneIcons.size === 1 ? 764 : 701 + index * 88;
  }
  private paused = true;
  private speed = 1;
  /** Time not yet turned into steps, in seconds. */
  private waiting = 0;
  private bars!: GameObjects.Graphics;
  private labels = new Map<string, GameObjects.Text>();
  private allyImage?: GameObjects.Image;
  private finished = false;
  private resultParts: GameObjects.GameObject[] = [];
  /** When each notice still on screen will be gone. */
  private notices: number[] = [];
  /** The supplies of a reward the player has chosen to leave. */
  private leaving = new Set<string>();
  private sorting = false;
  private showStatus!: (run: RunState) => void;
  /** Where the rows of powered modules are. They move down and close up on a crowded ship. */
  private powerHint?: () => void;
  private weaponTop = 398;
  /** How much taller than its least the flight area is, from room the module rows don't need. */
  private extra = 0;
  /** The height shots cross at. */
  private lane = 196;
  private rowHeight = 62;

  /** Too close for a second line under a charge bar. */
  private get close() {
    return this.rowHeight < 57;
  }

  /** Too close even for a name above its bar at the usual size: smaller text and a thinner bar. */
  private get tight() {
    return this.rowHeight < 44;
  }

  /** Where a row's charge bar is, and how thick. */
  private barTop(row: number) {
    return this.weaponTop + (this.tight ? 18 : 26) + row * this.rowHeight;
  }

  private get barHeight() {
    return this.tight ? 8 : 12;
  }

  /** Where a Plasma gun's Release button starts. */
  private get releaseX() {
    return this.tight ? releaseAt.x - 28 : releaseAt.x;
  }

  /** Bars stop short of the figure beside them, which a tight row moves in to clear the rate. */
  private get trackWidth() {
    return this.tight ? 288 : trackWidth;
  }
  /** The reactor whose balance is being looked at. */
  private hovered?: number;
  private tooltip!: GameObjects.Graphics;
  /** The chip after each module's name, which opens its card. */
  private moduleChips = new Map<number, GameObjects.Text>();
  private tips: Partial<Record<"shield" | "behaviour" | "aiming" | "plating", ReturnType<typeof tip>>> = {};
  /** The facing edges of the two ships, which shots travel between. */
  private guns = { player: 0, enemy: 0 };
  /** The middle of each ship, where it blows up. */
  private centres = { player: { x: 0, y: 0 }, enemy: { x: 0, y: 0 } };
  /** Shots drawn so far. */
  private shots = 0;

  constructor() {
    super("battle");
  }

  init(data: { run: RunState }): void {
    this.run = data.run;
    this.aiming = undefined;
    this.droneIcons.clear();
    this.fleetImages = [];
    this.shields = { enemies: [] };
    this.choosing = false;
    this.paused = true;
    this.speed = 1;
    this.waiting = 0;
    this.finished = false;
    this.labels = new Map();
    this.moduleChips = new Map();
    this.tips = {};
    this.resultParts = [];
    this.leaving = new Set();
    this.sorting = false;
    this.hovered = undefined;
  }

  create(): void {
    this.cameras.main.setOrigin(0, 0).setZoom(renderScale);
    const { battle, ship } = this.stage();
    const top = Math.max(398, 292 + battle.reactors.length * 46);
    const rows = battle.weapons.length + battle.shields.length + battle.devices.length + (battle.workshops?.length ?? 0);
    // Set once as the fight starts, so the layout holds still through it.
    this.extra = Math.max(0, Math.min(128, 652 - top - 62 * Math.max(1, rows, battle.enemy.weapons.length)));
    this.weaponTop = top + this.extra;
    this.lane = 196 + (battle.escorts ? Math.min(42, this.extra / 2) : this.extra / 2);
    this.rowHeight = Math.min(62, (652 - this.weaponTop) / Math.max(1, rows));
    addText(this, 24, 2, "Battle", 14).setDepth(1);
    this.showStatus = drawShipStatus(this, this.run, currentNode(this.run).kind === "boss" ? undefined : next => {
      this.run = next;
      this.showStatus(next);
      this.showResult("won");
    });
    scope(this, 16, 110, 1248, 158 + this.extra);
    this.drawSky();
    this.drawPlayer(ship, battle);
    this.drawAlly(battle);
    this.drawEnemy(battle);
    this.powerHint = tutorial.step === "power" && rows > 0
      ? hint(this, 305, this.weaponTop - 43, "Change a module's power ↓",
        "Click a cell to set it, or the switch for off. The wheel moves one step. Keep your gun powered to shoot. Press Space to start or pause.", true)
      : undefined;
    addButton(this, { x: 24, y: 660, width: 130, height: 40 }, "", () => this.toggle());
    this.label("pause", 89, 680, 16).setOrigin(0.5);
    addButton(this, { x: 162, y: 660, width: 100, height: 40 }, "", () => this.changeSpeed());
    this.label("speed", 212, 680, 15).setOrigin(0.5);
    tip(this, 271, 670).set("?", "Space starts and pauses the fight.\nKeys 1, 2 and 4 set the speed.");
    if (escapeSecondsLeft(this.run) !== undefined) {
      addButton(this, { x: 310, y: 660, width: 265, height: 40 }, "", () => {
        if (escapeSecondsLeft(this.run) !== 0) return;
        this.finished = true;
        this.scene.start("map", { run: applyAction(runConfig, this.run, { type: "escape" }) });
      });
      this.label("escape", 442, 680, 15).setOrigin(0.5);
    }
    const supplies = (runConfig.port.consumables ?? []).filter(item =>
      item.id !== "patch-kit" && this.run.consumables?.some(c => c.id === item.id));
    this.label("message", 598, 635, 14, "#ffb4b4");
    this.label("marked", enemy.x + enemy.width, battle.escorts ? 88 : 140, 14, "#ffd76a").setOrigin(1, 0);
    this.label("activeChaff", player.x + player.width, 120, 14, "#8fe0b4").setOrigin(1, 0);
    this.compactSupplies = supplies.length > 4;
    const slot = Math.min(166, Math.floor(664 / Math.max(1, supplies.length)));
    supplies.forEach((item, index) => {
      const x = 598 + index * slot;
      const button = addButton(this, { x, y: 660, width: slot - 6, height: 40 }, "", () => {
        if (this.finished) return;
        if (item.id === "decoy-crate" && !this.stage().battle.decoy && this.run.goods.length &&
            this.run.consumables?.some(c => c.id === item.id)) this.pickSacrifice();
        else if (item.id === "exit-interview" && this.run.consumables?.some(c => c.id === item.id)) this.pickModule();
        else this.spend(item.id);
      });
      button.on("pointerover", () => {
        const info = this.labels.get("message")!;
        info.setText(item.name + " · " + describeSupply(item)).setColor("#96eadd");
        info.setScale(Math.min(1, 655 / info.width));
      }).on("pointerout", () => {
        const info = this.labels.get("message")!;
        if (info.text.startsWith(item.name + " · ")) info.setText("");
      });
      this.add.image(x + 21, 680, itemTexture(this, item.id));
      this.label(item.id, x + (slot + 30) / 2, 680, 13).setOrigin(0.5);
    });
    this.bars = this.add.graphics();
    // Over the rows of modules, which it covers while it shows.
    this.tooltip = this.add.graphics().setDepth(5);
    this.label("tooltip", player.x + 56, 0, 14).setDepth(6).setLineSpacing(6);
    this.input.keyboard?.on("keydown", (event: KeyboardEvent) => {
      if (event.repeat || event.ctrlKey || event.altKey || event.metaKey || this.finished || this.choosing) return;
      if (event.code === "Space") this.toggle();
      if (event.key === "1" || event.key === "2" || event.key === "4") this.changeSpeed(Number(event.key));
    });
    this.redraw();
  }

  override update(time: number, delta: number): void {
    if (this.run.stage.name === "battle") this.flight?.update(time, 1 + evasionOf(this.run.stage.battle));
    if (this.paused || this.finished) return;
    // A long stall, such as a hidden tab, isn't played back all at once.
    this.waiting = Math.min(this.waiting + (delta / 1000) * this.speed, 1);
    const due = Math.floor(this.waiting / stepSeconds);
    if (due === 0) return;
    this.waiting -= due * stepSeconds;
    const { state, events } = advanceBattle(this.run, due);
    this.run = state;
    for (const event of events) this.animate(event);
    this.redraw();
  }

  private flight?: Flight;
  private showDamage?: (lost: number) => void;
  /** Charge shown over each module of the ship, and where those modules are (T260). */
  private deckCharge?: { paint: GameObjects.Graphics; cells: Map<number, { x: number; y: number }[]>; left: number; top: number; cell: number };

  /** The same charge, faintly over the module on the ship. */
  private chargeModule(uid: number, fraction: number): void {
    const deck = this.deckCharge;
    const cells = deck?.cells.get(uid);
    if (!deck || !cells || fraction <= 0) return;
    const first = Math.min(...cells.map(at => at.x));
    const columns = Math.max(...cells.map(at => at.x)) - first + 1;
    for (const at of cells) {
      const lit = litOfCell(fraction, columns, at.x - first);
      if (!lit) continue;
      // Inset from the art's edge, with a bright rim so it shows on pale and blue modules too.
      const x = deck.left + at.x * deck.cell + 1, y = deck.top + at.y * deck.cell + 1, width = (deck.cell - 2) * lit;
      deck.paint.fillStyle(0x8fdcff, 0.38).fillRect(x, y, width, deck.cell - 2).fillStyle(0xe8fbff, 0.95).fillRect(x, y + deck.cell - 4, width, 2);
    }
  }

  private stage() {
    if (this.run.stage.name !== "battle") throw new Error("There is no battle");
    return this.run.stage;
  }

  private label(key: string, x: number, y: number, size: number, color?: string): GameObjects.Text {
    const text = addText(this, x, y, "", size, color);
    this.labels.set(key, text);
    return text;
  }

  private write(key: string, text: string): void {
    this.labels.get(key)?.setText(text);
  }

  /** A side's effects and defences, on its hull bar, where no name or number can run into them (T290). */
  private statusChip(key: string, x: number, side: "left" | "right", color = heatColor): void {
    this.label(key, x - 3, 97, 14, color).setOrigin(side === "left" ? 0 : 1, 0.5)
      .setBackgroundColor("#101b2a").setPadding(6, 0).setDepth(1).setVisible(false);
  }

  /** Shrinks a ship's name only if its numbers would otherwise reach it. */
  private fitName(name: string, numbers: string): void {
    const title = this.labels.get(name), figures = this.labels.get(numbers);
    if (title && figures) title.setScale(Math.min(1, (figures.x - figures.width - 12 - title.x) / title.width));
  }

  private writeStatus(key: string, text: string): void {
    this.labels.get(key)?.setText(text).setVisible(!!text);
  }

  private spend(id: Consumable["id"], good?: string, target?: string): void {
    const message = this.labels.get("message")!;
    message.setScale(1).setColor("#ffb4b4");
    try {
      this.run = applyAction(runConfig, this.run, { type: "useConsumable", id, good, target });
      message.setText("");
      this.redraw();
    } catch (error) {
      if (!(error instanceof Rejected)) throw error;
      message.setText(error.message);
    }
  }

  private compactSupplies = false;
  private choosing = false;

  private pickModule(): void {
    const choices = interviewOptions(runConfig, this.run);
    const first = choices[0];
    if (!first) {
      this.write("message", this.stage().marked ? "A module is already marked" : "No recoverable modules");
      return;
    }
    const wasPaused = this.paused;
    this.paused = true;
    this.choosing = true;
    const start = this.children.list.length;
    const height = 206 + choices.length * 82;
    const top = 360 - height / 2;
    const close = (target?: string) => {
      for (const part of parts) part.destroy();
      this.choosing = false;
      this.paused = wasPaused;
      if (target) this.spend("exit-interview", undefined, target);
      this.redraw();
    };
    closesOnEscape(this.add.rectangle(640, 360, 1280, 720, 0x020b15, 0.85).setInteractive(), () => close(), 2);
    this.add.rectangle(640, 360, 686, height, 0x0b2637).setStrokeStyle(2, colors.route);
    addText(this, 324, top + 20, "Exit Interview", 24);
    addText(this, 956, top + 24, first.room + " cargo free after use", 16, "#88e7da").setOrigin(1, 0);
    addText(this, 324, top + 59, first.credits ? `Win to pack one module in place of ${first.credits} base credits.` : "Win to pack one module in place of your bonus choice.", 18);
    addText(this, 324, top + 86, first.credits ? "If it no longer fits, keep the credits. Escape pays nothing." : "If it no longer fits, keep the choice. Escape pays nothing.", 15, colors.mutedText);
    choices.forEach(({ module, size, fits }, index) => {
      const y = top + 122 + index * 82;
      this.add.rectangle(640, y + 36, 636, 72, 0x102f40).setStrokeStyle(1, colors.connection);
      const sprite = this.add.image(370, y + 36, moduleTexture(this, module));
      sprite.setScale(Math.min(1, 72 / sprite.width, 56 / sprite.height));
      const detail = module.type === "weapon" && !module.echo ?
        `${module.shots} × ${module.damage} damage · ${module.cooldownSeconds}s · ${module.energyPerShot} energy` +
          (module.piercing ? " · pierces" : module.overheat ? ` · +${module.overheat} heat` : "") :
        module.type === "shield" ? `${module.capacity} shield · restores 1 every ${module.restoreSeconds}s` : moduleNotes(module);
      addText(this, 420, y + 11, module.name, 18);
      const stats = addText(this, 420, y + 40, detail, 14, colors.mutedText);
      stats.setScale(Math.min(1, 345 / stats.width));
      addButton(this, { x: 778, y: y + 15, width: 164, height: 42 },
        fits ? `Mark · ${size} cargo` : `Needs ${size} cargo`, () => { if (fits) close(module.id); }, fits, fits);
    });
    addButton(this, { x: 556, y: top + height - 60, width: 168, height: 38 }, "Cancel", () => close());
    const parts = this.children.list.slice(start);
    for (const part of parts) (part as GameObjects.Text | GameObjects.Image | GameObjects.Rectangle).setDepth(20);
  }

  private pickSacrifice(): void {
    const wasPaused = this.paused;
    this.paused = true;
    this.choosing = true;
    const start = this.children.list.length;
    closesOnEscape(this.add.rectangle(640, 360, 1280, 720, 0x020b15, 0.8).setInteractive(), () => close(), 2);
    this.add.rectangle(640, 360, 572, 258, 0x0b2637).setStrokeStyle(2, colors.route);
    addText(this, 640, 267, "Decoy Crate", 23).setOrigin(0.5);
    addText(this, 640, 304, "Jettison one unit to divert the next volley. It was a good unit.", 17).setOrigin(0.5);
    const close = (good?: string) => {
      for (const part of parts) part.destroy();
      this.choosing = false;
      this.paused = wasPaused;
      if (good) this.spend("decoy-crate", good);
      this.redraw();
    };
    this.run.goods.forEach(({ good, units }, i, all) => {
      const x = 640 - all.length * 88 + i * 176;
      addButton(this, { x, y: 343, width: 168, height: 46 }, good.name + " ×" + units, () => close(good.id), true, true);
    });
    addButton(this, { x: 556, y: 416, width: 168, height: 38 }, "Cancel", () => close());
    const parts = this.children.list.slice(start);
    for (const part of parts) (part as GameObjects.Text | GameObjects.Rectangle).setDepth(20);
  }

  private toggle(): void {
    if (this.choosing) return;
    this.paused = !this.paused;
    this.redraw();
  }

  private changeSpeed(speed = this.speed === 4 ? 1 : this.speed * 2): void {
    this.speed = speed;
    this.redraw();
  }

  /** Gives a module the energy asked for, or as much of it as its reactor has to spare. */
  private setPower(uid: number, asked: number): void {
    const { battle } = this.stage();
    if (battle.outcome || this.choosing) return;
    const module = this.powered(uid);
    const reactor = battle.reactors.find((candidate) => candidate.uid === module.reactorUid)!;
    const given = Math.min(asked, allocationLimit(battle, reactor, module));
    this.write("message", given < asked ? `No spare energy in ${reactor.name}` : "");
    if (given === module.allocation) return;
    try {
      this.run = applyAction(runConfig, this.run, { type: "allocate", uid, energyPerSecond: given });
      if (this.powerHint) {
        this.powerHint();
        this.powerHint = undefined;
        tutorial.step = undefined;
      }
    } catch (error) {
      if (!(error instanceof Rejected)) throw error;
      this.write("message", error.message);
    }
    this.redraw();
  }

  private inspection!: ReturnType<typeof moduleInspection>;

  private enableInspection(ship: Ship, moving: GameObjects.GameObject[]): void {
    const grid = this.playerGrid(ship);
    for (const installed of ship.installed) {
      const subject = onDeck(ship, installed, grid);
      subject.live = () => {
        const { battle } = this.stage();
        const shield = battle.shields.find(s => s.uid === installed.uid);
        const drive = battle.devices.find(d => d.uid === installed.uid);
        const shop = battle.workshops?.find(w => w.uid === installed.uid);
        const part = shield ?? drive;
        const gives = drive && !drive.job && !drive.drone ? `${Math.round(drive.evasion * 100)}% ${drive.vanes ? "base " : ""}evasion for ${drive.upkeep} energy a second` : "";
        return [
          shield ? `${shield.points}/${shield.capacity} pts · ${shieldReadout(shield, battle).text}` : "",
          gives,
          shop ? (shop.job === "repair" ? "Restores hull." : "Makes ammo.") : "",
          part && canBurst(part) ? timingHint(part).long : "",
        ].filter(Boolean).join("\n");
      };
      const select = () => {
        if (subject.module.type !== "weapon" || (!this.droneIcons.size && !this.fleetImages.length) || this.stage().battle.outcome) return;
        this.aiming = this.aiming === installed.uid ? undefined : installed.uid;
        this.redraw();
      };
      for (const { x, y } of coveredCells(installed)) {
        const zone = this.add.zone(grid.x + x * grid.cell, grid.y + y * grid.cell, grid.cell, grid.cell)
          .setOrigin(0).setInteractive().on("pointerdown", select);
        moving.push(zone);
        this.inspection.bind(zone, subject);
      }
      const title = this.labels.get(`title${installed.uid}`);
      if (title) this.inspection.bind(title.setInteractive().on("pointerdown", select), subject);
      const chip = this.moduleChips.get(installed.uid);
      if (chip) this.inspection.bind(chip.setInteractive({ useHandCursor: true }), subject);
    }
  }

  /** The stretch of the star chart around the ship's place on the route, dimmed behind the fight. */
  private drawSky(): void {
    const height = 158 + this.extra;
    const sky = this.add.image(16, 110, chartTexture(this, this.run)).setOrigin(0).setScale(2).setAlpha(0.55);
    const layer = this.run.map[this.run.currentNodeId]!.layer;
    const last = Math.max(...Object.values(this.run.map).map((node) => node.layer));
    // The route runs up the chart from the bottom.
    const from = Math.round((sky.height - height / 2) * (1 - layer / Math.max(1, last)));
    sky.setCrop(0, from, 624, height / 2).setY(110 - from * 2);
  }

  /** A generated ship is drawn bigger when the flight area has room for it. */
  private get deckScale(): number {
    return this.extra >= 56 ? 4 : 3;
  }

  private playerGrid(ship: Ship) {
    const s = this.deckScale;
    const top = 110 + Math.floor((158 + this.extra - 48 * s) / 2);
    return deckPosition(ship, player.x, top, s);
  }

  private drawPlayer(ship: Ship, battle: BattleState): void {
    this.label("playerName", player.x, 62, 19).setText(ship.design.name);
    this.statusChip("defence", player.x + 6, "left", colors.text);
    this.label("hull", player.x + player.width, 64, 16).setOrigin(1, 0);
    this.statusChip("overheat", player.x + player.width, "right");
    // An extended grid is drawn smaller, to stay above the reactors.
    const { x, y, cell: own } = this.playerGrid(ship);
    this.inspection = moduleInspection(this, 346, 119, 328);
    const drawn = this.children.list.length;
    const damage = drawGrid(this, ship, x, y, own);
    this.showDamage = (lost) => paintDamage(damage, ship, x, y, own, lost);
    // Behind the hull, and flying with it. The hull is the first thing the grid drew.
    if (battle.shields.length) this.shields.player = this.shieldRound(this.children.list[drawn] as GameObjects.Image);
    this.flight = undefined;
    const deck = ship.design.deck!;
    const charge = this.add.graphics();
    this.deckCharge = { paint: charge, left: x, top: y, cell: own,
      cells: new Map(ship.installed.map(owned => [owned.uid, coveredCells(owned)])) };
    // Under the selection outline, and flying with the ship.
    const moving = [...this.children.list.slice(drawn), this.inspection.edge];
    this.guns.player = player.x + 74 * this.deckScale;
    this.centres.player = { x: x + (gridWidth(ship) * own) / 2, y: y + (ship.design.grid.length * own) / 2 };

    battle.reactors.forEach((reactor, index) => {
      const y = 286 + this.extra + index * 46;
      const several = battle.reactors.length > 1;
      const name = addText(this, player.x, y, several ? `${index + 1}. ${reactor.name}` : reactor.name, 15);
      this.label(`limits${reactor.uid}`, player.x, y - 16, 13, heatColor);
      this.label(`balance${reactor.uid}`, player.x + name.width + 14, y, 15);
      this.label(`reactor${reactor.uid}`, player.x + player.width, y, 14, colors.mutedText).setOrigin(1, 0);
      const area = this.add.zone(player.x, y - 4, player.width, 40).setOrigin(0).setInteractive();
      area.on("pointerover", () => this.look(reactor.uid));
      area.on("pointerout", () => this.look(undefined));
    });

    if (!battle.weapons.length && !battle.devices.length && !battle.shields.length && !battle.workshops?.length) addText(this, player.x, this.weaponTop, "No weapon installed", 16, "#ffb4b4");
    battle.weapons.forEach((weapon, index) => this.drawPowered(weapon, index, weapon.name));
    battle.shields.forEach((shield, index) => {
      this.drawPowered(shield, battle.weapons.length + index, shield.name);
    });
    battle.devices.forEach((drive, index) => {
      const row = battle.weapons.length + battle.shields.length + index;
      this.drawPowered(drive, row, drive.name);
    });
    const above = battle.weapons.length + battle.shields.length + battle.devices.length;
    (battle.workshops ?? []).forEach((shop, index) => {
      this.drawPowered(shop, above + index, shop.name);
    });
    this.enableInspection(ship, moving);
    const zoom = own / deck.pitch;
    const art = { x: x - deck.x * zoom, y: y - deck.y * zoom, zoom };
    this.flight = fly(this, moving, this.centres.player, art, playerNozzles(ship));
  }

  /** A shell for one ship, kept inside the flight area and drawn behind it. */
  private shieldRound(ship: GameObjects.Image, scale = 1): ShieldView {
    const view = new ShieldView(this, ship, { from: 112, to: 266 + this.extra }, scale);
    this.children.moveBelow(view.image, ship);
    return view;
  }

  /** Where the escort flies: just off the player's nose, below the line of fire. */
  private get allyAt() {
    return { x: this.guns.player + 70, y: this.lane + 46 };
  }

  private drawAlly(battle: BattleState): void {
    this.allyImage = undefined;
    if (!battle.ally) return;
    const { x, y } = this.allyAt;
    this.allyImage = this.add.image(x, y, allyTexture(this, battle.ally.seed));
    this.label("ally", x, y + 22, 14, "#9be8b0").setOrigin(0.5, 0);
  }

  private look(reactorUid: number | undefined): void {
    this.hovered = reactorUid;
    this.redraw();
  }

  /** What the reactor under the pointer makes, and what each module draws from it. */
  private drawTooltip(battle: BattleState): void {
    const box = this.tooltip.clear();
    const label = this.labels.get("tooltip")!;
    const index = battle.reactors.findIndex((reactor) => reactor.uid === this.hovered);
    const reactor: BattleReactor | undefined = battle.reactors[index];
    if (!reactor) {
      label.setText("");
      return;
    }
    const { produced, users, net } = energyFlow(battle, reactor);
    const idle = net > 0 && reactor.energy >= reactor.energyCap - 1e-9;
    const lines = [
      produced > 0 || reactor.brownouts ? `${reactor.name} makes ${produced} a second` : `${reactor.name} has no fuel`,
      ...users.map((user) => `${user.name} requests ${amount(user.rate)}`),
      ...(users.length === 0 ? ["Nothing draws on it"] : []),
      `Balance ${signed(net)} a second${idle ? ", store full" : ""}`,
      `${amount(outputRate(reactor) - spareRate(battle, reactor))}/s allocated`,
    ];
    const y = 286 + this.extra + index * 46 + 38;
    label.setText(lines.join("\n")).setY(y + 10);
    box.fillStyle(colors.panel).fillRect(player.x + 40, y, label.width + 32, label.height + 20);
    box.lineStyle(1, colors.route).strokeRect(player.x + 40, y, label.width + 32, label.height + 20);
  }

  private switchOverclock(uid: number): void {
    const { battle } = this.stage();
    const mode = battle.shields.find((shield) => shield.uid === uid)?.overclock;
    if (battle.outcome || !mode) return;
    this.run = applyAction(runConfig, this.run, { type: "overclock", uid, on: !(mode.pending ?? mode.on) });
    this.redraw();
  }

  /** Fires a Plasma gun with what it has stored. A paused fight takes the order too. */
  private release(uid: number): void {
    const { battle } = this.stage();
    const gun = battle.weapons.find((weapon) => weapon.uid === uid);
    if (battle.outcome || !gun || releaseBlocked(gun)) return;
    this.run = applyAction(runConfig, this.run, { type: "release", uid });
    this.redraw();
  }

  /** A module's name, its charge, and the slider that gives it energy. */
  private drawPowered(module: BattleWeapon | BattleShield | BattleDevice | BattleWorkshop, row: number, title: string): void {
    const y = this.weaponTop + row * this.rowHeight;
    const { reactors } = this.stage().battle;
    const number = reactors.findIndex((reactor) => reactor.uid === module.reactorUid) + 1;
    const plug = reactors.length > 1 && (!("energyPerShot" in module) || module.energyPerShot > 0);
    const { tight, close } = this;
    this.label(`title${module.uid}`, player.x, y, tight ? 14 : 16).setText(plug ? `${title} (reactor ${number})` : title);
    this.moduleChips.set(module.uid, addText(this, player.x, y - 1, " ? ", tight ? 12 : 14)
      .setBackgroundColor("#154256").setPadding(3, tight ? 0 : 2));
    this.label(`effect${module.uid}`, player.x + 332, y, 13, heatColor);
    // A Release button stands between a Plasma gun's bar and its figure.
    const figure = "points" in module ? 188 : "release" in module && module.release ? this.releaseX + releaseAt.width + 6 : this.trackWidth + 8;
    this.label(`charge${module.uid}`, player.x + figure, y + (tight ? 15 : 24), tight ? 11 : 13, colors.mutedText);
    if (("points" in module || "upkeep" in module) && canBurst(module)) {
      const offset = !close && "overclock" in module && module.overclock ? 200 : 0;
      this.label(`timing${module.uid}`, player.x + offset, y + (tight ? 17 : close ? 21 : 41), close ? 11 : 13, "#8fe0b4");
    }
    if ("overclock" in module && module.overclock) {
      // On a crowded ship it shares the line of the timing instead of taking one of its own.
      const area = tight ? { x: player.x + 186, y: y + 15, width: 170, height: 15 }
        : close ? { x: player.x + 186, y: y + 20, width: 170, height: 17 }
        : { x: player.x, y: y + 41, width: 190, height: 19 };
      addButton(this, area, "", () => this.switchOverclock(module.uid));
      this.label(`overclock${module.uid}`, area.x + area.width / 2, area.y + area.height / 2, tight ? 11 : 12).setOrigin(0.5);
    }
    if ("release" in module && module.release) {
      const area = { x: player.x + this.releaseX, y: y + (tight ? 15 : 22), width: releaseAt.width, height: tight ? 15 : 19 };
      addButton(this, area, "", () => this.release(module.uid));
      this.label(`release${module.uid}`, area.x + area.width / 2, area.y + area.height / 2, tight ? 11 : 12).setOrigin(0.5);
    }
    if ("energyPerShot" in module && module.energyPerShot === 0) {
      if (!("points" in module)) addText(this, player.x + 420, y + 6, "Needs no energy", 14, colors.mutedText);
      return;
    }
    const { x, top, cell, height } = this.control(module, row);
    bindPowerControl(this, x, top, cell, height, maxAllocation(module),
      () => this.powered(module.uid).allocation, (rate) => this.setPower(module.uid, rate));
    // A crowded ship has no room above the cells, so the rate sits beside them.
    const beside = this.rowHeight < 44;
    this.label(`allocation${module.uid}`, beside ? x - 8 : player.x + player.width, beside ? top + height / 2 : y, beside ? 13 : 16)
      .setOrigin(1, beside ? 0.5 : 0);
  }

  /** Where a module's power switch and cells are drawn. */
  private control(module: BattleWeapon | BattleShield | BattleDevice | BattleWorkshop, row: number) {
    const y = this.weaponTop + row * this.rowHeight;
    const cell = cellWidthFor(maxAllocation(module), controlAt.room, 15);
    const compact = this.rowHeight < 44;
    return {
      x: player.x + controlAt.x, top: y + (compact ? 3 : 20), cell,
      height: compact ? Math.min(20, Math.floor(this.rowHeight) - 8) : 18,
    };
  }

  private powered(uid: number) {
    const { battle } = this.stage();
    return [...battle.weapons, ...battle.shields, ...battle.devices, ...(battle.workshops ?? [])].find((part) => part.uid === uid)!;
  }

  private aim(aim: "hull" | "drone", droneIndex?: number, enemyIndex = 0): void {
    const { battle } = this.stage();
    if (this.aiming === undefined || battle.outcome) return;
    const target = opponents(battle)[enemyIndex];
    if (!target || target.hull <= 0) return;
    if (droneIndex !== undefined && !target.weapons[droneIndex]?.droneHull) return;
    this.run = applyAction(runConfig, this.run, { type: "target", uid: this.aiming, aim, droneIndex, enemyIndex });
    this.aiming = undefined;
    this.redraw();
  }

  private fleetImages: GameObjects.Image[] = [];
  /** The shell round each ship that has a shield, by where the ship is in the fight. */
  private shields: { player?: ShieldView; enemies: (ShieldView | undefined)[] } = { enemies: [] };

  private fleetX(index: number): number {
    return enemy.x + (index + 0.5) * enemy.width / this.fleetImages.length;
  }

  private drawFleet(battle: BattleState): void {
    const ships = opponents(battle);
    const width = enemy.width / ships.length;
    const escort = battle.escorts?.find(ship => ship.frame?.support);
    const title = escort ? `${battle.enemy.name} + ${escort.name}` : `${battle.enemy.name} ×${ships.length}`;
    addText(this, enemy.x, 62, `${title}   ·   Challenge ${battle.enemy.challenge}`, 19);
    this.tips.aiming = tip(this, enemy.x, 86, { above: false });
    this.label("orders", enemy.x + 92, 89, 15, "#ffd76a");
    if (battle.enemy.faction) this.label("faction", enemy.x, 301, 13, "#ffd76a").setWordWrapWidth(enemy.width);
    this.fleetImages = ships.map((ship, i) => {
      const x = enemy.x + (i + 0.5) * width;
      const zoom = ship.frame?.support ? 1 : 2;
      const image = drawEnemyShip(this, ship, x, this.lane, zoom);
      image.setPosition(x - image.width * zoom / 2, this.lane - image.height * zoom / 2);
      // Slimmer in a group, so that neighbours' shells stay apart.
      if (ship.shields) this.shields.enemies[i] = this.shieldRound(image, 0.6);
      this.label(`tag${i}`, x, this.lane - 60, 15).setOrigin(0.5).setBackgroundColor("#071923");
      const y = 328 + i * 101;
      for (const [left, top, w, h] of [[x - 81, this.lane - 70, 162, 119], [enemy.x, y, enemy.width, 95]] as const) {
        this.add.zone(left, top, w, h).setOrigin(0).setInteractive({ useHandCursor: true })
          .on("pointerdown", () => this.aim("hull", undefined, i));
      }
      this.label(`name${i}`, enemy.x + 10, y + 4, 16);
      this.label(`power${i}`, enemy.x + enemy.width - 10, y + 5, 14, colors.mutedText).setOrigin(1, 0);
      this.label(`effects${i}`, enemy.x + 10, y + 72, 14, heatColor);
      ship.weapons.forEach((gun, j) => {
        this.label(`attack${i}-${j}`, enemy.x + 10, y + 32 + j * 20, 14);
        if (!gun.launch) return;
        this.label(`drone${i}-${j}`, x, this.lane + 54, 15, "#ffd76a").setOrigin(0.5)
          .setBackgroundColor("#142940").setPadding(6, 3).setInteractive({ useHandCursor: true })
          .on("pointerdown", () => this.aim("drone", j, i));
      });
      return image;
    });
  }

  private updateFleet(battle: BattleState, effects: (side: BattleState["enemy"]) => string): void {
    this.tips.aiming?.set("Aiming", "Click a gun, then a ship or a drone to aim it. Each gun remembers its target.");
    this.write("orders", this.aiming === undefined ? "" : "Choose a target");
    opponents(battle).forEach((ship, i) => {
      const y = 328 + i * 101;
      const alive = ship.hull > 0;
      const image = this.fleetImages[i]!;
      if (!alive && image.visible) explode(this, this.fleetX(i), this.lane);
      image.setVisible(alive);
      this.shields.enemies[i]?.set(alive ? ship.shieldPoints : 0, !!ship.shieldStatus?.stunLeft);
      const letter = "ABC"[i];
      const targeted = alive && battle.weapons.some(w => (w.enemyIndex ?? 0) === i && !w.targetDrone);
      const tint = targeted ? "#ffd76a" : alive ? colors.text : colors.mutedText;
      const hull = alive ? `${ship.hull}/${ship.maxHull}` : "Destroyed";
      this.labels.get(`tag${i}`)!.setColor(tint).setText(` ${letter}  ·  ${hull} `);
      const shield = ship.shields ? `    Shield ${ship.shieldPoints}/${ship.shields.capacity}` : "";
      this.labels.get(`name${i}`)!.setColor(tint).setText(alive ? `${letter}    ${ship.frame?.support ? `${ship.name}    ` : ""}Hull ${hull}${shield}` : `${letter}    Destroyed`);
      const reactor = ship.reactor;
      this.write(`power${i}`, alive ? `Energy ${reactor.energy.toFixed(1)}/${reactor.energyCap}  +${outputRate(reactor)}/s` : "");
      this.bars.fillStyle(colors.track).fillRect(enemy.x, y + 25, enemy.width, 4);
      if (alive) this.bars.fillStyle(targeted ? colors.cost : 0xff6a4e).fillRect(enemy.x, y + 25, enemy.width * ship.hull / ship.maxHull, 4);
      const opening = ship.opening ?? 0;
      const status = [
        opening > 1 ? `CORE OPEN +50%  ${((opening - 1) * stepSeconds).toFixed(1)}s` : "",
        effects(ship), limits(reactor), moduleStatus(ship.shieldStatus),
        ship.plating ? `Plating ${ship.plating}` : "",
        ship.unarmoured ? "Armour off, guns faster" : "",
        ship.evasion ? `Evasion ${Math.round(ship.evasion * 100)}%` : "",
        ship.shields && !opening && ship.shieldPoints < ship.shields.capacity
          ? ship.shieldPause ? "Shield paused" : `Shield charging ${Math.floor(ship.shieldCharge * stepSeconds * 100 / ship.shields.restoreSeconds)}%` : "",
      ].filter(Boolean);
      this.write(`effects${i}`, alive ? status.join("  ·  ") : "");
      ship.weapons.forEach((gun, j) => {
        const time = enemyShotSeconds(ship, gun);
        const waiting = gun.launch && !gun.droneHull;
        const intent = waiting && !gun.units ? "Spent" : !Number.isFinite(time) ? "No power" :
          `${waiting ? "Launch" : "Fires"} in ${time.toFixed(1)}s`;
        const effect = gun.mends ? `Repairs ${gun.mends} hull` : `${gun.damage} damage${gun.piercing ? " · piercing" : ""}${gun.brownout ? " · cuts power" : ""}`;
        const details = [gun.name, effect, gun.mends ? intent.replace("Fires", "Repairs") : intent, moduleStatus(gun)].filter(Boolean);
        this.labels.get(`attack${i}-${j}`)!.setColor(time <= 2 ? "#ffac76" : "#bcd2ef").setText(alive ? details.join("    ") : "");
        if (!gun.launch) return;
        const aimed = battle.weapons.some(w => (w.enemyIndex ?? 0) === i && w.droneIndex === j);
        this.labels.get(`drone${i}-${j}`)!.setVisible(alive && !!gun.droneHull)
          .setText(`${aimed ? "→ " : ""}${letter} drone · ${gun.droneHull}/2`);
      });
    });
  }

  /** The faction's bonus in a sentence, with where it stands now (T273). */
  private writeFaction(battle: BattleState): void {
    const { faction } = battle.enemy;
    if (!faction) return;
    const { rule } = faction;
    const faster = Math.round((haste(battle.enemy) - 1) * 100);
    const off = rule.kind === "paradeArmour" && !!battle.enemy.unarmoured && !battle.escorts;
    const now = rule.kind === "momentum" && faster ? ` Now ${faster}% faster.`
      : rule.kind === "itemised" && battle.bill?.charged ? ` Billed ${battle.bill.charged} so far.` : "";
    this.write("faction", off ? `${faction.bonus} is off: their guns now reload ${faster}% faster.` : `${faction.bonus}: ${faction.sentence}${now}`);
    const { plating } = battle.enemy;
    this.tips.plating?.set(plating ? `Plating ${plating}` : "", `Takes ${plating} off each hit.`);
  }

  private drawEnemy(battle: BattleState): void {
    if (battle.escorts) return this.drawFleet(battle);
    const { name, challenge, weapons } = battle.enemy;
    this.label("enemyName", enemy.x, 62, 19).setText(`${name}, challenge ${challenge}`);
    this.label("enemyHull", enemy.x + enemy.width, 64, 16).setOrigin(1, 0);
    this.statusChip("enemyHeat", enemy.x + enemy.width, "right");
    const { frame } = battle.enemy;
    const room = 144 + this.extra;
    const image = drawEnemyShip(this, battle.enemy, 0, 0, 1);
    // A faction ship keeps the pixel size of the other ships, and hangs below the flight area if it must.
    const zoom = battle.enemy.faction
      ? Math.min(3, Math.floor(enemy.width / image.width))
      : Math.min({ Light: 3, Line: 4, Heavy: 5 }[lookOfEnemy(battle.enemy).size], Math.floor(room / GRID_H));
    const height = image.height * zoom;
    const width = image.width * zoom;
    const middle = 189 + this.extra / 2;
    const top = battle.enemy.faction ? Math.max(110, middle - height / 2) : middle - height / 2;
    this.guns.enemy = enemy.x + enemy.width - width;
    image.setPosition(this.guns.enemy, top).setScale(zoom);
    if (battle.enemy.shields) this.shields.enemies[0] = this.shieldRound(image);
    this.centres.enemy = { x: (this.guns.enemy + enemy.x + enemy.width) / 2, y: middle };
    if (weapons.some(w => w.launch)) {
      weapons.forEach((gun, index) => {
        if (gun.launch) this.droneIcons.set(index, this.add.graphics());
      });
      for (const [index, icon] of this.droneIcons) {
        const x = this.droneX(index);
        icon.setX(x - 764);
        this.label(`droneHull${index}`, x, this.lane + 29, 15, "#ffd76a").setOrigin(0.5);
        this.add.zone(x, this.lane, 78, 73).setInteractive({ useHandCursor: true })
          .on("pointerdown", () => this.aim("drone", index));
      }
      this.add.zone(this.guns.enemy, top, enemy.x + enemy.width - this.guns.enemy, height)
        .setOrigin(0).setInteractive({ useHandCursor: true }).on("pointerdown", () => this.aim("hull"));
    }
    const { plating, evasion } = battle.enemy;
    const row = 340 + this.extra;
    let at = enemy.x;
    const { faction } = battle.enemy;
    if (frame) at += addText(this, at, row + 3, `${faction?.name ?? frame.faction} • ${frame.size}`, 14, colors.mutedText).width + 12;
    const chip = (label: string, detail: string) => { if (label) at = tip(this, at, row).set(label, detail) + 8; };
    // Parade armour comes off during the fight, so its chip is written as the fight goes.
    const parade = faction?.rule.kind === "paradeArmour";
    chip(plating && !parade ? `Plating ${plating}` : "", `Takes ${plating} off each hit.`);
    chip(evasion ? `Evasion ${Math.round((evasion ?? 0) * 100)}%` : "", `${Math.round((evasion ?? 0) * 100)} in 100 of your shots miss it.`);
    if (battle.enemy.note) {
      this.tips.behaviour = tip(this, at, row);
      at = this.tips.behaviour.set("Behaviour", battle.enemy.note) + 8;
    }
    if (weapons.some(w => w.launch)) {
      this.tips.aiming = tip(this, at, row);
      at = this.tips.aiming.set("Aiming", "Click a gun, then the enemy hull or a live drone. Each gun remembers its target. Click the gun again to cancel.") + 8;
    }
    this.tips.plating = parade ? tip(this, at, row) : undefined;
    this.label("orders", enemy.x, row + 26, 15, "#ffd76a");
    if (faction) this.label("faction", enemy.x, row + 25, 14, "#ffd76a").setWordWrapWidth(enemy.width);
    this.tips.shield = tip(this, enemy.x, 119, { above: false });
    this.label("enemyLimits", enemy.x, 244 + this.extra, 14, heatColor);
    this.label("enemyEnergy", enemy.x, 274 + this.extra, 16, colors.mutedText);
    this.label("opening", enemy.x, 307 + this.extra, 17, "#8fe0b4");
    weapons.forEach((_, index) => {
      const y = this.weaponTop + index * this.rowHeight;
      const size = this.tight ? 14 : 16;
      this.label(`enemyWeapon${index}`, enemy.x, y, size);
      this.label(`enemyStatus${index}`, enemy.x + 366, y + (this.tight ? 14 : 22), 14, heatColor);
      this.label(`intent${index}`, enemy.x + enemy.width, y, size).setOrigin(1, 0);
    });
  }

  private redraw(): void {
    const stage = this.run.stage;
    if (stage.name === "battle" && stage.battle.ally) {
      const { name, hull, maxHull } = stage.battle.ally;
      this.labels.get("ally")?.setText(hull > 0 ? `${name}  ${hull}/${maxHull}` : `${name} is lost`);
      this.allyImage?.setVisible(hull > 0);
    }
    const { battle } = this.stage();
    this.showDamage?.(1 - battle.hull / battle.maxHull);
    const marked = this.stage().marked;
    this.write("marked", marked ? `MARKED   ${marked.name}` : "");
    this.write("activeChaff", battle.decoy ? "Decoy armed" : battle.chaff ? `Chaff · ${battle.chaff} shots left` : "");
    for (const { id, name } of runConfig.port.consumables ?? []) {
      const count = this.run.consumables?.filter(c => c.id === id).length ?? 0;
      const label = this.labels.get(id);
      if (label) {
        label.setText(this.compactSupplies ? `×${count}` : `${name} ×${count}`).setColor(count ? colors.text : colors.mutedText);
      }
    }
    const left = escapeSecondsLeft(this.run);
    if (left !== undefined) {
      this.write("escape", left === 0 ? "Escape · forfeit rewards" : `Escape · in ${left.toFixed(1)}s`);
      this.labels.get("escape")!.setColor(left === 0 ? "#8fe0b4" : colors.mutedText);
    }
    const bars = this.bars.clear();
    this.deckCharge?.paint.clear();
    const bar = (x: number, y: number, width: number, height: number, part: number, color: number) => {
      bars.fillStyle(colors.track).fillRect(x, y, width, height);
      bars.fillStyle(color).fillRect(x, y, width * Math.max(0, Math.min(1, part)), height);
    };

    // Stunned only when nothing still holding points can stop a shot.
    const holding = battle.shields.filter(shield => shield.points > 0);
    this.shields.player?.set(shieldPoints(battle), holding.length > 0 && holding.every(shield => shield.stunLeft));
    bar(player.x, 88, player.width, 18, battle.hull / battle.maxHull, colors.hull);
    const shieldMax = maxShield(battle);
    const points = shieldPoints(battle);
    if (shieldMax > 0) bar(player.x, 108, player.width, 7, points / shieldMax, moduleStyles.shield.color);
    const dodge = battle.passiveEvasion || battle.boosters || battle.devices.some(d => d.evasion) ? `Evasion ${Math.round(evasionOf(battle) * 100)}%` : "";
    const shields = shieldMax > 0 || points > 0 ? `Shield ${points}/${shieldMax}    ` : "";
    const plates = battle.reactive ? `Plating ${battle.reactive.points}/${battle.reactive.cap}` : "";
    this.writeStatus("defence", [dodge, plates].filter(Boolean).join("  •  "));
    this.write("hull", `${shields}Hull ${Math.max(0, battle.hull)}/${battle.maxHull}`);
    this.fitName("playerName", "hull");
    const effects = (side: { heat: number; vulnerableLeft?: number; weakLeft?: number }) => [
      side.weakLeft ? `Weak ${(side.weakLeft * stepSeconds).toFixed(1)}s` : "",
      side.heat ? `Overheat ×${side.heat}` : "",
      side.vulnerableLeft ? `Vulnerable ${(side.vulnerableLeft * stepSeconds).toFixed(1)}s` : "",
    ].filter(Boolean).join(" • ");
    this.writeStatus("overheat", effects(battle));
    this.writeFaction(battle);
    if (battle.escorts) {
      this.updateFleet(battle, effects);
    } else {
      this.shields.enemies[0]?.set(battle.enemy.shieldPoints, !!battle.enemy.shieldStatus?.stunLeft);
      this.writeStatus("enemyHeat", effects(battle.enemy));
      bar(enemy.x, 88, enemy.width, 18, battle.enemy.hull / battle.enemy.maxHull, 0xff6a4e);
      // What it does changes below half hull, so it is written again as the fight goes.
      if (battle.enemy.turned && battle.enemy.note && this.tips.behaviour) {
        // The longer name pushes the next chip along.
        this.tips.aiming?.chip.setX(this.tips.behaviour.set("New behaviour", battle.enemy.note, "#ffc065") + 8);
      }
      const reactor = battle.enemy.reactor;
      this.write("enemyLimits", limits(reactor));
      this.write("enemyEnergy", `Energy ${reactor.energy.toFixed(1)}/${reactor.energyCap}  +${outputRate(reactor)}/s`);
      const opening = battle.enemy.opening ?? 0;
      const night = blackoutWarning(battle.enemy);
      this.write("opening", night ? "dark" in night ? `BLACKOUT   power halved   ${night.dark.toFixed(1)}s` : `The station dims in ${Math.ceil(night.in)}` :
        opening > 1 ? `CORE OPEN   +50% shot damage   ${((opening - 1) * stepSeconds).toFixed(1)}s` : "");
      battle.enemy.weapons.forEach((weapon, index) => {
        const shots = weapon.shots > 1 ? ` x ${weapon.shots}` : "";
        const extra = `${weapon.piercing ? ", pierces shields" : ""}${weapon.overheat ? `, overheat ${weapon.overheat}` : ""}`;
        this.write(`enemyStatus${index}`, moduleStatus(weapon));
        const remaining = enemyShotSeconds(battle.enemy, weapon);
        if (weapon.launch) {
          const drone = this.droneIcons.get(index)!.clear();
          const aimed = battle.weapons.some(gun => gun.droneIndex === index);
          const y = this.lane;
          if (weapon.droneHull) {
            drone.fillStyle(0x263244).fillRect(743, y - 7, 33, 14);
            drone.fillStyle(0xa6c0c6).fillRect(748, y - 5, 20, 10);
            drone.fillStyle(0x6d3839).fillRect(756, y - 12, 12, 24);
            for (const side of [-1, 1]) {
              const edge = y + side * 11;
              drone.fillStyle(0x632637).fillRect(749, edge - 4, 29, 8);
              drone.fillStyle(0xe06856).fillRect(749, edge - 3, 25, 4);
              drone.fillStyle(0xbcd7da).fillRect(742, edge - 1, 9, 2);
              drone.fillStyle(0xea7849).fillRect(778, edge - 2, 9, 4);
              drone.fillStyle(0xffefb9).fillRect(778, edge - 1, 5, 2);
            }
            drone.fillStyle(0xffd376).fillRect(744, y - 3, 6, 6);
            drone.fillStyle(0x081f31).fillRect(759, y - 5, 10, 10);
            drone.fillStyle(0x8febf3).fillRect(760, y - 3, 4, 6);
            drone.lineStyle(aimed ? 3 : 1, aimed ? colors.cost : colors.route).strokeRect(733, y - 20, 62, 40);
          }
          const label = this.droneIcons.size > 1 ? String(index + 1) : "Drone";
          this.write(`droneHull${index}`, weapon.droneHull ? `${label} · ${weapon.droneHull}/2` : "");
          this.write("orders", this.aiming === undefined ? "" : "Choose a target");
          if (!weapon.droneHull) {
            if (weapon.launch.reserve || weapon.launch.deployed) {
              const waiting = weapon.launch.reserve && !battle.enemy.turned;
              this.write(`enemyWeapon${index}`, weapon.name);
              this.write(`intent${index}`, waiting ? "Launches below half hull" : "Destroyed");
              return;
            }
            this.write(`enemyWeapon${index}`, `Strike port   ·   ${weapon.units} unit${weapon.units === 1 ? "" : "s"} left`);
            this.write(`intent${index}`, !weapon.units ? "Empty" : Number.isFinite(remaining) ? `Launch in ${remaining.toFixed(1)}s` : "No power");
            return;
          }
        }
        this.write(`enemyWeapon${index}`, `${weapon.name}   ${weapon.damage}${shots} damage${extra}`);
        this.labels.get(`intent${index}`)!.setColor(remaining <= 2 ? "#ffac76" : "#bcd2ef");
        this.write(`intent${index}`, !Number.isFinite(remaining) ? "No power" : weapon.stunLeft ? `Stunned · fires in ${remaining.toFixed(1)}s` : `${weapon.following ? "Follow-up" : "Fires"} in ${remaining.toFixed(1)}s`);
      });
      const status = moduleStatus(battle.enemy.shieldStatus);
      const protection = battle.enemy.shields;
      const charging = protection && battle.enemy.shieldPoints < protection.capacity;
      const paused = battle.enemy.shieldPause || opening;
      const shieldText = charging ? paused ? "Shield paused" :
        `Shield ${Math.floor(battle.enemy.shieldCharge * stepSeconds * 100 / protection.restoreSeconds)}%` : "";
      this.tips.shield?.set([shieldText, status].filter(Boolean).join(" · "), protection ?
        `Its shield restores one point for ${protection.restoreSeconds} energy, at most one every ${protection.restoreSeconds}s.${paused ? " Its recharge is held for now." : ""}` : "What is stopping its shield.");
      const screen = battle.enemy.shields?.capacity ?? 0;
      if (screen > 0) bar(enemy.x, 108, enemy.width, 7, battle.enemy.shieldPoints / screen, moduleStyles.shield.color);
      const screened = screen > 0 ? `Shield ${battle.enemy.shieldPoints}/${screen}    ` : "";
      this.write("enemyHull", `${screened}Hull ${Math.max(0, battle.enemy.hull)}/${battle.enemy.maxHull}`);
      this.fitName("enemyName", "enemyHull");
    }

    battle.reactors.forEach((reactor, index) => {
      energyCells(bars, player.x, 308 + this.extra + index * 46, player.width, 12, reactor.energyCap, reactor.energy);
      const wear = reactor.wear ? `−1 hull in ${(reactor.wear.remaining * stepSeconds).toFixed(1)}s of output` : "";
      this.write(`limits${reactor.uid}`, [limits(reactor), wear].filter(Boolean).join(" · "));
      this.write(`reactor${reactor.uid}`, `${reactor.energy.toFixed(1)} of ${reactor.energyCap} stored`);
      const { net } = energyFlow(battle, reactor);
      this.labels.get(`balance${reactor.uid}`)?.setText(net < 0 && reactor.energy < 1e-9 ? "Power limited" : `${signed(net)}/s`).setColor(net < 0 ? "#ffb4b4" : "#8fe0b4");
    });

    battle.weapons.forEach((weapon, index) => {
      // What an Echo barrel would repeat goes in its title.
      const echoing = !weapon.echo ? "" : battle.lastVolley ? `   ·   repeats ${battle.lastVolley.from}` : "   ·   waits for another gun";
      if (battle.escorts || this.droneIcons.size) {
        const selected = this.aiming === weapon.uid;
        const aim = battle.escorts ? `${"ABC"[weapon.enemyIndex ?? 0]} ${weapon.targetDrone ? "drone" : "hull"}` : weapon.droneIndex === undefined ? "Hull" :
          this.droneIcons.size > 1 ? `Drone ${weapon.droneIndex + 1}` : "Drone";
        this.labels.get(`title${weapon.uid}`)!.setText(`${weapon.name}  →  ${aim}${selected ? "   ·   Select target" : echoing}`)
          .setColor(selected ? "#ffd76a" : weapon.targetDrone ? "#76e5ec" : colors.text);
      } else if (weapon.echo) {
        const number = battle.reactors.findIndex((reactor) => reactor.uid === weapon.reactorUid) + 1;
        this.write(`title${weapon.uid}`, `${weapon.name}${battle.reactors.length > 1 ? ` (reactor ${number})` : ""}${echoing}`);
      }
      const full = weapon.energyPerShot || weapon.cooldownSteps;
      const track = weapon.release ? this.releaseX - 8 : this.trackWidth;
      const top = this.barTop(index);
      // A gun that only waits has no energy to mark off.
      if (weapon.energyPerShot) {
        energyCells(bars, player.x, top, track, this.barHeight, weapon.energyPerShot, weapon.charge);
        this.chargeModule(weapon.uid, weapon.charge / weapon.energyPerShot);
      } else bar(player.x, top, track, this.barHeight, weapon.charge / full, 0xff6a4e);
      if (weapon.release) {
        const { damage, shots } = volleyOf(weapon);
        const blocked = releaseBlocked(weapon);
        const gives = weapon.release === "shots" ? `${shots} hit${shots === 1 ? "" : "s"}` : `${damage} dmg`;
        this.write(`release${weapon.uid}`, (blocked ?? `Release · ${gives}`).toUpperCase());
        this.labels.get(`release${weapon.uid}`)?.setColor(blocked || weapon.releasing ? colors.mutedText : "#ffd76a");
      }
      const unit = weapon.energyPerShot ? `${weapon.charge.toFixed(1)}/${weapon.energyPerShot}` : "";
      const ammoCost = volleyCost(battle, weapon);
      const dry = ammoCost > battle.ammo ? "no ammo" : ammoCost < weapon.ammoPerShot ?
        (ammoCost ? "−1 ammo" : "free volley") : unit;
      this.write(`charge${weapon.uid}`, dry);
      this.write(`allocation${weapon.uid}`, `${weapon.allocation}/s`);
    });
    battle.shields.forEach((shield, index) => {
      const row = battle.weapons.length + index;
      const color = moduleStyles.shield.color;
      const { progress, short } = shieldReadout(shield, battle);
      const cost = shield.restores ? 0 : shield.energyPerShot;
      if (cost) this.chargeModule(shield.uid, progress);
      if (!this.close || !canBurst(shield)) {
        const top = this.barTop(row);
        if (cost) energyCells(bars, player.x, top, 178, this.barHeight, cost, progress * cost);
        else bar(player.x, top, 178, this.barHeight, progress, color);
      }
      const title = this.labels.get(`title${shield.uid}`)!;
      const plug = / \(reactor \d+\)$/.exec(title.text)?.[0] ?? "";
      const points = shield.capacity ? `${shield.points}/${shield.capacity}` : shield.points;
      title.setText(`${shield.name} · ${points} pts${plug}`);
      this.write(`charge${shield.uid}`, short);
      this.write(`allocation${shield.uid}`, `${shield.allocation}/s`);
    });
    this.inspection.refresh();
    battle.devices.forEach((drive, index) => {
      const row = battle.weapons.length + battle.shields.length + index;
      if (drive.drone) {
        const { active, action, charge, elapsed, launchEnergy, repairs } = drive.drone;
        const fraction = active ? elapsed * stepSeconds / action.seconds : charge / launchEnergy;
        const done = action.kind === "repair" && repairs === action.limit;
        const status = !active ? (battle.droneUnits ? `Launch ${charge.toFixed(1)}/${launchEnergy}` : "No unit") :
          done ? "Repairs complete" : !drive.running ? "Idle" : fraction >= 1 ? "Guard ready" :
          `${action.kind} in ${(action.seconds - elapsed * stepSeconds).toFixed(1)}s`;
        this.write(`title${drive.uid}`, `${drive.name}${active ? " " + drive.drone.hull + "/2" : ""} · ${status}${battle.reactors.length > 1 ? " (reactor " + (battle.reactors.findIndex(r => r.uid === drive.reactorUid) + 1) + ")" : ""}`);
        const top = this.barTop(row);
        // Only a launch is paid for in stored charge. A flying drone runs on upkeep and time.
        if (!active && launchEnergy) {
          energyCells(bars, player.x, top, this.trackWidth, this.barHeight, launchEnergy, charge);
          this.chargeModule(drive.uid, charge / launchEnergy);
        } else bar(player.x, top, this.trackWidth, this.barHeight, fraction, moduleStyles.dronePort.color);
        this.write(`charge${drive.uid}`, `${drive.upkeep}/s`);
        this.write(`allocation${drive.uid}`, `${drive.allocation}/s`);
        return;
      }
      // Before the first step nothing has been paid yet.
      const on = drive.running || (battle.step === 0 && drive.allocation >= drive.upkeep);
      if (!this.close || !canBurst(drive)) energyCells(bars, player.x, this.barTop(row), this.trackWidth, this.barHeight, drive.upkeep, on ? drive.upkeep : 0);
      this.write(`charge${drive.uid}`, on ? "on" : "off");
      this.write(`allocation${drive.uid}`, `${drive.allocation}/s`);
    });
    (battle.workshops ?? []).forEach((shop, index) => {
      const row = battle.weapons.length + battle.shields.length + battle.devices.length + index;
      energyCells(bars, player.x, this.barTop(row), this.trackWidth, this.barHeight, shop.energyPerShot, shop.charge);
      this.chargeModule(shop.uid, shop.charge / shop.energyPerShot);
      this.write(`charge${shop.uid}`, shop.left === 0 ? "done" : `${shop.charge.toFixed(1)}/${shop.energyPerShot}`);
      this.write(`allocation${shop.uid}`, `${shop.allocation}/s`);
    });
    if (!battle.escorts) battle.enemy.weapons.forEach((weapon, index) => {
      bar(enemy.x, this.barTop(index), 350, this.barHeight, weapon.charge / weapon.cooldownSteps, colors.cost);
    });

    for (const part of [...battle.shields, ...battle.devices]) {
      if (!canBurst(part)) continue;
      const hint = timingHint(part).short;
      if (this.close) {
        this.write(`charge${part.uid}`, "");
        this.write(`timing${part.uid}`, "points" in part ? `${Math.floor(shieldReadout(part, battle).progress * 100)}% · ${hint}` : hint);
      } else this.write(`timing${part.uid}`, hint);
    }
    // Last, as the names change length with the points and the target.
    for (const [uid, chip] of this.moduleChips) {
      const title = this.labels.get(`title${uid}`)!;
      chip.setX(title.x + title.displayWidth + 8);
      // A tight row has the rate where Stun and Slow are written, so they follow the name.
      if (this.tight) this.labels.get(`effect${uid}`)?.setX(chip.x + chip.displayWidth + 8);
    }
    for (const { uid, overclock: mode } of battle.shields) {
      if (!mode) continue;
      const state = (on: boolean) => (on ? "on" : "off");
      this.write(`overclock${uid}`, mode.pending === undefined ? `Overclock ${state(mode.on)}` : `Overclock ${state(mode.pending)} next charge`);
    }

    // Each module's off switch and power cells, with the countdown of a timed defence under them.
    [...battle.weapons, ...battle.shields, ...battle.devices, ...(battle.workshops ?? [])].forEach((module, row) => {
      this.write(`effect${module.uid}`, moduleStatus(module));
      if ("energyPerShot" in module && module.energyPerShot === 0) return;
      const { x, top, cell, height } = this.control(module, row);
      const reactor = battle.reactors.find((candidate) => candidate.uid === module.reactorUid)!;
      const dry = reactor.energy < 1e-9 && energyFlow(battle, reactor).produced === 0;
      const unable = !!module.stunLeft || dry;
      const max = maxAllocation(module);
      drawPowerControl(bars, x, top, cell, height, {
        max, value: module.allocation, limit: allocationLimit(battle, reactor, module), unable,
      });
      this.labels.get(`allocation${module.uid}`)?.setColor(unable ? colors.mutedText : "#8fdcff");
      if (("points" in module || "upkeep" in module) && canBurst(module) && this.rowHeight >= 57) {
        const wait = module.allocation ? module.burstSteps ?? 0 : defenceSteps - (module.restSteps ?? 0);
        const width = controlWidth(max, cell);
        bars.fillStyle(colors.track).fillRect(x, top + height + 4, width, 3);
        bars.fillStyle(0x7bedce).fillRect(x, top + height + 4, width * Math.max(0, Math.min(1, wait / defenceSteps)), 3);
      }
    });
    this.drawTooltip(battle);

    this.write("pause", this.paused ? (battle.step === 0 ? "Start" : "Resume") : "Pause");
    this.write("speed", `Speed ${this.speed}x`);
    this.showStatus(this.run);
    if (battle.outcome && !this.finished) this.finish(battle);
  }

  /** A shot crosses to the ship it hits, with its damage. */
  private animate(event: BattleEvent): void {
    if (event.type === "ended") return;
    const index = event.enemyIndex ?? 0;
    const fleet = this.fleetImages.length > 0;
    const gunX = fleet ? this.fleetX(index) - 48 : this.guns.enemy;
    if (event.type === "overheat") {
      const own = event.on === "player";
      burnPuff(this, own ? this.guns.player - 40 : gunX + 40, this.lane);
      this.float(own ? this.guns.player + 34 : gunX - 34, `-${event.damage} overheat`, heatColor, 0);
    }
    if (event.type === "mend") return this.float(gunX - 34, `+${event.amount} hull`, "#88e7da", 0);
    // A sentence takes longer to read than a number, so it holds still first.
    if (event.type === "notice") {
      // One hit can raise two, so a later one is written above the earlier.
      this.notices = [...this.notices.filter(until => until > this.time.now), this.time.now + 1800];
      return this.float(this.guns.player + 90, event.text, "#ffd76a", 1100, (this.notices.length - 1) * 34);
    }
    if (event.type !== "shot") return;
    const mine = event.by === "player";
    const atAlly = !mine && event.ally === true;
    const byAlly = mine && event.ally === true;
    const launcher = opponents(this.stage().battle)[index]!.weapons.findIndex(w => w.launch && w.name === event.name);
    const from = byAlly ? this.allyAt.x + 36 : mine ? this.guns.player : !fleet && launcher >= 0 ? this.droneX(launcher) : gunX;
    const to = mine ? (!fleet && event.droneIndex !== undefined ? this.droneX(event.droneIndex) : gunX) : atAlly ? this.allyAt.x : this.guns.player;
    const duration = 220 / this.speed;
    const { battle } = this.stage();
    // A shot a mirror veil sends back is named after the shield, and gets the plain look.
    const weapons = mine ? battle.weapons : opponents(battle)[index]!.weapons;
    const look = lookOf(weapons.find(({ name }) => name === event.name) ?? { name: event.name, shots: 1 });
    const absorbed = event.absorbed ?? 0;
    // Shots in quick succession don't hide each other.
    const y = (atAlly || byAlly ? this.allyAt.y : this.lane) + ((this.shots++ % 3) - 1) * 16;
    const sway = atAlly || byAlly ? { x: 0, y: 0 } : this.flight?.offset ?? { x: 0, y: 0 };
    // What a shield stops lands on its shell, which stays as it was until the shot gets there.
    const shield = absorbed > 0 && !byAlly && !atAlly ? (mine ? this.shields.enemies[index] : this.shields.player) : undefined;
    shield?.hold(duration);
    fire(this, look, {
      shieldAt: shield && shield.edge(y, mine ? "left" : "right") + (mine ? 0 : sway.x),
      from: from + (mine ? sway.x : 0),
      to: to + (mine ? 0 : sway.x),
      y: y + sway.y,
      duration,
      missed: event.missed === true,
      shielded: absorbed > 0,
      hull: event.damage > absorbed,
    });
    // The damage shows just outside the ship that was hit, what the shields took first.
    const numbers = event.missed
      ? [{ text: "miss", color: "#97a3c6" }]
      : [
          { amount: absorbed, color: "#6fe3f0" },
          { amount: event.damage - absorbed, color: mine ? "#ffffff" : "#ff9f43" },
        ]
          .filter(({ amount }) => amount > 0)
          .map(({ amount, color }) => ({ text: `${event.droneHit ? "Drone " : ""}-${amount}${event.crit ? " crit" : ""}`,
            color: event.crit ? "#ffd76a" : color }));
    // Each later shot of a volley shows its number higher up, so they can be counted.
    const rise = Math.min(event.nth ?? 0, 5) * 34;
    numbers.forEach(({ text, color }, index) => this.float(to + (mine ? -34 : 34) + index * 44, text, color, duration, rise));
  }

  /** A number that rises and fades. */
  private float(x: number, text: string, color: string, delay: number, rise = 0): void {
    const label = addText(this, x, this.lane - rise, text, 28, color).setOrigin(0.5);
    this.tweens.add({ targets: label, y: this.lane - rise - 40, alpha: 0, delay, duration: 700, onComplete: () => label.destroy() });
  }

  /** The result, what the fight took and what it paid. */
  private finish(battle: BattleState): void {
    this.finished = true;
    this.powerHint?.();
    this.powerHint = undefined;
    const outcome = battle.outcome!;
    const lost = outcome === "lost";
    this.inspection.hide();
    this.inspection.card.setActive(false);
    if (outcome === "draw") return this.showResult(outcome);
    const wreck = lost ? this.centres.player : this.centres.enemy;
    if (lost || !battle.escorts) explode(this, wreck.x, wreck.y);
    // The result waits for the explosion to be seen.
    this.time.delayedCall(700, () => this.showResult(outcome));
  }

  /** Draws the result, and draws it again each time the player makes room for something. */
  private showResult(outcome: NonNullable<BattleState["outcome"]>): void {
    for (const part of this.resultParts) part.destroy();
    const first = this.children.length;
    const top = outcome === "won" && currentNode(this.run).kind !== "boss" ? 64 : 0;
    this.add.rectangle(640, (viewport.height + top) / 2, viewport.width, viewport.height - top, 0x040818, 0.72).setDepth(8).setInteractive();
    this.drawResult(outcome);
    this.resultParts = this.children.list.slice(first);
  }

  private drawResult(outcome: NonNullable<BattleState["outcome"]>): void {
    const lost = outcome === "lost";
    const boss = currentNode(this.run).kind === "boss";
    const act = this.run.act ?? 1;
    const onward = boss && outcome === "won" && !!runConfig.laterActs?.[act - 1];
    const report = battleReport(this.run, [...this.leaving]);
    if (this.sorting) return this.drawSorting(report);
    const title = { won: onward ? `Act ${act} complete` : boss ? `Victory • Act ${act} complete` : "You won", lost: "Your ship was destroyed", draw: "Neither side can hurt the other. Awkward." }[outcome];
    const spent = [report.hullLost < 0 ? `Hull gained ${-report.hullLost}` : `Hull lost ${report.hullLost}`, `Fuel burnt ${report.fuelBurnt}`];
    if (report.ammoUsed > 0) spent.push(`Ammo used ${report.ammoUsed}`);
    const bill = report.billed && !lost ? `${this.stage().battle.enemy.faction?.short ?? "They"} billed you ${report.billed} credits` : "";
    // What changed besides supplies, said on the choice screen too, which lists none of them.
    const changed = lost ? [] : [
      ...(bill ? [bill] : []),
      ...(report.scarred ? [`Scar tissue: +${report.scarred} maximum hull`] : []),
      ...(report.switched ? ["Dead man’s switch spent"] : []),
    ];
    spent.push(...changed);
    const goods = (entries: typeof report.goods) => entries.map(({ good, units }) => `${units} ${good.name.toLowerCase()}`);
    const rewards = [
      ...(report.recovered ? [copyTargets(this.stage().ship, report.recovered).length
        ? `your ${report.recovered.name} upgraded` : report.recovered.name + " packed"] : []),
      ...(report.stake ? [report.stake.taken ? report.stake.item.name : `no room for ${report.stake.item.name}`] : []),
      ...(report.repair ? [`+${report.repair} hull`] : []),
      `${report.credits >= 0 ? "+" : ""}${report.credits} credits${report.bounty > 0 ? ` (${report.bounty} of it bounty)` : ""}`,
      ...(report.fuel > 0 ? [`+${report.fuel} fuel`] : []),
      ...(report.ammo > 0 ? [`+${report.ammo} ammo`] : []),
      ...goods(report.goods).map((text) => `+${text}`),
    ];
    const leftBehind = [
      ...(report.fuelLeftBehind > 0 ? [`${report.fuelLeftBehind} fuel`] : []),
      ...(report.ammoLeftBehind > 0 ? [`${report.ammoLeftBehind} ammo`] : []),
      ...goods(report.goodsLeftBehind),
    ];
    const paid = {
      won: boss && !report.recovered ? `The ${this.stage().battle.enemy.name} has fallen. The lane is clear.` : `Reward: ${rewards.join(", ")}`,
      lost: "The run is over. Salvagers send their regards.",
      draw: report.goods.length ? "Recycled: " + goods(report.goods).join(", ") : "No rewards.",
    }[outcome];
    const { offer } = report;
    const extended = offer !== undefined;
    const manage = outcome === "won" && !boss;

    const x = viewport.width / 2;
    let y = extended ? 165 : manage ? 245 : 268;
    const line = (text: string, size: number, color?: string) =>
      addText(this, x, y, text, size, color).setOrigin(0.5).setDepth(11);
    line(title, 28);
    y += manage ? 38 : 50;
    if (!extended) {
      line(spent.join("    "), 16, colors.mutedText);
      y += 34;
      const summary = line(paid, 18);
      summary.setScale(Math.min(1, 600 / summary.width));
      y += 32;
    } else if (changed.length) {
      line(changed.join("    "), 17, "#ffb4b4");
      y += 32;
    }
    if (extended && report.stake) {
      // A fight taken for a ship mod still says whether it came aboard.
      line(report.stake.taken ? `${report.stake.item.name} is aboard` : `No room for ${report.stake.item.name}`, 17);
      y += 32;
    }
    if (leftBehind.length > 0) line(`No cargo room for ${leftBehind.join(", ")}`, 16, "#ffb4b4");
    if (manage && !extended) {
      y += 40;
      line("Click SHIP in the top bar to make room.", 15, "#80d9ee");
      y += 30;
      if (report.offered.length) this.resultButton(x, y, "Choose supplies", () => {
        this.sorting = true;
        this.showResult(outcome);
      }).setFontSize(16);
      y += 40;
    }

    const leave = (take?: number) => {
      const chosen = take === undefined ? undefined : offer?.[take]?.prize;
      const module = chosen?.kind === "module" ? chosen.module : report.recovered;
      const finish = (upgrade?: number) => {
        const action = { type: "leaveBattle", take, leave: [...this.leaving], upgrade } as const;
        const run = applyAction(runConfig, this.run, action);
        this.scene.start(run.stage.name === "bonus" ? "port" : run.stage.name === "event" ? "event" : "map", { run });
      };
      if (module) claimCopy(this, this.stage().ship, module, finish);
      else finish();
    };
    if (offer) {
      line("Choose one bonus or skip", 16);
      y += 20;
      offer.forEach(({ prize, reason }, index) => {
        this.drawPrize(prize, x + (index - (offer.length - 1) / 2) * 344, y, reason, () => leave(index));
      });
      y += 196 + 28;
    }
    const restart = lost || (boss && !onward);
    if (restart) drawRunSummary(this, this.run, 550);
    const label = onward ? `Act ${act + 1} • Claim reward` : restart ? "New run" : offer ? "Take nothing" : "Continue";
    const bottom = extended ? y + 6 : manage ? 468 : 440;
    this.resultButton(x, bottom, label, () => (restart ? this.scene.start("shipSelect") : leave()));
    // Behind all of the above, and only as big as it needs.
    const panel = extended ? { top: 135, width: 1060, height: bottom + 30 - 135 } : { top: manage ? 210 : 235, width: manage ? 660 : 520, height: manage ? 294 : 250 };
    this.add
      .rectangle(x, panel.top, panel.width, panel.height, colors.panel)
      .setOrigin(0.5, 0)
      .setStrokeStyle(2, colors.route)
      .setDepth(9);
  }

  /** Only unclaimed supplies are selectable here. Owned cargo stays in the ship panel. */
  private drawSorting(report: ReturnType<typeof battleReport>): void {
    const { battle, ship } = this.stage();
    const hold = { consumables: this.run.consumables, droneUnits: battle.droneUnits, fuel: battle.fuel, ammo: battle.ammo, goods: this.run.goods };
    const again = () => this.showResult("won");
    const text = (x: number, y: number, content: string, size = 16, color = colors.text) =>
      addText(this, x, y, content, size, color).setOrigin(0.5).setDepth(11);
    this.add.rectangle(640, 360, 800, 294, colors.panel).setStrokeStyle(2, colors.connection).setDepth(9);
    text(640, 246, "Choose supplies", 26);
    text(640, 284, "Select a reward to take it or leave it behind", 15, colors.mutedText);
    const spread = (index: number, count: number, width: number) => 640 + (index - (count - 1) / 2) * width;
    report.offered.forEach(({ what, name, units }, i) => {
      const skipped = this.leaving.has(what);
      const loaded = what === "fuel" ? report.fuel : what === "ammo" ? report.ammo :
        report.goods.find(entry => entry.good.id === what)?.units ?? 0;
      const label = skipped ? `Skip ${units} ${name}` : `Take ${loaded}/${units} ${name}`;
      this.resultButton(spread(i, report.offered.length, 180), 332, label, () => {
        if (!this.leaving.delete(what)) this.leaving.add(what);
        again();
      }).setFontSize(16).setAlpha(skipped ? 0.6 : 1);
    });
    text(640, 390, `On board    ${cargoUsed(ship, hold)} / ${cargoCapacity(ship)} cargo`, 18);
    this.resultButton(640, 460, "Back to rewards", () => {
      this.sorting = false;
      again();
    });
  }

  private resultButton(x: number, y: number, label: string, onClick: () => void) {
    return addText(this, x, y, label, 20)
      .setOrigin(0.5)
      .setDepth(11)
      .setBackgroundColor("#134050")
      .setPadding(18, 8)
      .setInteractive({ useHandCursor: true })
      .on("pointerdown", onClick);
  }

  /** A module or item the enemy left, with what it does and a button to take it. */
  private drawPrize(prize: Prize, x: number, top: number, reason: string | undefined, take: () => void): void {
    const card = { left: x - 160, top, width: 320, height: 196 };
    this.add
      .rectangle(card.left, card.top, card.width, card.height, colors.background)
      .setOrigin(0)
      .setStrokeStyle(1, colors.connection)
      .setDepth(10);
    const text = (y: number, content: string, size: number, color?: string) =>
      addText(this, card.left + 12, y, content, size, color).setDepth(11);
    const title = prize.kind === "module" ? prize.module.name : prize.kind === "item" ? prize.item.name :
      { credits: "Salvage payment", repair: "Patch the hull", ammo: "Ammo crate", fuel: "Fuel cache" }[prize.kind];
    text(card.top + 10, title, 18);
    let lines: string[];
    if (prize.kind === "item") {
      itemIcon(this, prize.item, card.left + 275, top + 60, 64, x - 184, top - 118, 22, 11);
      lines = ["1 cargo", ...prize.item.effects.map(describeEffect)];
    } else if ("amount" in prize) {
      this.add.image(card.left + 262, top + 73, rewardTexture(this, prize.kind)).setScale(2).setDepth(11);
      const unit = prize.kind === "repair" ? "hull" : prize.kind;
      text(top + 64, `+${prize.amount} ${unit}`, 25, "#80d9ee");
      text(top + 121, prize.kind === "repair" ? "Up to maximum hull" :
        prize.kind === "credits" ? "Spend at any shop" : "Requires room for the full crate", 14, colors.mutedText);
      lines = [];
    } else {
      const { module } = prize;
      const stats = moduleStats(module)
        .filter((stat) => stat.label !== "Grid cells")
        .map((stat) => `${stat.label} ${stat.text}`);
      const notes = moduleNotes(module);
      const copy = copyNote(this.stage().ship, module);
      lines = copy ? [copy] : [
        ...stats,
        ...(notes ? [notes] : []),
        `Takes ${cellsOf(module.shape).length * cargoPerModuleCell} cargo until you place it`,
      ];
      addShape(this, card.left + card.width - 10, card.top + 10, module, 24).setDepth(11);
    }
    addDescription(this, card.left + 12, card.top + 38, lines.join("\n"), 13, colors.mutedText)
      .setDepth(11).setWordWrapWidth(card.width - 100);
    if (reason) text(card.top + card.height - 26, reason, 15, "#ffb4b4");
    else this.resultButton(x, card.top + card.height - 22, "Take it", take);
  }
}
