import type { Weapon } from "../../game/ship";
import type { NonEmpty } from "../../game/run";

/** Weapons a starting ship can come with. */
export const startingWeapons: NonEmpty<Weapon> = [
  {
    type: "weapon",
    price: 10,
    id: "pulse-laser",
    name: "Pulse laser",
    shape: ["##"],
    damage: 3,
    cooldownSeconds: 3,
    energyPerShot: 7.5,
    shots: 1,
    ammoPerShot: 0,
  },
  {
    type: "weapon",
    price: 10,
    id: "ion-cannon",
    name: "Ion cannon",
    shape: ["###"],
    damage: 5,
    cooldownSeconds: 5,
    energyPerShot: 12.5,
    shots: 1,
    ammoPerShot: 0,
  },
  {
    type: "weapon",
    price: 10,
    id: "rail-driver",
    name: "Rail driver",
    shape: ["####"],
    damage: 8,
    cooldownSeconds: 8,
    energyPerShot: 20,
    shots: 1,
    ammoPerShot: 0,
  },
  {
    type: "weapon", id: "ember-needle", name: "Ember needle", price: 10, shape: ["###"],
    damage: 1, overheat: 2, shots: 1, cooldownSeconds: 4, energyPerShot: 10, ammoPerShot: 0,
  },
  {
    type: "weapon", id: "split-beam", name: "Split beam", price: 10, shape: ["##"],
    damage: 2, shots: 2, cooldownSeconds: 4, energyPerShot: 10, ammoPerShot: 0,
  },
];

/** Weapons the space port sells. */
export const portWeapons: readonly Weapon[] = [
  {
    type: "weapon", id: "twin-pulse", name: "Twin pulse", price: 24, shape: ["##", "#."],
    damage: 2, shots: 2, cooldownSeconds: 3, energyPerShot: 9, ammoPerShot: 0,
    trait: { kind: "extraShotAtFullEnergy" },
  },
  {
    type: "weapon", id: "slug-cannon", name: "Slug cannon", price: 28, shape: ["###", "#.."],
    damage: 6, shots: 1, cooldownSeconds: 4, energyPerShot: 0, ammoPerShot: 1,
    trait: { kind: "bonusBelowHalfHull", damage: 3 },
  },
  {
    type: "weapon", id: "flechette-rack", name: "Flechette rack", price: 24, shape: ["###"],
    damage: 1, shots: 4, cooldownSeconds: 4, energyPerShot: 0, ammoPerShot: 1,
    trait: { kind: "bonusNoShields", damage: 1 },
  },
  {
    type: "weapon", id: "disruptor", name: "Disruptor", price: 22, shape: ["###"],
    damage: 3, shots: 1, cooldownSeconds: 3, energyPerShot: 6, ammoPerShot: 0,
    trait: { kind: "breaker", pauseSeconds: 5 },
  },
  {
    type: "weapon", id: "needle-laser", name: "Needle laser", price: 18, shape: ["#"],
    damage: 1, shots: 1, cooldownSeconds: 1.5, energyPerShot: 2.25, ammoPerShot: 0,
  },
  {
    type: "weapon", id: "siege-lance", name: "Siege lance", price: 32, shape: ["####", "#..."],
    damage: 14, shots: 1, cooldownSeconds: 9, energyPerShot: 18, ammoPerShot: 0,
  },
  {
    type: "weapon", id: "plasma-thrower", name: "Plasma thrower", price: 24, shape: [".#", "##"],
    damage: 1, shots: 1, cooldownSeconds: 3, energyPerShot: 6, ammoPerShot: 0, overheat: 1,
  },
  {
    type: "weapon", id: "spike-driver", name: "Spike driver", price: 26, shape: ["#..", "###"],
    damage: 4, shots: 1, cooldownSeconds: 4, energyPerShot: 0, ammoPerShot: 1, piercing: true,
  },
  {
    type: "weapon", id: "ward-hammer", name: "Ward hammer", price: 26, shape: ["##.", ".##"],
    damage: 2, shots: 1, cooldownSeconds: 4, energyPerShot: 8, ammoPerShot: 0,
    trait: { kind: "bonusPerShieldPoint", max: 6 },
  },
  {
    type: "weapon", id: "flash-boiler", name: "Flash boiler", price: 28, shape: ["##", "#."],
    damage: 2, shots: 1, cooldownSeconds: 5, energyPerShot: 10, ammoPerShot: 0,
    trait: { kind: "bonusPerOverheat", damage: 2, max: 6 },
  },
  {
    type: "weapon", id: "cascade-beam", name: "Cascade beam", price: 26, shape: ["##.", ".##"],
    damage: 1, shots: 1, cooldownSeconds: 3, energyPerShot: 6, ammoPerShot: 0,
    trait: { kind: "ramp", step: 1, max: 5 },
  },
];

/** Beta only. Plasma guns are released by hand (D58). Stats are those of a full store. */
export const plasmaSpark: Weapon = {
  type: "weapon", id: "plasma-spark", name: "Plasma spark", price: 10, shape: ["##"],
  damage: 4, shots: 1, cooldownSeconds: 4, energyPerShot: 10, ammoPerShot: 0, release: "damage",
};

export const betaWeapons: readonly Weapon[] = [
  {
    type: "weapon", id: "plasma-lance", name: "Plasma lance", price: 28, shape: ["###"],
    damage: 10, shots: 1, cooldownSeconds: 8, energyPerShot: 16, ammoPerShot: 0, release: "damage",
  },
  {
    type: "weapon", id: "plasma-scatter", name: "Plasma scatter", price: 26, shape: ["##", ".#"],
    damage: 2, shots: 4, cooldownSeconds: 6, energyPerShot: 16, ammoPerShot: 0, release: "shots",
  },
  {
    type: "weapon", id: "plasma-scorcher", name: "Plasma scorcher", price: 26, shape: ["#.", "##"],
    damage: 4, shots: 1, overheat: 2, cooldownSeconds: 6, energyPerShot: 12, ammoPerShot: 0, release: "damage",
  },
  {
    type: "weapon", id: "tar-launcher", name: "Tar launcher", price: 24, shape: ["###"],
    damage: 2, shots: 1, cooldownSeconds: 4, energyPerShot: 0, ammoPerShot: 1,
    slow: { seconds: 5, target: "random" },
  },
  {
    type: "weapon", id: "leech-beam", name: "Leech beam", price: 26, shape: ["###"],
    damage: 3, shots: 1, cooldownSeconds: 8, energyPerShot: 12, ammoPerShot: 0,
    brownout: { reduction: 1, seconds: 6 },
  },
  {
    type: "weapon", id: "arc-net", name: "Arc net", price: 28, shape: ["##", ".#"],
    damage: 1, shots: 1, cooldownSeconds: 7, energyPerShot: 10.5, ammoPerShot: 0,
    stun: { seconds: 2, target: "random" },
  },
  {
    type: "weapon", id: "painter-laser", name: "Painter laser", price: 22, shape: ["##"],
    damage: 1, shots: 1, cooldownSeconds: 3, energyPerShot: 6, ammoPerShot: 0,
    vulnerableSeconds: 6,
  },
  // Its own damage and shots are whatever another gun last fired (T301, D63).
  { type: "weapon", id: "echo-barrel", name: "Echo barrel", price: 30, shape: ["##"],
    damage: 0, shots: 1, cooldownSeconds: 8, energyPerShot: 12, ammoPerShot: 0, echo: true },
  { type: "weapon", id: "backdraft", name: "Backdraft", price: 38, shape: ["###"],
    damage: 6, shots: 1, cooldownSeconds: 5, energyPerShot: 10, ammoPerShot: 0, exhaust: 4 },
  { type: "weapon", id: "last-gun", name: "Last gun", price: 52, shape: ["##", "##"],
    damage: 8, shots: 1, cooldownSeconds: 6, energyPerShot: 15, ammoPerShot: 0, loneFactor: 2 },
];

/** A starting bonus only. Its kills make it heavier and slower for the rest of the run. */
export const heirloomGun: Weapon = {
  type: "weapon", id: "heirloom-gun", name: "Heirloom gun", price: 12, shape: ["#"],
  damage: 1, shots: 1, cooldownSeconds: 5, energyPerShot: 2.5, ammoPerShot: 0, grows: true,
};

export const bloodLance: Weapon = {
  type: "weapon", id: "blood-lance", name: "Blood lance", price: 42, shape: ["###"],
  damage: 4, shots: 1, cooldownSeconds: 6, energyPerShot: 15, ammoPerShot: 0, leech: 1,
};
