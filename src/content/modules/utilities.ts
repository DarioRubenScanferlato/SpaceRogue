import type { Utility } from "../../game/ship";

/** Utilities the space port sells. */
export const portUtilities: readonly Utility[] = [
  {
    type: "utility", id: "hull-bracing", name: "Hull bracing", price: 22, shape: ["###"],
    effects: [{ kind: "maxHull", amount: 5 }],
  },
  {
    type: "utility", id: "capacitor-bank", name: "Capacitor bank", price: 16, shape: ["##"],
    effects: [{ kind: "energyCap", amount: 6 }],
  },
  {
    type: "utility", id: "fuel-recycler", name: "Fuel recycler", price: 24, shape: ["#.", "##"],
    effects: [{ kind: "fuelBurn", secondsFactor: 1.5 }],
  },
  {
    type: "utility", id: "shield-amplifier", name: "Shield amplifier", price: 22, shape: ["#", "#"],
    effects: [{ kind: "shieldCapacity", amount: 1 }],
  },
  {
    type: "utility", id: "keel-frame", name: "Keel frame", price: 24, shape: ["##"],
    effects: [{ kind: "largeHull", amount: 3, cells: 4, max: 9 }],
  },
  {
    type: "utility", id: "salvage-arm", name: "Salvage arm", price: 26, shape: ["#", "#"],
    effects: [{ kind: "salvage", credits: 4, fuel: 2 }],
  },
  {
    type: "utility", id: "kindling-injector", name: "Kindling injector", price: 28, shape: ["#", "#"],
    effects: [{ kind: "overheatStacks", amount: 1 }],
  },
  {
    type: "utility", id: "rhythm-counter", name: "Rhythm counter", price: 24, shape: ["#.", "##"],
    effects: [{ kind: "rhythm", every: 3, damage: 3 }],
  },
  {
    type: "utility", id: "emergency-vent", name: "Emergency vent", price: 14, shape: ["#"],
    effects: [{ kind: "vent", fuel: 3 }],
  },
  {
    type: "utility", id: "targeting-array", name: "Targeting array", price: 30, shape: ["###"],
    effects: [], job: { kind: "targeting", upkeep: 2, damage: 1 },
  },
  {
    type: "utility", id: "damage-control", name: "Damage control", price: 18, shape: ["##"],
    effects: [], job: { kind: "damageControl", upkeep: 1 },
  },
  {
    type: "utility", id: "repair-gantry", name: "Repair gantry", price: 36, shape: ["###", ".#."],
    effects: [], job: { kind: "repair", seconds: 8, energy: 8, limit: 4 },
  },
  {
    type: "utility", id: "ammo-fabricator", name: "Ammo fabricator", price: 26, shape: ["##", "#."],
    effects: [], job: { kind: "ammo", seconds: 6, energy: 6 },
  },
  {
    type: "utility", id: "sensor-mast", name: "Sensor mast", price: 20, shape: ["#", "#"],
    effects: [{ kind: "scan", steps: 2 }],
  },
];

export const betaUtilities: readonly Utility[] = [
  {
    type: "utility", id: "opportunist-targeter", name: "Opportunist targeter", price: 26, shape: ["##"],
    effects: [{ kind: "hampered", damage: 2 }],
  },
];

export const jumperCables: Utility = {
  type: "utility", id: "jumper-cables", name: "Jumper cables", price: 24, shape: ["#"],
  effects: [{ kind: "jumper", seconds: 1 }],
};

/** Never sold: the Shipwright’s crate event puts it aboard, and the act’s station takes it off (T296). */
export const shipwrightCrate: Utility = {
  type: "utility", id: "shipwright-crate", name: "Shipwright’s crate", price: 0, shape: ["##", "#."], effects: [],
};
