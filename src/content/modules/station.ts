import type { Module } from "../../game/ship";

/** T133. Available only when entering a new act. Each grows its own component on the hull (T258). */
export const stationModules: readonly Module[] = [
  { type: "weapon", id: "outrigger-battery", name: "Outrigger battery", shape: ["##"], price: 30, fitting: "mount",
    damage: 4, shots: 1, cooldownSeconds: 5, energyPerShot: 8, ammoPerShot: 0 },
  { type: "cargoBay", id: "keel-bunker", name: "Keel bunker", shape: ["###"], price: 30, fitting: "wing",
    capacity: 40, effects: [{ kind: "maxHull", amount: 4 }] },
  { type: "reactor", id: "vane-reactor", name: "Vane reactor", shape: ["##", "#."], price: 30, fitting: "drive",
    energyPerSecond: 2, energyCap: 8, startingEnergy: 0, secondsPerFuel: 8 },
];
