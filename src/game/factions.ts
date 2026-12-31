/** T273. A faction reskins ordinary enemies of the map and gives every one of its ships the same bonus. */
import type { Enemy } from "./battle";

export type FactionRule =
  /** Its guns charge this much faster for every `everySeconds` the fight has lasted, up to `cap`. */
  | { kind: "momentum"; everySeconds: number; step: number; cap: number }
  /** Extra plating until half hull. Then it comes off and the guns charge faster. */
  | { kind: "paradeArmour"; plating: number; haste: number }
  /** Each shot that reaches the player's hull takes credits, up to `cap` a fight. */
  | { kind: "itemised"; credits: number; cap: number }
  /** Each shot that reaches the player's hull adds Overheat and deals less damage, down to 1. */
  | { kind: "slowCook"; overheat: number; less: number };

export interface Faction {
  id: "armrest" | "dominion" | "omnigrasp" | "long-table";
  name: string;
  /** Where the full name doesn't fit. */
  short: string;
  /** The bonus's name, and what it does in one sentence. */
  bonus: string;
  sentence: string;
  /** The enemy templates that fly for it. */
  enemies: readonly string[];
  rule: FactionRule;
}

/** Puts a fleet under its faction. Support ships keep their own rules. */
export function joinFaction<T extends readonly Enemy[]>(factions: readonly Faction[] | undefined, fleet: T): T {
  return fleet.map((ship) => {
    const faction = !ship.frame?.support && factions?.find((candidate) => candidate.enemies.includes(ship.id));
    return faction ? { ...ship, faction } : ship;
  }) as readonly Enemy[] as T;
}
