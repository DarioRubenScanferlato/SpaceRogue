import { recycleNow } from "./salvage";
import { encounterEnemy, generateEnemy } from "./variants";
import { createBattle } from "./battle";
import { addModule, changeGoods, draw, placeModule, purchaseDestination } from "./port";
import { Rejected } from "./rejected";
import { Rng } from "./rng";
import type { NonEmpty, RunConfig, RunState } from "./run";
import { ammoSize, maxHull, cargoRoom, type ReactorTuning, type Hold, type Item, type Module, type Ship, type TradeGood } from "./ship";

/** Something a beaten enemy leaves, to take or leave. */
export type Prize = { kind: "module"; module: Module } | { kind: "item"; item: Item }
  | { kind: "credits" | "repair" | "fuel" | "ammo"; amount: number };

export type EventEffect =
  | ReactorTuning
  | { kind: "delivery"; space: number; payout: number }
  | { kind: "ammo"; amount: number }
  | { kind: "module"; pool: "support" | "weapon" }
  | { kind: "credits"; amount: number }
  /** Fuel and goods are kept only as far as there is cargo room. */
  | { kind: "fuel"; amount: number }
  | { kind: "goods"; good: TradeGood; units: number }
  | { kind: "repair"; hull: number }
  | { kind: "damage"; hull: number }
  /** The next battle starts with every reactor's store full. */
  | { kind: "charged" }
  | { kind: "battle"; enemyId: string }
  /** As much fuel as fits and can be paid for, rounded up to a whole credit. */
  | { kind: "buyFuel"; upTo: number; unitsPerCredit: number }
  | { kind: "swapAmmo"; upTo: number };

export interface EventOutcome {
  /** Its chance, against the other outcomes of the choice. */
  weight: number;
  /** What the player is told happened. */
  text: string;
  effects: readonly EventEffect[];
}

export interface EventChoice {
  label: string;
  /** The odds and the price, as the player sees them before choosing. */
  detail?: string;
  cargoRequired?: number;
  creditCost?: number;
  ammoCost?: number;
  /** Fuel paid to make the choice. */
  fuelCost?: number;
  outcomes: NonEmpty<EventOutcome>;
}

export interface GameEvent {
  id: string;
  name: string;
  situation: string;
  choices: NonEmpty<EventChoice>;
}

/** What a choice did. */
export interface EventResult {
  offer?: Module;
  tuning?: ReactorTuning;
  delivery?: Ship["delivery"];
  text: string;
  /** Changes to what the ship carries, negative when spent. */
  credits: number;
  fuel: number;
  ammo: number;
  goods: Hold["goods"];
  hullLost: number;
  /** What there was no cargo room for. */
  leftBehind: { ammo?: number; fuel: number; goods: Hold["goods"] };
  charged: boolean;
  /** An enemy to fight on leaving. */
  battle?: string;
}

export interface EventStage {
  name: "event";
  ship: Ship;
  eventId: string;
  result?: EventResult;
}

export type EventAction = { type: "choose"; index: number } | { type: "leaveEvent"; take?: boolean };

export function eventById(config: RunConfig, id: string): GameEvent {
  const event = config.events.find((candidate) => candidate.id === id);
  if (!event) throw new Error(`No event ${id}`);
  return event;
}

/** Why the choice can't be made now, or nothing when it can. */
export function whyNot(state: RunState, ship: Ship, choice: EventChoice): string | undefined {
  if (choice.cargoRequired && cargoRoom(ship, state, "other") < choice.cargoRequired) return `Needs ${choice.cargoRequired} free cargo`;
  const fuelCost = choice.fuelCost ?? 0;
  if (fuelCost > state.fuel) return `Needs ${fuelCost} fuel`;
  if (choice.creditCost && state.credits < choice.creditCost) return `Needs ${choice.creditCost} credits`;
  if (choice.ammoCost && state.ammo < choice.ammoCost) return `Needs ${choice.ammoCost} ammo`;
  if (choice.outcomes.some(o => o.effects.some(e => e.kind === "repair")) && ship.hull >= maxHull(ship)) return "Hull full";
  const effects = choice.outcomes.flatMap((outcome) => outcome.effects);
  if (effects.some(({ kind }) => kind === "buyFuel")) {
    if (state.credits < 1) return "Needs a credit";
    if (cargoRoom(ship, state, "fuel") < 1) return "No cargo room for fuel";
  }
  if (state.ammo < 1 && effects.some(({ kind }) => kind === "swapAmmo")) return "Needs ammo";
  return undefined;
}

export function applyEventAction(state: RunState, config: RunConfig, action: EventAction): RunState {
  const { stage } = state;
  if (stage.name !== "event") throw new Rejected("There is no event");
  return action.type === "choose" ? choose(state, stage, config, action.index) : leaveEvent(state, stage, config, action.take);
}

function choose(state: RunState, stage: EventStage, config: RunConfig, index: number): RunState {
  if (stage.result) throw new Rejected("You have already chosen");
  const choice = eventById(config, stage.eventId).choices[index];
  if (!choice) throw new Rejected("That isn't a choice here");
  const reason = whyNot(state, stage.ship, choice);
  if (reason) throw new Rejected(reason);
  const rng = new Rng(state.rngState);
  // A certain outcome draws nothing from the generator.
  const outcome = choice.outcomes.length === 1 ? choice.outcomes[0] : roll(choice.outcomes, rng);

  const result: EventResult = {
    text: outcome.text,
    credits: -(choice.creditCost ?? 0),
    fuel: -(choice.fuelCost ?? 0),
    ammo: -(choice.ammoCost ?? 0),
    goods: [],
    hullLost: 0,
    leftBehind: { fuel: 0, goods: [] },
    charged: false,
  };
  let after: RunState = { ...state, rngState: rng.state, fuel: state.fuel + result.fuel,
    ammo: state.ammo + result.ammo, credits: state.credits + result.credits };
  let { ship } = stage;
  const room = (kind: "fuel" | "other") => cargoRoom(ship, after, kind);
  const credits = (amount: number) => {
    after = { ...after, credits: after.credits + amount };
    result.credits += amount;
  };
  const fuel = (amount: number) => {
    after = { ...after, fuel: after.fuel + amount };
    result.fuel += amount;
  };
  for (const effect of outcome.effects) {
    switch (effect.kind) {
      case "tuning":
        ship = { ...ship, buffs: [...ship.buffs, effect] };
        result.tuning = effect;
        break;
      case "delivery": {
        const { space = 0, payout = 0 } = ship.delivery ?? {};
        result.delivery = { space: effect.space, payout: effect.payout };
        ship = { ...ship, delivery: { space: space + effect.space, payout: payout + effect.payout } };
        break;
      }
      case "ammo": {
        const taken = Math.min(effect.amount, Math.floor(cargoRoom(ship, after, "ammo") / ammoSize(ship)));
        after = { ...after, ammo: after.ammo + taken };
        result.ammo += taken;
        if (taken < effect.amount) result.leftBehind.ammo = effect.amount - taken;
        break;
      }
      case "module": {
        const pool = config.port.modules.filter(m => effect.pool === "weapon" ? m.type === "weapon" :
          m.type === "thrusters" || m.type === "shield" || m.type === "utility");
        result.offer = draw(pool, 1, rng)[0];
        break;
      }
      case "credits":
        credits(effect.amount);
        break;
      case "fuel": {
        const taken = Math.min(effect.amount, room("fuel"));
        fuel(taken);
        result.leftBehind.fuel += effect.amount - taken;
        break;
      }
      case "goods": {
        const { good } = effect;
        const units = Math.min(effect.units, Math.floor(room("other") / good.size));
        after = { ...after, goods: changeGoods(after, good, units) };
        if (units > 0) result.goods = [...result.goods, { good, units }];
        if (units < effect.units) result.leftBehind.goods = [{ good, units: effect.units - units }];
        break;
      }
      case "repair": {
        const repaired = Math.min(effect.hull, maxHull(ship) - ship.hull);
        ship = { ...ship, hull: ship.hull + repaired };
        result.hullLost -= repaired;
        break;
      }
      case "damage": {
        ship = { ...ship, hull: ship.hull - effect.hull };
        const before = after.goods;
        after = recycleNow(ship, after, effect.hull);
        for (const { good, units } of after.goods) {
          const added = units - (before.find(entry => entry.good.id === good.id)?.units ?? 0);
          if (added > 0) result.goods = [...result.goods, { good, units: added }];
        }
        result.hullLost += effect.hull;
        break;
      }
      case "charged":
        after = { ...after, charged: true };
        result.charged = true;
        break;
      case "battle":
        result.battle = effect.enemyId;
        break;
      case "buyFuel": {
        const units = Math.min(effect.upTo, room("fuel"), after.credits * effect.unitsPerCredit);
        fuel(units);
        credits(-Math.ceil(units / effect.unitsPerCredit));
        break;
      }
      case "swapAmmo": {
        let units = Math.min(effect.upTo, after.ammo);
        // Ammo out of a magazine frees no room that fuel can use.
        while (units > 0 && cargoRoom(ship, { ...after, ammo: after.ammo - units }, "fuel") < units) units--;
        after = { ...after, ammo: after.ammo - units };
        result.ammo -= units;
        fuel(units);
        break;
      }
    }
  }
  return { ...after, rngState: rng.state, stage: { ...stage, ship, result } };
}

function leaveEvent(state: RunState, stage: EventStage, config: RunConfig, take = false): RunState {
  const { ship, result } = stage;
  if (!result) throw new Rejected("Make your choice first");
  if (ship.hull <= 0) throw new Rejected("Your ship was destroyed. The run is over");
  if (take) {
    if (!result.offer) throw new Rejected("No module offered");
    const destination = purchaseDestination(ship, state, result.offer);
    if (destination.kind === "blocked") throw new Rejected(destination.reason);
    const packed = addModule(ship, result.offer);
    const fitted = destination.kind === "grid" ? placeModule(packed, { uid: ship.nextUid, ...destination.spot }) : packed;
    return { ...state, stage: { name: "travel", ship: fitted } };
  }
  if (!result.battle) return { ...state, stage: { name: "travel", ship } };
  const enemy = config.enemies.find((candidate) => candidate.id === result.battle);
  if (!enemy) throw new Error(`No enemy ${result.battle}`);
  return startBattle(config, state, ship, enemy);
}

/** Opens a battle, using up a charge an event left. */
export function startBattle(config: RunConfig, state: RunState, ship: Ship, enemy: RunConfig["enemies"][number]): RunState {
  const node = state.map[state.currentNodeId]!;
  const foe = node.enemySeed !== undefined && node.kind === "battle" && node.encounter === enemy.id
    ? generateEnemy(enemy, node.enemySeed)
    : encounterEnemy(enemy, `${JSON.stringify(state.map)} ${state.currentNodeId}`);
  const rng = new Rng(state.rngState);
  let battle = createBattle(ship, foe, rng.int(0, 2 ** 31 - 1), state, config.spreadWeaponPower);
  const { charged, ...rest } = state;
  if (charged) {
    battle = { ...battle, reactors: battle.reactors.map((reactor) => ({ ...reactor, energy: reactor.energyCap })) };
  }
  // Drawn now, so that the same seed offers the same things however the fight is fought.
  const { offer } = enemy.rewards;
  const prizes: Prize[] | undefined =
    offer && (offer.chance === undefined || rng.next() < offer.chance) ?
    (offer.kind === "module"
      ? draw(config.port.modules.filter(m => !offer.ids || offer.ids.includes(m.id)), offer.choices, rng).map((module) => ({ kind: "module", module }))
      : draw(config.port.items, offer.choices, rng).map((item) => ({ kind: "item", item }))) : undefined;
  // Keep the existing equipment roll and run RNG. The extra choices must not reroll later encounters.
  const choices = config.fightChoices && node.kind !== "boss"
    ? fightPrizes(enemy.challenge, prizes?.[0], new Rng(rng.state ^ 0x218))
    : prizes;
  return {
    ...rest,
    rngState: rng.state,
    stage: { name: "battle", ship, battle, ...(choices && { offer: choices }) },
  };
}

function fightPrizes(rating: number, equipment: Prize | undefined, rng: Rng): Prize[] {
  const pool: Prize[] = [
    { kind: "repair", amount: 1 + rating },
    { kind: "fuel", amount: 2 + rating },
    { kind: "ammo", amount: 2 + 2 * rating },
  ];
  // Always leave a useful option even when both hull and cargo are full.
  return [
    ...(equipment ? [equipment] : []),
    ...draw(pool, equipment ? 1 : 2, rng),
    { kind: "credits", amount: 3 + 2 * rating },
  ];
}

function roll(outcomes: NonEmpty<EventOutcome>, rng: Rng): EventOutcome {
  let left = rng.next() * outcomes.reduce((total, outcome) => total + outcome.weight, 0);
  for (const outcome of outcomes) {
    left -= outcome.weight;
    if (left < 0) return outcome;
  }
  return outcomes[0];
}
