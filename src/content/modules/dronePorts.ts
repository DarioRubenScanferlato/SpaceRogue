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
  {
    type: "dronePort", id: "ember-drone-port", name: "Ember drone port", price: 24, shape: ["#.", "##"],
    launchEnergy: 4, upkeep: 1, action: { kind: "strike", seconds: 5, damage: 0, overheat: 1 },
  },
  {
    type: "dronePort", id: "needle-drone-port", name: "Needle drone port", price: 20, shape: ["#", "#"],
    launchEnergy: 4, upkeep: 1, action: { kind: "strike", seconds: 2.5, damage: 1, piercing: true },
  },
  {
    type: "dronePort", id: "shield-tender-port", name: "Shield tender port", price: 22, shape: ["##"],
    launchEnergy: 4, upkeep: 1.5, action: { kind: "shield", seconds: 6 },
  },
];
