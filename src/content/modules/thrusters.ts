import type { Thrusters } from "../../game/ship";

/** Thrusters the space port sells. */
export const portThrusters: readonly Thrusters[] = [
  {
    type: "thrusters", id: "vector-jets", name: "Vector jets", price: 16, shape: ["##"],
    effects: [], evasion: 0.25, upkeep: 1,
  },
  {
    type: "thrusters", id: "combat-thrusters", name: "Combat thrusters", price: 26, shape: ["##", "#."],
    effects: [], evasion: 0.4, upkeep: 1.5,
  },
  {
    type: "thrusters", id: "afterburner", name: "Afterburner", price: 20, shape: ["##"],
    effects: [], evasion: 0.5, onFuel: { seconds: 8, repeats: false },
  },
  {
    type: "thrusters", id: "fuel-injected-thrusters", name: "Fuel-injected thrusters", price: 22, shape: ["###"],
    effects: [], evasion: 0.3, onFuel: { seconds: 8, repeats: true },
  },
  {
    type: "thrusters", id: "feint-jets", name: "Feint jets", price: 24, shape: ["#.", "##"],
    effects: [], evasion: 0.2, upkeep: 1, feint: 2,
  },
  {
    type: "thrusters", id: "micro-jets", name: "Micro-jets", price: 18, shape: ["#"],
    effects: [], evasion: 0.08, upkeep: 1, perSmallModule: { evasion: 0.08, max: 0.24 },
  },
  { type: "thrusters", id: "drift-fins", name: "Drift fins", price: 10, shape: ["#"], effects: [], evasion: 0.1 },
];

export const escapeBurner: Thrusters = {
  type: "thrusters", id: "escape-burner", name: "Escape burner", price: 20, shape: [".#.", "###"],
  effects: [], evasion: 0.1, upkeep: 2, escapeSeconds: 15,
};
