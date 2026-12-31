import type { RunMap } from "./map";
import { graftable, vowable, weldPairs } from "./deckEvents";
import { alreadyOwned, addItem, draw, usable } from "./port";
import { Rng } from "./rng";
import type { RunConfig, RunState } from "./run";
import { baseModule, canUpgrade, cargoOverflow, firstPlacement, maxHull, type Hold, type Item, type Module, type Perk, type Ship } from "./ship";

/** What an encounter offers on this visit, drawn on arrival so the player sees it before choosing. */
export interface EventTerms {
  /** A shop or rest stop two to four layers ahead. */
  destination?: string;
  /** The trader's refitted module, in its original form. */
  module?: Module;
  /** Ship mods the ship doesn't carry: the trader's two, or the one in the cabins. */
  mods?: Item[];
  /** A module out of the wreck. */
  wreck?: Module;
  /** Who guards the cabins, or attacks the ship to rescue. */
  enemyId?: string;
  /** Modules that can still be upgraded. */
  refit?: number[];
  /** Decides who the rescued ship is. */
  rescue?: number;
  /** The ship upgrade on offer, never one the ship has. */
  perk?: Perk;
  /** The Rare module behind a vault door. */
  vault?: Module;
  /** The Legendary module a rental clerk will lend. */
  loan?: Module;
  /** Weapons a monk can tune or a surgeon can graft. */
  guns?: number[];
}

/** True if the ship can still fly from `from` to `to`, or is there. */
export function reaches(map: RunMap, from: string, to: string): boolean {
  const seen = new Set<string>();
  const ahead = [from];
  while (ahead.length) {
    const id = ahead.pop()!;
    if (id === to) return true;
    if (seen.has(id)) continue;
    seen.add(id);
    ahead.push(...map[id]!.connections.map((connection) => connection.to));
  }
  return false;
}

export function eventTerms(config: RunConfig, state: RunState, ship: Ship, eventId: string): EventTerms | undefined {
  const event = [...config.events, ...(config.tinkerWork ? [config.tinkerWork] : [])].find((candidate) => candidate.id === eventId);
  const kinds = new Set(event?.choices.flatMap((choice) => choice.outcomes).flatMap((outcome) => outcome.effects).map((effect) => effect.kind));
  if (!["passenger", "trade", "cutModule", "refit", "cabins", "rescue", "perk", "vault", "tinker", "loan", "vow", "graft"].some((kind) => kinds.has(kind as never))) return;
  // A generator of its own, so meeting one doesn't change what the rest of the run rolls.
  const rng = new Rng(state.rngState ^ 0x210);
  const terms: EventTerms = {};
  const spare = config.port.items.filter((item) => !alreadyOwned(ship, item));
  const offered = (pool: Module[]) => usable(draw(pool, 1, rng), pool, ship, config.port.maxUpgrades, rng.state)[0];
  if (kinds.has("passenger")) {
    const start = state.map[state.currentNodeId]!;
    const stops = Object.values(state.map).filter((node) => (node.kind === "shop" || node.kind === "rest")
      && node.layer - start.layer >= 2 && node.layer - start.layer <= 4 && reaches(state.map, start.id, node.id));
    if (stops.length) terms.destination = rng.pick([stops[0]!, ...stops.slice(1)]).id;
  }
  if (kinds.has("trade")) {
    terms.module = offered(config.port.modules.filter(canUpgrade));
    terms.mods = draw(spare.filter((item) => !item.rewardOnly), 2, rng);
  }
  if (kinds.has("cutModule")) terms.wreck = offered(config.port.modules.filter((module) => !config.scarceModules?.includes(module.id)));
  if (kinds.has("cabins")) terms.mods = draw(spare, 1, rng);
  if (kinds.has("perk")) {
    terms.perk = draw((config.port.perks ?? []).filter((perk) => !ship.perks?.some((held) => held.id === perk.id)), 1, rng)[0];
  }
  if (kinds.has("vault")) {
    // Only what the ship could still take once two cells are gone.
    terms.vault = offered(config.port.modules.filter((module) => config.vaultModules?.includes(module.id)
      && weldPairs(ship, state, { by: "weld" }, module, config.port.maxUpgrades).length > 0));
  }
  if (kinds.has("loan")) {
    // Only a module the ship doesn't have, and has the deck for.
    const lent = config.port.modules.filter((module) => config.legendaryModules?.includes(module.id)
      && ![...ship.installed, ...ship.stowed].some((owned) => owned.module.id === module.id) && !!firstPlacement(ship, module));
    terms.loan = draw(lent, 1, rng)[0];
  }
  if (kinds.has("vow")) terms.guns = vowable(ship, state);
  if (kinds.has("graft")) terms.guns = graftable(ship);
  if (kinds.has("rescue")) terms.rescue = rng.int(0, 999);
  if (kinds.has("cabins") || kinds.has("rescue")) {
    const rating = Math.max(...config.fightRatings);
    const guards = config.enemies.filter((enemy) => enemy.challenge === rating);
    if (guards.length) terms.enemyId = rng.pick([guards[0]!, ...guards.slice(1)]).id;
  }
  if (kinds.has("refit") || kinds.has("tinker")) {
    terms.refit = [...ship.installed, ...ship.stowed]
      .filter((owned) => owned.loan === undefined && owned.upgrades < config.port.maxUpgrades && canUpgrade(baseModule(owned)))
      .map((owned) => owned.uid);
  }
  return terms;
}

/** Puts a ship mod aboard, keeping what it adds to the hull. */
export function carry(ship: Ship, item: Item): Ship {
  const after = addItem(ship, item);
  return { ...after, hull: ship.hull + maxHull(after) - maxHull(ship) };
}

/** Some ship mods take cargo space or hull. These can all come aboard without breaking either. */
export function canCarry(ship: Ship, hold: Hold, items: readonly Item[]): boolean {
  const after = items.reduce(carry, ship);
  return after.hull > 0 && !cargoOverflow(after, hold);
}

/** Pays on reaching the marked stop. A passenger who can no longer get there leaves at a shop. */
export function disembark(config: RunConfig, state: RunState, ship: Ship): { state: RunState; ship: Ship } {
  const { passenger, ...rest } = ship;
  if (!passenger) return { state, ship };
  if (state.currentNodeId !== passenger.to) {
    const lost = !reaches(state.map, state.currentNodeId, passenger.to) && state.map[state.currentNodeId]!.kind === "shop";
    return lost ? { state: { ...state, news: "Your passenger gets off here without paying." }, ship: rest } : { state, ship };
  }
  const rng = new Rng(state.rngState ^ 0x211);
  const mod = passenger.mod ? draw(config.port.items.filter((item) => !alreadyOwned(rest, item) && canCarry(rest, state, [item])), 1, rng)[0] : undefined;
  return {
    state: { ...state, credits: state.credits + passenger.payout,
      news: `Your passenger pays ${passenger.payout} credits${mod ? ` and leaves you ${mod.name}` : ""}.` },
    ship: mod ? carry(rest, mod) : rest,
  };
}
