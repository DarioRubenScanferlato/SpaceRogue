import type { Perk } from "../game/ship";

/** The station upgrades offered beside the station modules. The effects and numbers are the
 * owner's (D60, D61); the names are first drafts. */
export const perks: readonly Perk[] = [
  { id: "trim-fins", name: "Trim fins", fitting: "wing",
    description: "6% evasion, with nothing to power.",
    effects: [{ kind: "evasion", amount: 0.06 }] },
  { id: "long-barrels", name: "Long barrels", fitting: "mount",
    description: "Each weapon shot has a 15% chance to deal double damage.",
    effects: [{ kind: "crit", chance: 0.15, factor: 2 }] },
  { id: "exhaust-feed", name: "Exhaust feed", fitting: "drive",
    description: "Each fuel you burn in a fight adds 1 Overheat to the enemy.",
    effects: [{ kind: "fuelHeat", stacks: 1 }] },
  { id: "salvage-welder", name: "Salvage welder", fitting: "wing",
    description: "Every 25 credits you gain repair 1 hull. Selling counts.",
    effects: [{ kind: "creditRepair", per: 25 }] },
  { id: "auxiliary-coil", name: "Auxiliary coil", fitting: "drive",
    description: "Your first reactor starts with 4 more energy and makes 1 more a second.",
    effects: [{ kind: "auxCoil", output: 1, start: 4 }] },
  { id: "reactive-plating", name: "Reactive plating", fitting: "wing",
    description: "Each enemy hit on your hull gives 1 shield point, up to 3. No shield module needed.",
    effects: [{ kind: "reactive", points: 1, cap: 3 }] },
];
