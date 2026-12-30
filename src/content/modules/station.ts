import type { Module } from "../../game/ship";

/** T133. Available only when entering a new act. */
export const stationModules: readonly Module[] = [
  { type: "weapon", id: "outrigger-battery", name: "Outrigger battery", shape: ["##"], price: 30,
    damage: 4, shots: 1, cooldownSeconds: 5, energyPerShot: 8, ammoPerShot: 0 },
  { type: "cargoBay", id: "keel-bunker", name: "Keel bunker", shape: ["###"], price: 30,
    capacity: 40, effects: [{ kind: "maxHull", amount: 4 }] },
  { type: "reactor", id: "vane-reactor", name: "Vane reactor", shape: ["##", "#."], price: 30,
    energyPerSecond: 2, energyCap: 8, startingEnergy: 0, secondsPerFuel: 8 },
];
