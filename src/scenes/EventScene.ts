import { renderScale } from "./theme";
import { drawRunSummary } from "./runSummary";
import { purchaseDestination } from "../game/port";
import { shopModule } from "./shopModule";
import { describeEffect, moduleStats } from "./stats";
import { Scene } from "phaser";
import { runConfig } from "./runConfig";
import {
  eventById,
  whyNot,
  type EventChoice,
  type EventEffect,
  type EventResult,
  type EventStage,
  type GameEvent,
} from "../game/event";
import { applyAction, type RunAction, type RunState } from "../game/run";
import { drawBackground, eventTexture } from "./art/textures";
import { drawShipStatus } from "./shipStatus";
import { colors, viewport } from "./theme";
import { addDescription, addButton, addText } from "./ui";

const area = { x: 290, width: 700 };
const middle = viewport.width / 2;

/** A situation, the choices it offers, and what came of the one taken. The rules decide. */
export class EventScene extends Scene {
  private run!: RunState;

  constructor() {
    super("event");
  }

  init(data: { run: RunState }): void {
    this.run = data.run;
  }

  create(): void {
    this.cameras.main.setOrigin(0, 0).setZoom(renderScale);
    const stage = this.stage();
    const event = eventById(runConfig, stage.eventId);
    drawBackground(this, "event", this.run);
    drawShipStatus(this, this.run, (run) => this.scene.restart({ run }));
    const picture = this.add.image(middle, 184, eventTexture(this, event.id));
    picture.setScale(400 / picture.width);
    addText(this, middle, 322, event.name, 28).setOrigin(0.5);
    addDescription(this, middle, 358, event.situation, 17, colors.mutedText).setOrigin(0.5);
    if (stage.result) this.drawResult(stage, stage.result);
    else this.drawChoices(stage, event);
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
      const y = 380 + index * (event.choices.length === 4 ? 83 : 98);
      const reason = whyNot(this.run, stage.ship, choice);
      this.add.rectangle(area.x, y, area.width, 80, colors.panel).setOrigin(0);
      this.drawTerms(y, choice);
      const button = { x: area.x + 476, y: y + 22, width: 208, height: 42 };
      if (reason) addText(this, button.x + button.width / 2, y + 74, reason, 13, loss).setOrigin(0.5);
      const choose = () => {
        if (!reason) this.act({ type: "choose", index });
      };
      addButton(this, button, choice.label, choose, !reason);
    });
  }

  /** What a choice costs, then each thing that can come of it, with its chance. */
  private drawTerms(top: number, choice: EventChoice): void {
    const cost: Part[] = choice.fuelCost ? [{ text: `Costs ${choice.fuelCost} fuel`, color: loss }] : [];
    if (choice.cargoRequired) cost.push({ text: `Needs ${choice.cargoRequired} cargo`, color: colors.mutedText });
    if (choice.creditCost) cost.push({ text: `Costs ${choice.creditCost} credits`, color: loss });
    if (choice.ammoCost) cost.push({ text: `Costs ${choice.ammoCost} ammo`, color: loss });
    const total = choice.outcomes.reduce((sum, outcome) => sum + outcome.weight, 0);
    const lines = choice.outcomes.map((outcome) => {
      const odds: Part[] =
        choice.outcomes.length > 1 ? [{ text: `${Math.round((outcome.weight / total) * 100)}%`, color: colors.text }] : [];
      const gets = outcome.effects.map(describeTerm);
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
      const to = purchaseDestination(stage.ship, this.run, module);
      line(410, result.text, 18);
      shopModule(this, module, stage.ship.design.deck?.seed ?? 0, 432, 483);
      addText(this, 552, 432, module.name, 20, gain);
      const stats = moduleStats(module).map(s => `${s.label} ${s.text}`);
      addText(this, 552, 461, stats.join(" · "), 15).setWordWrapWidth(420);
      line(548, to.kind === "blocked" ? to.reason : describeChanges(result), 15, to.kind === "blocked" ? loss : colors.mutedText);
      const take = to.kind === "grid" ? "Install" : to.kind === "cargo" ? `Pack · ${to.space} cargo` : "No room";
      addButton(this, { x: 412, y: 570, width: 220, height: 40 }, take,
        () => this.act({ type: "leaveEvent", take: true }), to.kind !== "blocked");
      addButton(this, { x: 648, y: 570, width: 220, height: 40 }, "Leave it", () => this.act({ type: "leaveEvent" }));
      return;
    }
    line(434, result.text, 21);
    line(482, describeChanges(result) || "Nothing changes.", 17);
    const left = describeLeftBehind(result);
    if (left) line(514, `No cargo room for ${left}`, 15, "#ffb4b4");
    if (lost) drawRunSummary(this, this.run, 665);
    if (lost) line(548, "Your ship was destroyed. The run is over.", 17, "#ffb4b4");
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

export function describeTerm(effect: EventEffect): Part {
  switch (effect.kind) {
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
  }
}

const signed = (amount: number, what: string) => (amount === 0 ? [] : [`${amount > 0 ? "+" : ""}${amount} ${what}`]);

function describeChanges(result: EventResult): string {
  return [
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
