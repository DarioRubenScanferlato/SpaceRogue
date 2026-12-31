import { renderScale } from "./theme";
import { drawRunSummary } from "./runSummary";
import { purchaseDestination } from "../game/port";
import { claimCopy, copyNote } from "./copies";
import type { EventTerms } from "../game/encounters";
import { canLift, cellsOf, graftRepair, moduleOnShip, moveSpots, upgradedModule, type Cell, type Perk, type Ship } from "../game/ship";
import { Rejected } from "../game/rejected";
import { deckPosition, drawGrid } from "./shipView";
import { shopModule } from "./shopModule";
import { describeEffect, moduleStats } from "./stats";
import { Scene } from "phaser";
import { runConfig } from "./runConfig";
import { escortEvent, upgradeEvent } from "../content/events";
import { vow, weldPairs } from "../game/deckEvents";
import { fusablePairs, fusedGun } from "../game/fuse";
import { partNames, planPart } from "../game/parts";
import {
  eventById,
  tradePrice,
  whyNot,
  type EventChoice,
  type EventEffect,
  type EventResult,
  type EventStage,
  type GameEvent,
} from "../game/event";
import { applyAction, type RunAction, type RunState } from "../game/run";
import { drawBackground, eventTexture, hullTexture } from "./art/textures";
import { drawShipStatus } from "./shipStatus";
import { colors, viewport } from "./theme";
import { addDescription, addButton, addText } from "./ui";

const area = { x: 290, width: 700 };
const middle = viewport.width / 2;

/** A situation, the choices it offers, and what came of the one taken. The rules decide. */
export class EventScene extends Scene {
  private run!: RunState;

  /** The choice waiting for a module to be picked. */
  private refitting?: number;

  /** The deck cell picked up, while the deck is being recut or welded. */
  private lifted?: Cell;

  /** The choice waiting for two guns to be picked. */
  private fusing?: number;

  /** The choice waiting for one weapon to be picked. */
  private arming?: number;

  constructor() {
    super("event");
  }

  init(data: { run: RunState }): void {
    this.run = data.run;
    this.refitting = (data as { refitting?: number }).refitting;
    this.lifted = (data as { lifted?: Cell }).lifted;
    this.fusing = (data as { fusing?: number }).fusing;
    this.arming = (data as { arming?: number }).arming;
  }

  create(): void {
    this.cameras.main.setOrigin(0, 0).setZoom(renderScale);
    const stage = this.stage();
    const event = eventById(runConfig, stage.eventId);
    drawBackground(this, "event", this.run);
    drawShipStatus(this, this.run, (run) => this.scene.restart({ run }));
    if (stage.result?.recuts && stage.ship.hull > 0) return this.drawRecut(stage, stage.result.recuts);
    if (stage.result?.weld && stage.ship.hull > 0) return this.drawWeld(stage, stage.result);
    // A proposed event gets no picture of its own until the owner approves it.
    if (event.id === upgradeEvent.id) {
      // Until then it shows your ship: with the upgrade while it is on offer, and as it is after.
      const { ship, terms, result } = stage;
      this.add.image(middle, 190, hullTexture(this, !result && terms?.perk ? this.partPlan(ship, terms.perk)?.ship ?? ship : ship)).setScale(5);
    } else if (event.id !== escortEvent.id) {
      const picture = this.add.image(middle, 184, eventTexture(this, event.id));
      picture.setScale(400 / picture.width);
    }
    addText(this, middle, 322, event.name, 28).setOrigin(0.5);
    addDescription(this, middle, 358, event.situation, 17, colors.mutedText).setOrigin(0.5);
    const offered = !stage.result && stage.terms?.perk;
    if (offered) {
      const replaced = this.partPlan(stage.ship, offered)?.replaced;
      const name = `${partNames[offered.fitting]} part ${offered.name}${replaced ? ` (replaces ${replaced.name})` : ""}`;
      addText(this, middle, 388, `${name}: ${offered.description}`, 15, gain).setOrigin(0.5);
    }
    const lent = !stage.result && stage.terms?.loan;
    if (lent) addText(this, middle, 388, `${lent.name}: ${moduleStats(lent).map((s) => `${s.label} ${s.text}`).join(" · ")}`, 15, gain).setOrigin(0.5);
    if (stage.result) this.drawResult(stage, stage.result);
    else if (this.refitting !== undefined) this.drawRefit(stage, this.refitting);
    else if (this.fusing !== undefined) this.drawFuse(stage, this.fusing);
    else if (this.arming !== undefined) this.drawArm(stage, event, this.arming);
    else this.drawChoices(stage, event);
  }

  private partPlan(ship: Ship, perk: Perk) {
    try {
      return planPart(ship, { perk }, this.run, runConfig.port.stationModules);
    } catch (error) {
      if (!(error instanceof Rejected)) throw error;
    }
  }

  private stage(): EventStage {
    if (this.run.stage.name !== "event") throw new Error("There is no event");
    return this.run.stage;
  }

  private act(action: RunAction): void {
    const run = applyAction(runConfig, this.run, action);
    if (run.stage.name === "event") this.scene.restart({ run });
    else this.scene.start(run.stage.name === "battle" ? "battle" : "map", { run });
  }

  /** Each choice with its terms. One that can't be paid for says why. */
  private drawChoices(stage: EventStage, event: GameEvent): void {
    event.choices.forEach((choice, index) => {
      // Room for the line naming an upgrade on offer.
      const y = (stage.terms?.perk || stage.terms?.loan ? 406 : 380) + index * (event.choices.length === 4 ? 83 : 98);
      const reason = whyNot(this.run, stage.ship, choice, stage.terms, runConfig);
      this.add.rectangle(area.x, y, area.width, 80, colors.panel).setOrigin(0);
      this.drawTerms(y, choice, stage.terms);
      const button = { x: area.x + 476, y: y + 22, width: 208, height: 42 };
      const fatal = choice.outcomes.some((outcome) => outcome.effects.some((effect) => effect.kind === "damage" && effect.hull >= stage.ship.hull));
      const warning = reason ?? (fatal ? "This could destroy your ship" : undefined);
      if (warning) addText(this, button.x + button.width / 2, y + 74, warning, 13, loss).setOrigin(0.5);
      const choose = () => {
        if (reason) return;
        if (choice.outcomes.some((outcome) => outcome.effects.some((effect) => effect.kind === "fuse"))) {
          this.scene.restart({ run: this.run, fusing: index });
        } else if (choice.outcomes.some((outcome) => outcome.effects.some((effect) => effect.kind === "vow" || effect.kind === "graft"))) {
          this.scene.restart({ run: this.run, arming: index });
        } else if (choice.outcomes.some((outcome) => outcome.effects.some((effect) => effect.kind === "refit" || effect.kind === "tinker"))) {
          this.scene.restart({ run: this.run, refitting: index });
        } else if (choice.outcomes.some((outcome) => outcome.effects.some((effect) => effect.kind === "trade" && effect.stock === "module"))) {
          claimCopy(this, stage.ship, stage.terms!.module!, (upgrade) => this.act({ type: "choose", index, upgrade }));
        } else this.act({ type: "choose", index });
      };
      const trades = choice.outcomes.some((outcome) => outcome.effects.some((effect) => effect.kind === "trade" && effect.stock === "module"));
      const copy = trades && stage.terms?.module ? copyNote(stage.ship, stage.terms.module) : undefined;
      if (copy) addText(this, area.x + 16, y + 74, copy, 12, gain).setOrigin(0, 0.5);
      addButton(this, button, choice.label, choose, !reason);
    });
  }

  /** Pick up an empty cell, then put it down on the edge of the deck. */
  private drawRecut({ ship }: EventStage, left: number): void {
    const size = 7;
    const { x, y, cell } = deckPosition(ship, middle - 38 * size, 180, size);
    addText(this, middle, 90, "Recut the deck", 28).setOrigin(0.5);
    addText(this, middle, 132, this.lifted ? "Put it down on a green cell, or pick another"
      : "Pick an outlined empty cell to move", 18, colors.mutedText).setOrigin(0.5);
    addText(this, middle, 158, `${left} ${left === 1 ? "move" : "moves"} left`, 16, gain).setOrigin(0.5);
    drawGrid(this, ship, x, y, cell);
    const marks = this.add.graphics().setDepth(3);
    const mark = (at: Cell, colour: number, fill: number, act: () => void) => {
      const left = x + at.x * cell, top = y + at.y * cell;
      marks.fillStyle(colour, fill).fillRect(left, top, cell, cell);
      marks.lineStyle(2, colour).strokeRect(left + 3, top + 3, cell - 6, cell - 6);
      this.add.zone(left, top, cell, cell).setOrigin(0).setInteractive({ useHandCursor: true }).on("pointerdown", act);
    };
    for (const at of cellsOf(ship.design.grid).filter((c) => canLift(ship, c))) {
      const held = this.lifted?.x === at.x && this.lifted.y === at.y;
      mark(at, 0xffd76a, held ? 0.45 : 0, () => this.scene.restart({ run: this.run, lifted: held ? undefined : at }));
    }
    const from = this.lifted;
    if (from) for (const to of moveSpots(ship, from)) mark(to, colors.good, 0.2, () => this.act({ type: "recutCell", from, to }));
    addButton(this, { x: middle - 90, y: 660, width: 180, height: 40 }, "Done", () => this.act({ type: "leaveEvent" }));
  }

  /** Each two guns the foundry could join, and what the pair would be. */
  private drawFuse(stage: EventStage, index: number): void {
    addText(this, middle, 392, "Pick the pair to fuse", 18).setOrigin(0.5);
    fusablePairs(stage.ship).slice(0, 5).forEach(([first, second], at) => {
      const gun = fusedGun(first, second);
      const y = 414 + at * 48;
      addButton(this, { x: area.x, y, width: 345, height: 42 }, gun.name,
        () => this.act({ type: "choose", index, pair: [first.uid, second.uid] }));
      const cost = [gun.energyPerShot && `${gun.energyPerShot} energy`, gun.ammoPerShot && `${gun.ammoPerShot} ammo`].filter(Boolean).join(" + ");
      addText(this, area.x + 360, y + 21, `${gun.shots} × ${gun.damage} then ${gun.second!.shots} × ${gun.second!.damage}  ·  ${gun.cooldownSeconds}s  ·  ${cost}`,
        14, colors.mutedText).setOrigin(0, 0.5);
    });
    addButton(this, { x: middle - 90, y: 660, width: 180, height: 40 }, "Back", () => this.scene.restart({ run: this.run }));
  }

  /** Which weapon the monk tunes or the surgeon opens, and what a tuned one would do. */
  private drawArm({ ship, terms }: EventStage, event: GameEvent, index: number): void {
    const vowing = event.choices[index]!.outcomes.some((outcome) => outcome.effects.some((effect) => effect.kind === "vow"));
    addText(this, middle, 392, vowing ? "Pick your one gun. The others are packed" : `Pick the weapon for ${event.choices[index]!.label}`, 18).setOrigin(0.5);
    const all = [...ship.installed, ...ship.stowed];
    all.filter((entry) => terms?.guns?.includes(entry.uid)).slice(0, 10).forEach((entry, at) => {
      const button = { x: area.x + (at % 2) * 355, y: 414 + Math.floor(at / 2) * 46, width: 345, height: 40 };
      const gun = moduleOnShip(ship, entry);
      let label = entry.module.name;
      if (vowing && gun.type === "weapon") {
        const after = vow(ship, entry.uid);
        const tuned = moduleOnShip(after, after.installed.find((m) => m.uid === entry.uid)!);
        if (tuned.type === "weapon") label += `  ·  damage ${gun.damage} → ${tuned.damage}`;
      }
      addButton(this, button, label, () => this.act({ type: "choose", index, uid: entry.uid }));
    });
    addButton(this, { x: middle - 90, y: 660, width: 180, height: 40 }, "Back", () => this.scene.restart({ run: this.run }));
  }

  /** Pick two empty cells to give up. A lit cell can still be chosen. */
  private drawWeld({ ship }: EventStage, result: EventResult): void {
    const weld = result.weld!;
    const size = 7;
    const { x, y, cell } = deckPosition(ship, middle - 38 * size, 180, size);
    addText(this, middle, 90, weld.by === "workshop" ? "Clear a workshop" : "Brace the door", 28).setOrigin(0.5);
    addText(this, middle, 132, this.lifted ? "Now pick the second cell"
      : weld.adjacent ? "Pick two empty cells that touch" : "Pick two empty cells to weld shut", 18, colors.mutedText).setOrigin(0.5);
    addText(this, middle, 158, result.offer ? `For the ${result.offer.name}` : "They hold no module for the rest of the run", 15, gain).setOrigin(0.5);
    drawGrid(this, ship, x, y, cell);
    const pairs = weldPairs(ship, this.run, weld, result.offer, runConfig.port.maxUpgrades);
    const same = (a: Cell, b: Cell) => a.x === b.x && a.y === b.y;
    const from = this.lifted;
    const open = from ? pairs.flatMap(([a, b]) => same(a, from) ? [b] : same(b, from) ? [a] : [])
      : pairs.flat().filter((at, i, all) => all.findIndex((other) => same(at, other)) === i);
    const marks = this.add.graphics().setDepth(3);
    for (const at of from ? [from, ...open] : open) {
      const left = x + at.x * cell, top = y + at.y * cell;
      const held = !!from && same(at, from);
      marks.fillStyle(held ? 0xffd76a : colors.good, held ? 0.45 : 0.2).fillRect(left, top, cell, cell);
      marks.lineStyle(2, held ? 0xffd76a : colors.good).strokeRect(left + 3, top + 3, cell - 6, cell - 6);
      this.add.zone(left, top, cell, cell).setOrigin(0).setInteractive({ useHandCursor: true }).on("pointerdown", () => {
        if (held) this.scene.restart({ run: this.run });
        else if (from) this.act({ type: "weld", cells: [from, at] });
        else this.scene.restart({ run: this.run, lifted: at });
      });
    }
  }

  private drawRefit(stage: EventStage, index: number): void {
    const owned = [...stage.ship.installed, ...stage.ship.stowed].filter((entry) => stage.terms?.refit?.includes(entry.uid));
    addText(this, middle, 392, "Pick a module to upgrade", 18).setOrigin(0.5);
    owned.slice(0, 10).forEach((entry, at) => {
      const button = { x: area.x + (at % 2) * 355, y: 414 + Math.floor(at / 2) * 46, width: 345, height: 40 };
      addButton(this, button, entry.module.name, () => this.act({ type: "choose", index, uid: entry.uid }));
    });
    addButton(this, { x: middle - 90, y: 660, width: 180, height: 40 }, "Back", () => this.scene.restart({ run: this.run }));
  }

  /** What a choice costs, then each thing that can come of it, with its chance. */
  private drawTerms(top: number, choice: EventChoice, terms?: EventTerms): void {
    const cost: Part[] = choice.fuelCost ? [{ text: `Costs ${choice.fuelCost} fuel`, color: loss }] : [];
    if (choice.cargoRequired) cost.push({ text: `Needs ${choice.cargoRequired} cargo`, color: colors.mutedText });
    if (choice.creditCost) cost.push({ text: `Costs ${choice.creditCost} credits`, color: loss });
    if (choice.ammoCost) cost.push({ text: `Costs ${choice.ammoCost} ammo`, color: loss });
    const total = choice.outcomes.reduce((sum, outcome) => sum + outcome.weight, 0);
    const lines = choice.outcomes.map((outcome) => {
      const odds: Part[] =
        choice.outcomes.length > 1 ? [{ text: `${Math.round((outcome.weight / total) * 100)}%`, color: colors.text }] : [];
      // A graft's price sits beside what it gives.
      const gets = outcome.effects.flatMap((effect) => effect.kind === "graft"
        ? [describeTerm(effect, terms), { text: `-${effect.hull} maximum hull`, color: loss }] : [describeTerm(effect, terms)]);
      const paid = cost;
      const empty: Part[] = gets.length === 0 && paid.length === 0 ? [{ text: "Nothing happens", color: colors.mutedText }] : [];
      return [...odds, ...paid, ...gets, ...empty];
    });
    const first = top + 43 - lines.length * 11;
    lines.forEach((parts, row) => {
      let x = area.x + 16;
      for (const { text, color } of parts) x += addText(this, x, first + row * 22, text, 16, color).width + 16;
    });
  }

  private drawResult(stage: EventStage, result: EventResult): void {
    const lost = stage.ship.hull <= 0;
    this.add.rectangle(area.x, 390, area.width, 240, colors.panel).setOrigin(0);
    const line = (y: number, text: string, size: number, color?: string) =>
      addText(this, middle, y, text, size, color).setOrigin(0.5);
    if (result.offer && !lost) {
      const module = result.offer;
      const copy = copyNote(stage.ship, module);
      const to = copy ? undefined : purchaseDestination(stage.ship, this.run, module);
      line(410, result.text, 18);
      shopModule(this, module, stage.ship.design.deck?.seed ?? 0, 432, 483);
      addText(this, 552, 432, module.name, 20, gain);
      const stats = moduleStats(module).map(s => `${s.label} ${s.text}`);
      addText(this, 552, 461, stats.join(" · "), 15).setWordWrapWidth(420);
      const blocked = to?.kind === "blocked" ? to.reason : undefined;
      addText(this, middle, 548, copy ?? blocked ?? describeChanges(result), 15, copy ? gain : blocked ? loss : colors.mutedText)
        .setOrigin(0.5).setWordWrapWidth(700).setAlign("center");
      const take = copy ? "Upgrade yours" : to?.kind === "grid" ? "Install" : to?.kind === "cargo" ? `Pack · ${to.space} cargo` : "No room";
      addButton(this, { x: 412, y: 570, width: 220, height: 40 }, take,
        () => claimCopy(this, stage.ship, module, (upgrade) => this.act({ type: "leaveEvent", take: true, upgrade })), !blocked);
      addButton(this, { x: 648, y: 570, width: 220, height: 40 }, "Leave it", () => this.act({ type: "leaveEvent" }));
      return;
    }
    line(434, result.text, 21);
    line(482, describeChanges(result) || "Nothing changes.", 17);
    const left = describeLeftBehind(result);
    if (left) line(514, `No cargo room for ${left}`, 15, "#ffb4b4");
    if (lost) drawRunSummary(this, this.run, 665);
    if (lost) line(548, "Your ship was destroyed. The run is over. The event will continue without you.", 17, "#ffb4b4");
    const label = lost ? "New run" : result.battle ? "Fight" : "Continue";
    addButton(this, { x: middle - 90, y: 570, width: 180, height: 40 }, label, () => {
      if (lost) this.scene.start("shipSelect");
      else this.act({ type: "leaveEvent" });
    });
  }
}

const gain = "#8fe0b4";
const loss = "#ffb4b4";

type Part = { text: string; color: string };

export function describeTerm(effect: EventEffect, terms?: EventTerms): Part {
  switch (effect.kind) {
    case "passenger": return { text: effect.mod ? `+${effect.payout} credits and a ship mod on arrival`
      : `+${effect.advance} credits now, +${effect.payout} on arrival`, color: gain };
    case "trade": {
      const stock = effect.stock === "module" ? terms?.module && upgradedModule(terms.module).name : terms?.mods?.map((item) => item.name).join(" + ");
      if (!stock) return { text: effect.stock === "module" ? "A refitted module" : "Two ship mods", color: gain };
      return { text: `${stock} · ${tradePrice(effect.stock, terms!)} credits`, color: gain };
    }
    case "rescue": return { text: "Fight beside them. If they live, they escort you this act", color: gain };
    case "cutModule": return { text: "A common or uncommon module", color: gain };
    case "perk": return { text: terms?.perk?.name ?? "A ship upgrade", color: gain };
    case "refit": return { text: `One upgrade for ${effect.units} ${effect.good.name.toLowerCase()}`, color: gain };
    case "cabins": {
      const enemy = runConfig.enemies.find((candidate) => candidate.id === terms?.enemyId);
      return effect.guarded ? { text: `Fight${enemy ? ` a ${enemy.name}` : ""} for a ship mod`, color: loss }
        : { text: "A ship mod", color: gain };
    }
    case "ammo": return { text: `+${effect.amount} ammo if space`, color: gain };
    case "module": return { text: effect.pool === "weapon" ? "Non-starter weapon" : "Thruster, shield or utility", color: gain };
    case "tuning": return { text: describeEffect(effect), color: effect.output ? colors.mutedText : loss };
    case "delivery": return { text: `+${effect.payout} credits next shop`, color: gain };
    case "credits":
      return { text: `+${effect.amount} credits`, color: gain };
    case "fuel":
      return { text: `+${effect.amount} fuel`, color: gain };
    case "goods":
      return { text: `+${effect.units} ${effect.good.name.toLowerCase()}`, color: gain };
    case "repair": return { text: `Repair up to ${effect.hull} hull`, color: gain };
    case "damage":
      return { text: `-${effect.hull} hull`, color: loss };
    case "charged":
      return { text: "Full energy next battle", color: gain };
    case "battle": {
      const enemy = runConfig.enemies.find((candidate) => candidate.id === effect.enemyId);
      return { text: `Fight a ${enemy?.name ?? effect.enemyId}`, color: loss };
    }
    case "buyFuel":
      return { text: `Buy up to ${effect.upTo} fuel, 1 credit for ${effect.unitsPerCredit}`, color: gain };
    case "swapAmmo":
      return { text: `Trade up to ${effect.upTo} ammo for as much fuel`, color: gain };
    case "recut":
      return { text: `Move up to ${effect.cells} empty cells`, color: gain };
    case "fuse": return { text: "Two guns become one, with both their damage and costs", color: gain };
    case "weld": return effect.by === "workshop" ? { text: "Give up 2 adjacent cells · free upgrade every 3rd win", color: gain }
      : { text: "Lose 2 empty cells for good", color: loss };
    case "vault": return { text: terms?.vault?.name ?? "A Rare module", color: gain };
    case "crate": return { text: "Carry 3 cells to the station for 3 new ones", color: gain };
    case "tinker": return { text: "One free upgrade", color: gain };
    case "vow": return { text: "+60% damage on one gun · no other weapon this run", color: gain };
    case "loan": return { text: `${terms?.loan?.name ?? "A Legendary module"} · ${effect.price} credits at a shop to keep it`, color: gain };
    case "graft": return { text: effect.graft === "splinter" ? "Half damage to everything else"
      : effect.graft === "leech" ? `A kill repairs ${graftRepair} hull` : "Starts each fight charged", color: gain };
  }
}

const signed = (amount: number, what: string) => (amount === 0 ? [] : [`${amount > 0 ? "+" : ""}${amount} ${what}`]);

function describeChanges(result: EventResult): string {
  return [
    ...(result.gained ? [result.gained] : []),
    ...(result.tuning ? [describeEffect(result.tuning)] : []),
    ...(result.delivery ? [`${result.delivery.space} sealed crates · +${result.delivery.payout} credits at next shop`] : []),
    ...signed(-result.hullLost, "hull"),
    ...signed(result.fuel, "fuel"),
    ...signed(result.ammo, "ammo"),
    ...signed(result.credits, "credits"),
    ...result.goods.map(({ good, units }) => `+${units} ${good.name.toLowerCase()}`),
    ...(result.charged ? ["full energy for your next battle"] : []),
  ].join(",  ");
}

function describeLeftBehind({ leftBehind }: EventResult): string {
  return [
    ...(leftBehind.ammo ? [`${leftBehind.ammo} ammo`] : []),
    ...(leftBehind.fuel > 0 ? [`${leftBehind.fuel} fuel`] : []),
    ...leftBehind.goods.map(({ good, units }) => `${units} ${good.name.toLowerCase()}`),
  ].join(", ");
}
