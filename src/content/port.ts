import type { PortConfig } from "../game/port";

/**
 * What the space port sells and gives away. The modules and items come from the proposals
 * in docs/content that work without shields, burn or drones. Numbers are first guesses.
 */
export const port: PortConfig = {
  modulesOnOffer: 3,
  itemsOnOffer: 3,
  prices: { fuel: 1, ammo: 1, upgrade: 50, reroll: 5 },
  discount: { chance: 0.1, off: 0.25 },
  bonus: { choices: 3, credits: 25, maxHull: 4 },
  modules: [
    {
      type: "reactor", id: "twin-loop-core", name: "Twin-loop core", price: 30, shape: ["###", "##."],
      energyPerSecond: 4.5, energyCap: 14, startingEnergy: 7, secondsPerFuel: 4,
    },
    {
      type: "reactor", id: "breeder-core", name: "Breeder core", price: 32, shape: ["##.", "###"],
      energyPerSecond: 3.5, energyCap: 12, startingEnergy: 6, secondsPerFuel: 10,
    },
    {
      type: "reactor", id: "blast-core", name: "Blast core", price: 34, shape: ["###", "###"],
      energyPerSecond: 6, energyCap: 12, startingEnergy: 4, secondsPerFuel: 2,
    },
    {
      type: "reactor", id: "deep-well-core", name: "Deep-well core", price: 30, shape: [".##.", "####"],
      energyPerSecond: 3.5, energyCap: 28, startingEnergy: 20, secondsPerFuel: 4,
    },
    {
      type: "weapon", id: "twin-pulse", name: "Twin pulse", price: 24, shape: ["##", "#."],
      damage: 2, shots: 2, cooldownSeconds: 3, energyPerShot: 4, ammoPerShot: 0,
      trait: { kind: "extraShotAtFullEnergy" },
    },
    {
      type: "weapon", id: "slug-cannon", name: "Slug cannon", price: 28, shape: ["###", "#.."],
      damage: 6, shots: 1, cooldownSeconds: 4, energyPerShot: 0, ammoPerShot: 1,
      trait: { kind: "bonusBelowHalfHull", damage: 3 },
    },
    {
      type: "weapon", id: "cascade-beam", name: "Cascade beam", price: 26, shape: ["##.", ".##"],
      damage: 1, shots: 1, cooldownSeconds: 3, energyPerShot: 3, ammoPerShot: 0,
      trait: { kind: "ramp", step: 1, max: 5 },
    },
    { type: "cargoBay", id: "side-pod", name: "Side pod", price: 16, shape: ["#"], capacity: 25 },
    { type: "cargoBay", id: "bulk-hold", name: "Bulk hold", price: 30, shape: ["##", "##"], capacity: 80 },
    {
      type: "cargoBay", id: "armoured-hold", name: "Armoured hold", price: 30, shape: ["###", "#.."],
      capacity: 65, effects: [{ kind: "maxHull", amount: 4 }],
    },
    {
      type: "cargoBay", id: "compressed-hold", name: "Compressed hold", price: 24, shape: ["##"],
      capacity: 50, effects: [{ kind: "jumpCost", amount: 1 }],
    },
    {
      type: "thrusters", id: "cruise-drive", name: "Cruise drive", price: 22, shape: ["###"],
      effects: [{ kind: "jumpCost", amount: -1 }],
    },
    {
      type: "thrusters", id: "long-haul-drive", name: "Long-haul drive", price: 34, shape: ["###", "###"],
      effects: [{ kind: "jumpCost", amount: -2 }],
    },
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
  ],
  items: [
    {
      id: "reinforced-ribs", name: "Reinforced ribs", price: 24,
      effects: [{ kind: "maxHull", amount: 5 }, { kind: "cargo", amount: -10 }],
    },
    {
      id: "cargo-netting", name: "Cargo netting", price: 20,
      effects: [{ kind: "cargo", amount: 15 }, { kind: "maxHull", amount: -3 }],
    },
    {
      id: "lean-injectors", name: "Lean injectors", price: 22,
      effects: [{ kind: "fuelBurn", secondsFactor: 1.25 }, { kind: "energyCap", amount: -3 }],
    },
    {
      id: "ram-scoop", name: "Ram scoop", price: 28,
      effects: [{ kind: "fuelPerJump", amount: 1 }, { kind: "startingEnergy", amount: -2 }],
    },
    {
      id: "overclocked-coils", name: "Overclocked coils", price: 30,
      effects: [{ kind: "energyWeapons", cooldownFactor: 0.8, energyPerShot: 1 }],
    },
    {
      id: "tungsten-slugs", name: "Tungsten slugs", price: 26,
      effects: [{ kind: "kineticWeapons", damage: 1, ammoSize: 1 }],
    },
  ],
};
