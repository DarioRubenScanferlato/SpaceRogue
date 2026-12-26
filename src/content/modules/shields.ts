import type { Shield } from "../../game/ship";

/** Shields the space port sells. */
export const portShields: readonly Shield[] = [
  {
    type: "shield", id: "deflector-screen", name: "Deflector screen", price: 22, shape: ["##"],
    capacity: 2, restoreSeconds: 10, energyPerPoint: 10,
  },
  {
    type: "shield", id: "heavy-screen", name: "Heavy screen", price: 32, shape: ["##", "##"],
    capacity: 5, restoreSeconds: 10, energyPerPoint: 10,
  },
  {
    type: "shield", id: "flicker-screen", name: "Flicker screen", price: 28, shape: ["#", "#"],
    capacity: 1, restoreSeconds: 4, energyPerPoint: 6,
  },
  {
    type: "shield", id: "pip-screen", name: "Pip screen", price: 14, shape: ["#"],
    capacity: 1, restoreSeconds: 12, energyPerPoint: 6,
  },
  {
    type: "shield", id: "bastion-lattice", name: "Bastion lattice", price: 26, shape: ["##"],
    capacity: 2, restoreSeconds: 10, energyPerPoint: 10, perOtherShield: 1,
  },
  {
    type: "shield", id: "idle-charge-screen", name: "Idle-charge screen", price: 24, shape: ["#.", "##"],
    capacity: 3, restoreSeconds: 5, energyPerPoint: 0, restores: "atStoreCap",
  },
  {
    type: "shield", id: "fuel-fed-barrier", name: "Fuel-fed barrier", price: 28, shape: ["##", "#."],
    capacity: 3, restoreSeconds: 6, energyPerPoint: 0, restores: "onFuel",
  },
  {
    type: "shield", id: "ablative-shell", name: "Ablative shell", price: 22, shape: ["###"],
    capacity: 6, restoreSeconds: 0, energyPerPoint: 0, restores: "never",
  },
  {
    type: "shield", id: "emergency-bubble", name: "Emergency bubble", price: 18, shape: ["##"],
    capacity: 0, restoreSeconds: 0, energyPerPoint: 0, restores: "never", emergency: { points: 5, energy: 5 },
  },
  {
    type: "shield", id: "mirror-veil", name: "Mirror veil", price: 28, shape: ["###"],
    capacity: 2, restoreSeconds: 10, energyPerPoint: 10, mirror: 1,
  },
  {
    type: "shield", id: "siphon-screen", name: "Siphon screen", price: 26, shape: ["##", ".#"],
    capacity: 3, restoreSeconds: 10, energyPerPoint: 10, siphon: 1,
  },
  {
    type: "shield", id: "hardened-screen", name: "Hardened screen", price: 30, shape: ["###", ".#."],
    capacity: 3, restoreSeconds: 10, energyPerPoint: 10, hardened: true,
  },
];

export const betaShields: readonly Shield[] = [
  {
    type: "shield", id: "damper-screen", name: "Damper screen", price: 28, shape: ["##", "#."],
    capacity: 2, restoreSeconds: 10, energyPerPoint: 10, weakens: 2,
  },
  {
    type: "shield", id: "surge-lattice", name: "Surge lattice", price: 30, shape: ["##", ".#"],
    capacity: 3, restoreSeconds: 8, energyPerPoint: 4,
    overclock: { restoreSeconds: 4, energyPerPoint: 8, hullEvery: 3 },
  },
];
