import { recycleNow } from "./salvage";
import { encounterEnemy, encounterFleet } from "./variants";
import { createBattle } from "./battle";
import { joinFaction } from "./factions";
import { canCarry, carry, type EventTerms } from "./encounters";
import { newAlly, newEscort } from "./ally";
import { planPart, takePart } from "./parts";
import { deckRefusal, vow, weldPairs, type Weld } from "./deckEvents";
import { fuseGuns } from "./fuse";
import { addModule, changeGoods, claimModule, draw, placeModule, purchaseDestination, upgradeShip, upgradeTargets, usable } from "./port";
import { Rejected } from "./rejected";
import { Rng } from "./rng";
import type { NonEmpty, RunConfig, RunState } from "./run";
import { ammoSize, maxHull, cargoOverflow, cargoRoom, upgradedModule, type ReactorTuning, type Hold, type Item, type Module, type Ship, type TradeGood, moveCell, type Cell, firstPlacement, sealCells, type Graft, type OwnedModule } from "./ship";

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
  | { kind: "swapAmmo"; upTo: number }
  /** Move up to this many empty cells along the edge of the deck. */
  | { kind: "recut"; cells: number }
  /** `advance` is paid now and `payout` on arrival. `mod` adds a ship mod to the pay. */
  | { kind: "passenger"; space: number; advance: number; payout: number; mod: boolean }
  /** Buys the refitted module or the two ship mods at list price. */
  | { kind: "trade"; stock: "module" | "bundle" }
  | { kind: "cutModule" }
  | { kind: "refit"; good: TradeGood; units: number }
  | { kind: "cabins"; guarded: boolean }
  /** Fight beside a ship under attack. It joins if it survives the win. */
  | { kind: "rescue" }
  /** One of the ship upgrades, shown before the choice (T285). */
  | { kind: "perk" }
  /** Two fitted guns become one (T296). */
  | { kind: "fuse" }
  /** Two empty cells, of the player's picking, leave the deck for good. */
  | ({ kind: "weld" } & Weld)
  /** The Rare module shown before the choice, to take once the door is braced. */
  | { kind: "vault" }
  /** A crate that rides on the deck to the act's station, and unfolds into new cells. */
  | { kind: "crate" }
  /** A free upgrade from the tinker aboard. */
  | { kind: "tinker" }
  /** One gun hits harder, and no other can be fitted for the run (T297). */
  | { kind: "vow" }
  /** The Legendary module shown, to keep for `price` credits at a shop or give back at the station. */
  | { kind: "loan"; price: number }
  /** A trait on a weapon of your choice, for maximum hull. */
  | { kind: "graft"; graft: Graft; hull: number };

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
  /** Cells still to be picked and given up, before leaving. */
  weld?: Weld;
  /** Deck cells still to be moved, before leaving. */
  recuts?: number;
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
  /** A ship mod that follows if that fight is won. */
  stake?: Item;
  /** Set when the fight is beside a ship that may join. */
  rescue?: number;
  /** What the encounter did that no number shows. */
  gained?: string;
}

export interface EventStage {
  name: "event";
  ship: Ship;
  eventId: string;
  terms?: EventTerms;
  result?: EventResult;
}

export type EventAction =
  | { type: "choose"; index: number; uid?: number; upgrade?: number; pair?: readonly [number, number] }
  | { type: "weld"; cells: readonly [Cell, Cell] }
  | { type: "leaveEvent"; take?: boolean; upgrade?: number }
  | { type: "recutCell"; from: Cell; to: Cell };

export function eventById(config: RunConfig, id: string): GameEvent {
  const event = [...config.events, ...(config.tinkerWork ? [config.tinkerWork] : [])].find((candidate) => candidate.id === id);
  if (!event) throw new Error(`No event ${id}`);
  return event;
}

/** Why the choice can't be made now, or nothing when it can. */
export function whyNot(state: RunState, ship: Ship, choice: EventChoice, terms: EventTerms = {}, config?: RunConfig): string | undefined {
  for (const effect of choice.outcomes.flatMap((outcome) => outcome.effects)) {
    const refused = config && deckRefusal(config, state, ship, effect, terms);
    if (refused) return refused;
    if (effect.kind === "passenger") {
      if (ship.passenger) return "You already carry a passenger";
      if (!terms.destination) return "No stop within reach";
    }
    if (effect.kind === "trade") {
      const reason = whyNotTrade(state, ship, effect.stock, terms);
      if (reason) return reason;
    }
    if (effect.kind === "refit") {
      if (!terms.refit?.length) return "Nothing to upgrade";
      if ((state.goods.find((entry) => entry.good.id === effect.good.id)?.units ?? 0) < effect.units) return `Needs ${effect.units} ${effect.good.name.toLowerCase()}`;
    }
    if (effect.kind === "rescue") {
      if (state.escort) return `${state.escort.name} already flies with you`;
      if (!terms.enemyId) return "Nobody to fight";
    }
    if (effect.kind === "perk") {
      if (!terms.perk) return "You have every upgrade";
      const plan = config && planPart(ship, { perk: terms.perk }, state, config.port.stationModules);
      if (plan?.refusal) return plan.refusal;
      // A part that takes a cargo bay with it can't leave the hold fuller than it may be.
      if (plan && cargoOverflow(plan.ship, state) > cargoOverflow(ship, state)) return "Make cargo room first";
    }
    if (effect.kind === "cabins") {
      if (!terms.mods?.length) return "You carry every ship mod";
      if (!canCarry(ship, state, terms.mods)) return `No room for what ${terms.mods[0]!.name} takes`;
    }
  }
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

export function tradePrice(stock: "module" | "bundle", terms: EventTerms): number {
  return stock === "module" ? terms.module?.price ?? 0 : (terms.mods ?? []).reduce((sum, item) => sum + item.price, 0);
}

function whyNotTrade(state: RunState, ship: Ship, stock: "module" | "bundle", terms: EventTerms): string | undefined {
  if (stock === "module" ? !terms.module : (terms.mods?.length ?? 0) < 2) return "Sold out";
  const price = tradePrice(stock, terms);
  if (state.credits < price) return `Needs ${price} credits`;
  if (stock === "bundle") return canCarry(ship, state, terms.mods!) ? undefined : "No cargo room for them";
  if (upgradeTargets(ship, terms.module!).length) return undefined;
  const to = purchaseDestination(ship, state, upgradedModule(terms.module!));
  return to.kind === "blocked" ? to.reason : undefined;
}

export function applyEventAction(state: RunState, config: RunConfig, action: EventAction): RunState {
  const { stage } = state;
  if (stage.name !== "event") throw new Rejected("There is no event");
  if (action.type === "recutCell") return recut(state, stage, action.from, action.to);
  if (action.type === "weld") return weld(state, stage, config, action.cells);
  return action.type === "choose" ? choose(state, stage, config, action.index, action.uid, action.upgrade, action.pair)
    : leaveEvent(state, stage, config, action.take, action.upgrade);
}

function recut(state: RunState, stage: EventStage, from: Cell, to: Cell): RunState {
  const { result } = stage;
  if (!result?.recuts) throw new Rejected("There are no cells to move");
  return { ...state, stage: { ...stage, ship: moveCell(stage.ship, from, to), result: { ...result, recuts: result.recuts - 1 } } };
}

function weld(state: RunState, stage: EventStage, config: RunConfig, cells: readonly [Cell, Cell]): RunState {
  const { result } = stage;
  if (!result?.weld) throw new Rejected("There is nothing to weld");
  const at = (cell: Cell) => `${cell.x},${cell.y}`;
  const chosen = cells.map(at).sort().join();
  if (!weldPairs(stage.ship, state, result.weld, result.offer, config.port.maxUpgrades)
    .some(pair => pair.map(at).sort().join() === chosen)) throw new Rejected("Those cells can't be given up");
  const sealed = sealCells(stage.ship, cells, result.weld.by);
  const ship = result.weld.by === "workshop" ? { ...sealed, tinker: { wins: 0 } } : sealed;
  const { weld: done, ...rest } = result;
  return { ...state, stage: { ...stage, ship, result: rest } };
}

function choose(state: RunState, stage: EventStage, config: RunConfig, index: number, uid?: number, upgrade?: number,
  pair?: readonly [number, number]): RunState {
  if (stage.result) throw new Rejected("You have already chosen");
  const choice = eventById(config, stage.eventId).choices[index];
  if (!choice) throw new Rejected("That isn't a choice here");
  const reason = whyNot(state, stage.ship, choice, stage.terms, config);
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
  const terms = stage.terms ?? {};
  for (const effect of outcome.effects) {
    switch (effect.kind) {
      case "recut":
        result.recuts = effect.cells;
        break;
      case "passenger":
        ship = { ...ship, passenger: { to: terms.destination!, space: effect.space, payout: effect.payout, mod: effect.mod } };
        if (effect.advance) credits(effect.advance);
        result.gained = `Passenger aboard. ${effect.space} cargo until you reach the marked stop`;
        break;
      case "trade": {
        credits(-tradePrice(effect.stock, terms));
        if (effect.stock === "bundle") {
          for (const item of terms.mods!) ship = carry(ship, item);
          result.gained = terms.mods!.map((item) => item.name).join(" and ");
          break;
        }
        const module = terms.module!;
        if (upgrade !== undefined || upgradeTargets(ship, module, config.port.maxUpgrades).length) {
          const claimed = claimModule(ship, module, config.port.maxUpgrades, upgrade);
          ship = claimed.ship;
          result.gained = `Your ${module.name} is upgraded`;
          break;
        }
        const to = purchaseDestination(ship, after, upgradedModule(module));
        const added = upgradeShip(addModule(ship, module), ship.nextUid, config.port.maxUpgrades);
        const fitted = to.kind === "grid" ? placeModule(added, { uid: ship.nextUid, ...to.spot }) : added;
        ship = { ...fitted, hull: ship.hull + maxHull(fitted) - maxHull(ship) };
        result.gained = `${upgradedModule(module).name}, ${to.kind === "grid" ? "installed" : "packed in cargo"}`;
        break;
      }
      case "rescue":
        result.battle = terms.enemyId;
        result.rescue = terms.rescue;
        break;
      case "cutModule":
        result.offer = terms.wreck;
        break;
      case "refit": {
        const target = uid ?? terms.refit![0]!;
        if (!terms.refit!.includes(target)) throw new Rejected("That module can't be upgraded");
        const before = maxHull(ship);
        ship = upgradeShip(ship, target, config.port.maxUpgrades);
        ship = { ...ship, hull: ship.hull + maxHull(ship) - before };
        after = { ...after, goods: changeGoods(after, effect.good, -effect.units) };
        const owned = [...ship.installed, ...ship.stowed].find((entry) => entry.uid === target)!;
        result.gained = `${owned.module.name} upgraded for ${effect.units} ${effect.good.name.toLowerCase()}`;
        break;
      }
      case "cabins": {
        const item = terms.mods![0]!;
        if (effect.guarded && terms.enemyId) {
          result.battle = terms.enemyId;
          result.stake = item;
        } else {
          ship = carry(ship, item);
          result.gained = item.name;
        }
        break;
      }
      case "fuse": {
        if (!pair) throw new Rejected("Pick two guns to fuse");
        ship = fuseGuns(ship, ...pair);
        const fused = ship.installed.find(m => pair.includes(m.uid))!;
        result.gained = `Fused: ${fused.module.name}`;
        break;
      }
      case "weld":
        result.weld = { by: effect.by, ...(effect.adjacent && { adjacent: true }) };
        break;
      case "vault":
        result.offer = terms.vault;
        break;
      case "vow": {
        const gun = uid ?? terms.guns![0]!;
        if (!terms.guns!.includes(gun)) throw new Rejected("That gun can't take the vow");
        ship = vow(ship, gun);
        result.gained = `${ship.installed.find((m) => m.uid === gun)!.module.name} is your one gun`;
        break;
      }
      case "loan": {
        const module = terms.loan!;
        const spot = firstPlacement(ship, module)!;
        const lent = ship.nextUid;
        const fitted = placeModule(addModule(ship, module), { uid: lent, ...spot });
        ship = { ...fitted, installed: fitted.installed.map((m) => m.uid === lent ? { ...m, loan: effect.price } : m) };
        ship = { ...ship, hull: stage.ship.hull + maxHull(ship) - maxHull(stage.ship) };
        result.gained = `${module.name} installed, on loan`;
        break;
      }
      case "graft": {
        const gun = uid ?? terms.guns![0]!;
        if (!terms.guns!.includes(gun)) throw new Rejected("That weapon can't be grafted");
        const graft = <T extends OwnedModule>(m: T): T => m.uid === gun ? { ...m, graft: effect.graft } : m;
        ship = { ...ship, installed: ship.installed.map(graft), stowed: ship.stowed.map(graft),
          buffs: [...ship.buffs, { kind: "maxHull", amount: -effect.hull }] };
        // The hull that comes out goes with it, as the surgeon asked.
        ship = { ...ship, hull: Math.min(ship.hull - effect.hull, maxHull(ship)) };
        const owned = [...ship.installed, ...ship.stowed].find((m) => m.uid === gun)!;
        result.gained = `${owned.module.name} grafted: ${effect.graft}. -${effect.hull} maximum hull`;
        break;
      }
      case "crate": {
        const crate = config.crate!;
        const spot = firstPlacement(ship, crate)!;
        const uid = ship.nextUid;
        ship = placeModule(addModule(ship, crate), { uid, ...spot });
        result.gained = `${crate.name} aboard. Keep it on the deck until the station`;
        break;
      }
      case "tinker": {
        const target = uid ?? terms.refit![0]!;
        if (!terms.refit!.includes(target)) throw new Rejected("That module can't be upgraded");
        const before = maxHull(ship);
        ship = upgradeShip(ship, target, config.port.maxUpgrades);
        ship = { ...ship, hull: ship.hull + maxHull(ship) - before };
        const owned = [...ship.installed, ...ship.stowed].find((entry) => entry.uid === target)!;
        result.gained = `${owned.module.name} upgraded`;
        break;
      }
      case "perk": {
        const fitted = takePart(ship, { perk: terms.perk! }, after, config.port.stationModules);
        ship = { ...fitted, hull: ship.hull + maxHull(fitted) - maxHull(ship) };
        result.gained = `${terms.perk!.name} fitted`;
        break;
      }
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
        result.offer = usable(draw(pool, 1, rng), pool, ship, config.port.maxUpgrades, rng.state)[0];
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

function leaveEvent(state: RunState, stage: EventStage, config: RunConfig, take = false, upgrade?: number): RunState {
  const { ship, result } = stage;
  if (!result) throw new Rejected("Make your choice first");
  if (result.weld && ship.hull > 0) throw new Rejected("Pick the two cells first");
  if (ship.hull <= 0) throw new Rejected("Your ship was destroyed. The run is over");
  if (take) {
    if (!result.offer) throw new Rejected("No module offered");
    if (upgrade !== undefined || upgradeTargets(ship, result.offer, config.port.maxUpgrades).length) {
      const claimed = claimModule(ship, result.offer, config.port.maxUpgrades, upgrade);
      return { ...state, stage: { name: "travel", ship: claimed.ship } };
    }
    const destination = purchaseDestination(ship, state, result.offer);
    if (destination.kind === "blocked") throw new Rejected(destination.reason);
    const packed = addModule(ship, result.offer);
    const fitted = destination.kind === "grid" ? placeModule(packed, { uid: ship.nextUid, ...destination.spot }) : packed;
    const hull = ship.hull + maxHull(fitted) - maxHull(ship);
    return { ...state, stage: { name: "travel", ship: { ...fitted, hull } } };
  }
  if (!result.battle) return { ...state, stage: { name: "travel", ship } };
  const enemy = config.enemies.find((candidate) => candidate.id === result.battle);
  if (!enemy) throw new Error(`No enemy ${result.battle}`);
  const next = startBattle(config, state, ship, enemy);
  if (next.stage.name !== "battle") return next;
  if (result.stake) return { ...next, stage: { ...next.stage, stake: result.stake } };
  if (result.rescue === undefined) return next;
  const rescue = newEscort(result.rescue);
  return { ...next, stage: { ...next.stage, rescue, battle: { ...next.stage.battle, ally: newAlly(rescue) } } };
}

export const battleSeed = (rng: Rng) => rng.int(0, 2 ** 31 - 1);

/** Opens a battle, using up a charge an event left. */
export function startBattle(config: RunConfig, state: RunState, ship: Ship, enemy: RunConfig["enemies"][number]): RunState {
  const node = state.map[state.currentNodeId]!;
  // An ordinary map encounter. Guards, event fights and stations share templates, but fly for no one.
  const mapped = node.kind === "battle" && node.encounter === enemy.id;
  const fleet = mapped && node.enemySeed !== undefined
    ? encounterFleet(enemy, { ...node, enemySeed: node.enemySeed })
    : [encounterEnemy(enemy, `${JSON.stringify(state.map)} ${state.currentNodeId}`)] as const;
  const [listed, ...escorts] = mapped ? joinFaction(config.factions, fleet) : fleet;
  // Where the win offers a choice, that is the whole pay (T218). Only bosses still pay their listed reward.
  const choosing = config.fightChoices && node.kind !== "boss";
  const foe = choosing ? { ...listed, rewards: { credits: 0, fuel: 0, ...(listed.rewards.offer && { offer: listed.rewards.offer }) } } : listed;
  const rng = new Rng(state.rngState);
  let battle = createBattle(ship, foe, battleSeed(rng), state, config.spreadWeaponPower, escorts);
  const { charged, ...rest } = state;
  if (state.escort) battle = { ...battle, ally: newAlly(state.escort) };
  // Drawn now, so that the same seed offers the same things however the fight is fought.
  const { offer } = enemy.rewards;
  const drawnModules = (ids: readonly string[] | undefined, count: number) => {
    const pool = config.port.modules.filter(m => !ids || ids.includes(m.id));
    return usable(draw(pool, count, rng), pool, ship, config.port.maxUpgrades, rng.state);
  };
  const prizes: Prize[] | undefined =
    offer && (offer.chance === undefined || rng.next() < offer.chance) ?
    (offer.kind === "module"
      ? drawnModules(offer.ids, offer.choices).map((module) => ({ kind: "module", module }))
      : draw(config.port.items, offer.choices, rng).map((item) => ({ kind: "item", item }))) : undefined;
  // Keep the existing equipment roll and run RNG. The extra choices must not reroll later encounters.
  const choices = choosing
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
