import type { Consumable } from "../game/ship";

export const consumables: readonly Consumable[] = [
  { id: "flask", name: "Energy flask", price: 6, size: 1 },
  { id: "chaff", name: "Chaff pod", price: 9, size: 1, shots: 3 },
  { id: "thermite", name: "Thermite charge", price: 12, size: 1, stacks: 3 },
  { id: "primer", name: "Shield primer", price: 7, size: 1 },
  { id: "patch-kit", name: "Patch kit", price: 10, size: 2, hull: 5 },
  { id: "phoenix-foam", name: "Phoenix Foam", price: 12, size: 2, hull: 5, stacks: 1 },
  { id: "cold-snap", name: "Cold Snap", price: 7, size: 1, stacks: 4, seconds: 2 },
  { id: "decoy-crate", name: "Decoy Crate", price: 6, size: 2 },
  { id: "pressure-valve", name: "Pressure Valve", price: 7, size: 1, points: 3, energy: 2 },
  { id: "exit-interview", name: "Exit Interview", price: 6, size: 1 },
];
