import type { DronePort } from "../../game/ship";

export const dronePorts: readonly DronePort[] = [
  {
    type: "dronePort", id: "strike-drone-port", name: "Strike drone port", price: 22, shape: ["##"],
    launchEnergy: 4, upkeep: 1, action: { kind: "strike", seconds: 3, damage: 2 },
  },
  {
    type: "dronePort", id: "guard-drone-port", name: "Guard drone port", price: 28, shape: ["##", "#."],
    launchEnergy: 4, upkeep: 1.5, action: { kind: "guard", seconds: 8 },
  },
  {
    type: "dronePort", id: "repair-drone-port", name: "Repair drone port", price: 36, shape: ["###", ".#."],
    launchEnergy: 4, upkeep: 2, action: { kind: "repair", seconds: 6, limit: 5 },
  },
];
