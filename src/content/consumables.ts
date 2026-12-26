import type { Consumable } from "../game/ship";

export const consumables: readonly Consumable[] = [
  { id: "flask", name: "Energy flask", price: 6, size: 1 },
  { id: "chaff", name: "Chaff pod", price: 9, size: 1, shots: 3 },
  { id: "thermite", name: "Thermite charge", price: 12, size: 1, stacks: 3 },
  { id: "primer", name: "Shield primer", price: 7, size: 1 },
];
