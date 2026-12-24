import type { StartingModules } from "../game/run";

/** Starting modules are slightly weaker than the ones found later in a run. */
export const startingModules: StartingModules = {
  reactors: [
    {
      type: "reactor",
      id: "fission-core",
      name: "Fission core",
      shape: ["##", "##"],
      energyPerSecond: 3,
      energyCap: 12,
      startingEnergy: 6,
      secondsPerFuel: 5,
    },
    {
      type: "reactor",
      id: "lean-burner",
      name: "Lean burner",
      shape: ["###"],
      energyPerSecond: 3,
      energyCap: 8,
      startingEnergy: 4,
      secondsPerFuel: 8,
    },
    {
      type: "reactor",
      id: "surge-core",
      name: "Surge core",
      shape: ["###", ".#."],
      energyPerSecond: 3,
      energyCap: 16,
      startingEnergy: 10,
      secondsPerFuel: 3,
    },
  ],
  weapons: [
    {
      type: "weapon",
      id: "pulse-laser",
      name: "Pulse laser",
      shape: ["##"],
      damage: 3,
      cooldownSeconds: 3,
      energyPerShot: 3,
    },
    {
      type: "weapon",
      id: "ion-cannon",
      name: "Ion cannon",
      shape: ["###"],
      damage: 5,
      cooldownSeconds: 5,
      energyPerShot: 4,
    },
    {
      type: "weapon",
      id: "rail-driver",
      name: "Rail driver",
      shape: ["####"],
      damage: 8,
      cooldownSeconds: 8,
      energyPerShot: 5,
    },
  ],
  cargoBays: [
    {
      type: "cargoBay",
      id: "cargo-pod",
      name: "Cargo pod",
      shape: ["#", "#"],
      capacity: 45,
    },
    {
      type: "cargoBay",
      id: "cargo-hold",
      name: "Cargo hold",
      shape: ["##", "#."],
      capacity: 50,
    },
    {
      type: "cargoBay",
      id: "cargo-rack",
      name: "Cargo rack",
      shape: ["##", "##"],
      capacity: 60,
    },
  ],
};
