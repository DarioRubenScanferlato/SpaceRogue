import type { Reactor } from "../../game/ship";
import type { NonEmpty } from "../../game/run";

/** Reactors a starting ship can come with. */
export const startingReactors: NonEmpty<Reactor> = [
  {
    type: "reactor",
    price: 10,
    id: "fission-core",
    name: "Fission core",
    shape: ["##", "##"],
    energyPerSecond: 3,
    energyCap: 12,
    startingEnergy: 2,
    secondsPerFuel: 11,
  },
  {
    type: "reactor",
    price: 10,
    id: "lean-burner",
    name: "Lean burner",
    shape: ["###"],
    energyPerSecond: 3,
    energyCap: 8,
    startingEnergy: 1,
    secondsPerFuel: 17,
  },
  {
    type: "reactor",
    price: 10,
    id: "surge-core",
    name: "Surge core",
    shape: ["###", ".#."],
    energyPerSecond: 3,
    energyCap: 16,
    startingEnergy: 3,
    secondsPerFuel: 7,
  },
];

/** Reactors the space port sells. */
export const portReactors: readonly Reactor[] = [
  {
    type: "reactor", id: "twin-loop-core", name: "Twin-loop core", price: 30, shape: ["###", "##."],
    energyPerSecond: 4.5, energyCap: 14, startingEnergy: 7, secondsPerFuel: 9,
  },
  {
    type: "reactor", id: "breeder-core", name: "Breeder core", price: 32, shape: ["##.", "###"],
    energyPerSecond: 3.5, energyCap: 12, startingEnergy: 6, secondsPerFuel: 21,
  },
  {
    type: "reactor", id: "blast-core", name: "Blast core", price: 34, shape: ["###", "###"],
    energyPerSecond: 6, energyCap: 12, startingEnergy: 4, secondsPerFuel: 5,
  },
  {
    type: "reactor", id: "deep-well-core", name: "Deep-well core", price: 30, shape: [".##.", "####"],
    energyPerSecond: 3.5, energyCap: 28, startingEnergy: 20, secondsPerFuel: 9,
  },
];

export const overdriveCore: Reactor = {
  type: "reactor", id: "overdrive-core", name: "Overdrive core", price: 28, shape: ["###", "#.."],
  energyPerSecond: 5, energyCap: 14, startingEnergy: 8, secondsPerFuel: 10, hullDamageSeconds: 15,
};

export const weldingPlant: Reactor = {
  type: "reactor", id: "welding-plant", name: "Welding plant", price: 30, shape: ["##", "#."],
  energyPerSecond: 3, energyCap: 10, startingEnergy: 2, secondsPerFuel: 8, perWeapon: 1,
};

export const cowardsCore: Reactor = {
  type: "reactor", id: "cowards-core", name: "Coward’s core", price: 34, shape: ["##"],
  energyPerSecond: 1, hurtEnergyPerSecond: 3, energyCap: 8, startingEnergy: 2, secondsPerFuel: 33,
};
