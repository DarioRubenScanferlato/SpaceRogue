import type { CargoBay } from "../../game/ship";
import type { NonEmpty } from "../../game/run";

/** Cargo bays a starting ship can come with. */
export const startingCargoBays: NonEmpty<CargoBay> = [
  {
    type: "cargoBay",
    price: 10,
    id: "cargo-pod",
    name: "Cargo pod",
    shape: ["#", "#"],
    capacity: 45,
  },
  {
    type: "cargoBay",
    price: 10,
    id: "cargo-hold",
    name: "Cargo hold",
    shape: ["##", "#."],
    capacity: 50,
  },
  {
    type: "cargoBay",
    price: 10,
    id: "cargo-rack",
    name: "Cargo rack",
    shape: ["##", "##"],
    capacity: 60,
  },
];

/** Cargo bays the space port sells. */
export const portCargoBays: readonly CargoBay[] = [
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
    type: "cargoBay", id: "trade-hold", name: "Trade hold", price: 20, shape: ["##", "#."],
    capacity: 55, effects: [{ kind: "tradePrice", amount: 1 }],
  },
  { type: "cargoBay", id: "fuel-bladder", name: "Fuel bladder", price: 16, shape: ["##"], capacity: 40, holds: "fuel" },
  {
    type: "cargoBay", id: "ammo-magazine", name: "Ammo magazine", price: 18, shape: ["#", "#"],
    capacity: 30, holds: "ammo", feed: { ammo: 10, cooldownFactor: 0.9 },
  },
];

export const feedHopper: CargoBay = {
  type: "cargoBay", id: "feed-hopper", name: "Feed hopper", price: 22, shape: ["#", "#"],
  capacity: 20, holds: "ammo", effects: [{ kind: "hopper", every: 4 }],
};
