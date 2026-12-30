import type { Enemy } from "../game/battle";
import type { NonEmpty } from "../game/run";
import { ore } from "./tradeGoods";

const skiffDrawing = [".....#", "...###", "WWW###", "...###", ".....#"];

/**
 * The enemies in the game. Where a fight is on the map says which rating its enemy has. Proposals and the owner's
 * reviews are in docs/content/enemies.md. Numbers are for playtesting.
 */
export const enemies: NonEmpty<Enemy> = [
  {
    id: "scrap-skiff",
    name: "Scrap skiff",
    challenge: 1,
    hull: 16,
    drawing: skiffDrawing,
    weapons: [{ name: "Rivet gun", damage: 2, shots: 1, cooldownSeconds: 8 }],
    // The Scrappers' small ship, in the sizes of D43. Each build has about the same damage per second.
    builds: [
      {
        id: "standard", note: "Standard build: one rivet gun.", drawing: skiffDrawing,
        hull: 1, damage: 1, shots: 1, cooldown: 1,
      },
      {
        id: "heavy", note: "Heavy build: thick hull, slow heavy rivets.",
        drawing: ["......#", "....###", "..#####", "WWW####", "..#####", "....###", "......#"],
        hull: 1.125, damage: 1.5, shots: 1, cooldown: 1.5,
      },
      {
        id: "light", note: "Light build: thin hull, two small rivets at once.",
        drawing: ["...##", "WW###", "...##"],
        hull: 0.875, damage: 0.5, shots: 2, cooldown: 1,
      },
    ],
    rewards: { credits: 8, fuel: 3 },
  },
  {
    id: "static-wisp",
    name: "Static wisp",
    note: "Paired pulses. Each hull hit drains 3 stored energy per reactor.",
    challenge: 1,
    hull: 12,
    shields: { capacity: 2, restoreSeconds: 5 },
    drawing: [
      "..##..",
      ".####.",
      "WW####",
      ".####.",
      "..##..",
    ],
    weapons: [{ name: "Arc emitter", damage: 1, shots: 1, cooldownSeconds: 4, followUpSeconds: 2, drain: 3 }],
    rewards: { credits: 6, fuel: 0, ammo: 4 },
  },
  {
    id: "cinder-moth",
    name: "Cinder moth",
    challenge: 1,
    hull: 14,
    drawing: [
      "#...##",
      ".#####",
      "WW###.",
      ".#####",
      "#...##",
    ],
    weapons: [{ name: "Ember spitter", damage: 1, shots: 1, cooldownSeconds: 9, overheat: 2 }],
    rewards: { credits: 7, fuel: 3 },
  },
  {
    id: "ore-crawler",
    name: "Ore crawler",
    note: "Its core opens for 3s after the mining laser fires.",
    challenge: 1,
    hull: 16,
    plating: 1,
    drawing: [
      ".######",
      "#######",
      "WWW####",
      "#######",
      ".#.#.#.",
    ],
    weapons: [{ name: "Mining laser", damage: 3, shots: 1, cooldownSeconds: 10, openingSeconds: 3 }],
    rewards: { credits: 6, fuel: 0, goods: [{ good: ore, units: 6 }] },
  },
  {
    id: "corsair-cutter",
    name: "Corsair cutter",
    note: "Below half hull the autoguns speed up. Finish it quickly.",
    belowHalf: { weapon: "Twin autogun", cooldownSeconds: 4 },
    challenge: 2,
    hull: 24,
    shields: { capacity: 3, restoreSeconds: 4 },
    drawing: [
      "......##",
      "...#####",
      "WWW####.",
      "..######",
      "WWW####.",
      "...#####",
      "......##",
    ],
    weapons: [{ name: "Twin autogun", damage: 1, shots: 2, cooldownSeconds: 6 }],
    rewards: { credits: 14, fuel: 0, ammo: 6 },
  },
  {
    id: "lancer-interceptor",
    name: "Lancer interceptor",
    note: "Piercing shot. Power thrusters before impact to evade.",
    challenge: 2,
    hull: 18,
    evasion: 0.2,
    drawing: [
      ".......##",
      ".....####",
      "WWWWW####",
      ".....####",
      ".......##",
    ],
    weapons: [{ name: "Needle lance", damage: 4, shots: 1, cooldownSeconds: 9, piercing: true }],
    rewards: { credits: 12, fuel: 4 },
  },
  {
    id: "bastion-picket",
    name: "Bastion picket",
    note: "Firing drops the shield and exposes the core for 3s.",
    challenge: 2,
    hull: 16,
    shields: { capacity: 6, restoreSeconds: 3 },
    drawing: [
      ".####",
      "#####",
      "WW###",
      "#####",
      "WW###",
      "#####",
      ".####",
    ],
    weapons: [{ name: "Pulse emitter", damage: 4, shots: 1, cooldownSeconds: 8, openingSeconds: 3 }],
    rewards: { credits: 15, fuel: 3 },
  },
  {
    id: "wooden-frigate",
    name: "Wooden frigate",
    challenge: 3,
    hull: 36,
    overheatFactor: 2,
    belowHalf: { weapon: "Splinter catapult", cooldownSeconds: 4 },
    note: "Made of wood: overheat does double. Below half hull the crew panics and the catapult speeds up.",
    drawing: [
      "....##..",
      "..#####.",
      "WW######",
      "..######",
      "WW#####.",
      "....##..",
    ],
    weapons: [
      { name: "Ballista", damage: 5, shots: 1, cooldownSeconds: 8 },
      { name: "Splinter catapult", damage: 1, shots: 3, cooldownSeconds: 6 },
    ],
    rewards: { credits: 25, fuel: 6, offer: { kind: "module", choices: 2 } },
  },
  {
    id: "pyre-carrier",
    name: "Pyre carrier",
    challenge: 3,
    hull: 30,
    shields: { capacity: 3, restoreSeconds: 4 },
    belowHalf: { weapon: "Firebomb launcher", shots: 2 },
    note: "Below half hull it fires two firebombs at once.",
    drawing: [
      "..######",
      ".#######",
      "WW######",
      ".#######",
      "..######",
      "...#..#.",
    ],
    weapons: [{ name: "Firebomb launcher", damage: 1, shots: 1, cooldownSeconds: 10, overheat: 2 }],
    rewards: { credits: 22, fuel: 0, ammo: 8, offer: { kind: "item", choices: 1 } },
  },
];

/** Only the last node can draw the Dreadnought. */
export const dreadnought: Enemy = {
  id: "dreadnought",
  name: "Dreadnought",
  challenge: 3,
  hull: 44,
  shields: { capacity: 5, restoreSeconds: 3 },
  drawing: [
    "......####.",
    "...########",
    "WW#########",
    ".##########",
    "WW#########",
    "...########",
    "......####.",
  ],
  note: "Armoured fortress • Artillery drops the shield for 3s. Overdrive at half hull.",
  weapons: [{ name: "Siege battery", damage: 6, shots: 1, cooldownSeconds: 9, openingSeconds: 3 }],
  overdrive: {
    note: "Emergency overdrive • No shields. Each shot heats both ships and exposes the core.",
    name: "Thermal lance", damage: 2, shots: 1, cooldownSeconds: 5,
    overheat: 2, selfHeat: 1, openingSeconds: 2,
  },
  rewards: { credits: 0, fuel: 0 },
};

/** Act 2's station (T81, D57). Its shield drops for a moment after each broadside. Beta only. */
export const bellBuoy: Enemy = {
  id: "bell-buoy",
  name: "Bell Buoy",
  challenge: 7,
  hull: 52,
  shields: { capacity: 5, restoreSeconds: 3 },
  drawing: [
    "....###....",
    "...#####...",
    ".WW#####...",
    "###########",
    ".WW#####...",
    "...#####...",
    "....###....",
  ],
  note: "Rotating beacon • Each broadside drops its shield for 4s. The beacon jams at half hull.",
  weapons: [{ name: "Broadside", damage: 3, shots: 2, cooldownSeconds: 8, openingSeconds: 4 }],
  overdrive: {
    note: "Beacon jammed on the live side • No shields, and the broadsides come faster.",
    name: "Broadside", damage: 3, shots: 2, cooldownSeconds: 6,
  },
  rewards: { credits: 0, fuel: 0 },
};

/** Act 3's station (T81, D57). Beta only. */
export const nightShift: Enemy = {
  id: "night-shift",
  name: "Night Shift",
  challenge: 10,
  hull: 66,
  shields: { capacity: 4, restoreSeconds: 3 },
  drawing: [
    "..########.",
    "..###..####",
    "WW#########",
    "...########",
    "WW#########",
    "..###..####",
    "..########.",
  ],
  note: "The station dims • Both ships lose half their power for 4s, and the floodlight fires as it ends.",
  blackout: {
    weapon: "Floodlight cannon",
    seconds: 4,
    note: "Saving on electricity • The dark now follows the floodlight, and the station's shield goes with it.",
  },
  weapons: [
    { name: "Floodlight cannon", damage: 8, shots: 1, cooldownSeconds: 12, precharged: true },
    { name: "Work lamps", damage: 2, shots: 1, cooldownSeconds: 5 },
  ],
  rewards: { credits: 0, fuel: 0 },
};

/** Beta only. The first pair is already airborne, with a third in reserve. */
export const scrapperTender: Enemy = {
  id: "scrapper-tender", name: "Scrapper tender", challenge: 2, hull: 26,
  drawing: ["...###..", ".######.", "WW######", ".######.", "...###.."],
  weapons: [3, 0, 0].map((charge, i) => ({
    name: "Tow drone " + (i + 1), cooldownSeconds: 6, damage: 1, shots: 1,
    launch: { units: 0, seconds: 4, deployed: i < 2, reserve: i === 2, charge },
  })),
  note: "Two tow drones. A third launches below half hull. Aim a weapon at a drone to disable it.",
  rewards: { credits: 10, fuel: 8, offer: { kind: "module", choices: 1, chance: 0.3,
    ids: ["ember-drone-port", "needle-drone-port", "shield-tender-port"] } },
};
