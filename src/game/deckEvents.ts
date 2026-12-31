/** What the events that reshape the deck can do to a ship, and whether it can take them (T296). */
import type { EventTerms } from "./encounters";
import type { EventEffect, GameEvent } from "./event";
import { fusablePairs } from "./fuse";
import { offerable, upgradeTargets } from "./port";
import type { RunConfig, RunState } from "./run";
import {
  cargoPerModuleCell, cargoRoom, cellsOf, emptyCells, extensionSpots, firstPlacement, sealCells,
  type Cell, type Hold, type Module, type Sealing, type Ship,
} from "./ship";

export type Weld = { by: Sealing; adjacent?: true };

/** Wins a tinker takes over each upgrade. */
export const tinkerWins = 3;
export const crateCells = 3;

/** Whether the ship could still take the module: as an upgrade, on the deck or packed. */
function takeable(ship: Ship, hold: Hold, module: Module, limit: number): boolean {
  if (upgradeTargets(ship, module, limit).length) return true;
  if (!offerable(ship, module, limit)) return false;
  return !!firstPlacement(ship, module) || cargoRoom(ship, hold, "other") >= cellsOf(module.shape).length * cargoPerModuleCell;
}

/** Every two cells that can be given up. With a module on offer, only those that still leave it takeable. */
export function weldPairs(ship: Ship, hold: Hold, weld: Weld, offer?: Module, limit = Infinity): [Cell, Cell][] {
  const cells = emptyCells(ship);
  return cells.flatMap((a, i) => cells.slice(i + 1)
    .filter(b => !weld.adjacent || Math.abs(a.x - b.x) + Math.abs(a.y - b.y) === 1)
    .filter(b => !offer || takeable(sealCells(ship, [a, b], weld.by), hold, offer, limit))
    .map((b): [Cell, Cell] => [a, b]));
}

const effectsIn = (event: GameEvent): EventEffect[] => event.choices.flatMap(c => c.outcomes).flatMap(o => [...o.effects]);

/** Why the ship can't take what a deck event gives, or nothing. */
export function deckRefusal(
  config: RunConfig, state: RunState, ship: Ship, effect: EventEffect, terms: EventTerms,
): string | undefined {
  switch (effect.kind) {
    case "fuse":
      return fusablePairs(ship).length ? undefined : "Needs two guns to fuse";
    case "vault":
      return terms.vault ? undefined : "Nothing behind it you can take";
    case "weld":
      if (effect.by !== "workshop") return emptyCells(ship).length >= 2 ? undefined : "Needs two empty cells";
      if (ship.tinker) return "One tinker is plenty";
      return weldPairs(ship, state, effect).length ? undefined : "Needs two adjacent empty cells";
    case "crate": {
      const crate = config.crate!;
      // There has to be a station after this one, with a port behind it.
      if ((state.act ?? 1) > (config.laterActs?.length ?? 0)) return "No station left to take it to";
      if ([...ship.installed, ...ship.stowed].some(m => m.module.id === crate.id)) return "You already carry it";
      return firstPlacement(ship, crate) && extensionSpots(ship).length ? undefined : "No room on the deck";
    }
    default:
      return undefined;
  }
}

/** A deck event is only met by a ship that can take it up. */
export function eventFits(config: RunConfig, state: RunState, ship: Ship, event: GameEvent, terms: EventTerms = {}): boolean {
  return effectsIn(event).every(effect => !deckRefusal(config, state, ship, effect, terms));
}

/** True for an event that may have to be swapped for another on arrival. */
export const reshapes = (event: GameEvent): boolean =>
  effectsIn(event).some(effect => ["fuse", "weld", "vault", "crate"].includes(effect.kind));
