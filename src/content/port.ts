import { stationModules } from "./modules/station";
import type { PortConfig } from "../game/port";
import { portModules } from "./modules";
import { ore, scrap, tradeGoods } from "./tradeGoods";

/**
 * What the space port and the shops sell, and what the port gives away. The modules and items come from the proposals
 * in docs/content that work without overheat or drones. Numbers are first guesses.
 */
export const port: PortConfig = {
  stationModules,
  tradeGoods,
  maxUpgrades: 2,
  modulesOnOffer: 3,
  itemsOnOffer: 3,
  prices: { fuel: 1, ammo: 1, upgrade: 50, reroll: 5 },
  discount: { chance: 0.1, off: 0.25 },
  bonus: {
    choices: 3,
    credits: 25,
    maxHull: 4,
    cells: 2,
    refitChance: 0.5,
    goods: { good: ore, units: 10 },
    fuel: 10,
    bounty: 50,
    scrap,
  },
  modules: portModules,
  items: [
    {
      id: "reinforced-ribs", name: "Reinforced ribs", price: 24,
      effects: [{ kind: "maxHull", amount: 5 }, { kind: "cargo", amount: -10 }],
    },
    {
      id: "cargo-netting", name: "Cargo netting", price: 20,
      effects: [{ kind: "cargo", amount: 15 }, { kind: "maxHull", amount: -3 }],
    },
    {
      id: "overclocked-coils", name: "Overclocked coils", price: 30,
      effects: [{ kind: "energyWeapons", cooldownFactor: 0.8, energyPerShot: 1 }],
    },
    {
      id: "tungsten-slugs", name: "Tungsten slugs", price: 26,
      effects: [{ kind: "kineticWeapons", damage: 1, ammoSize: 1 }],
    },
  ],
};

export const betaItems: PortConfig["items"] = [
  {
    id: "load-bearing-spine", name: "Load-bearing spine", price: 28,
    effects: [{ kind: "largeReactor", cells: 4, amount: 0.5 }, { kind: "jumpCost", amount: 1 }],
  },
  {
    id: "plating-weave", name: "Plating weave", price: 30,
    effects: [{ kind: "plating", amount: 1 }, { kind: "jumpCost", amount: 1 }],
  },
  {
    id: "bounty-licence", name: "Bounty licence", price: 22,
    effects: [{ kind: "licence", hull: 3, credits: 5 }],
  },
  {
    id: "hair-trigger-relays", name: "Hair-trigger relays", price: 24,
    effects: [{ kind: "precharge" }],
  },
  ...port.items,
  { id: "nanite-paste", name: "Nanite paste", price: 26, effects: [{ kind: "paste", hull: 2, cost: 3 }] },
  { id: "salvage-bond", name: "Salvage bond", price: 20, unique: true, effects: [{ kind: "bond", clean: 5, damaged: 2 }] },
  { id: "spare-breech", name: "Spare breech", price: 25, unique: true, effects: [{ kind: "breech", every: 4 }] },
  { id: "clean-hands-rebate", name: "Clean-hands rebate", price: 22, unique: true, effects: [{ kind: "cleanShop", credits: 9 }] },
  { id: "dead-mans-switch", name: "Dead man’s switch", price: 38, unique: true, effects: [{ kind: "deadMan" }] },
  { id: "overflow-coil", name: "Overflow coil", price: 27, unique: true, effects: [{ kind: "overflow", per: 4, damage: 1 }] },
  { id: "chain-reaction", name: "Chain reaction", price: 36, unique: true, effects: [{ kind: "chain", fraction: 0.5 }] },
  { id: "scar-tissue", name: "Scar tissue", price: 34, unique: true, effects: [{ kind: "scar", maxHull: 4, repair: 4 }] },
  { id: "evasion-dynamo", name: "Evasion dynamo", price: 24, unique: true, effects: [{ kind: "dynamo", energy: 2 }] },
  { id: "counterclaim", name: "Counterclaim", price: 30, unique: true, rewardOnly: true, effects: [{ kind: "counterclaim" }] },
  { id: "crash-pads", name: "Crash pads", price: 20, unique: true, effects: [{ kind: "pads", block: 3, good: scrap }] },
  { id: "manifest-reader", name: "Manifest reader", price: 20, unique: true, effects: [{ kind: "manifest", steps: 2 }] },
  { id: "recycler", name: "Recycler", price: 20, unique: true, effects: [{ kind: "recycle", damage: 5, scrap }] },
  { id: "fuel-rebate-chit", name: "Fuel rebate chit", price: 18, unique: true, effects: [{ kind: "fuelChit", credits: 2 }] },
  { id: "salvage-clamps", name: "Salvage clamps", price: 24, unique: true, effects: [{ kind: "clamps", units: 2, scrap }] },
  { id: "slow-burn-gel", name: "Slow-burn gel", price: 22, effects: [{ kind: "gel", every: 3, energy: 1 }] },
  { id: "field-harmonizer", name: "Field harmonizer", price: 26, effects: [{ kind: "harmonizer", interval: 2 / 3, penalty: 0.5 }] },
  { id: "focusing-lens", name: "Focusing lens", price: 22, effects: [{ kind: "focus", bonus: 1, energy: 0.5 }] },
  { id: "micro-capacitors", name: "Micro-capacitors", price: 26, effects: [{ kind: "microCharge", rate: 0.5 }, { kind: "maxHull", amount: -3 }] },
  { id: "cold-trace", name: "Cold trace", price: 24, effects: [{ kind: "trace", factor: 1.25, penalty: 2 }] },
  { id: "weak-point-charts", name: "Weak-point charts", price: 22, effects: [{ kind: "charts", factor: 1.4 }, { kind: "cargo", amount: -10 }] },
  { id: "heat-reclamator", name: "Heat reclamator", price: 26, unique: true, effects: [{ kind: "reclaim", seconds: 5 }] },
  { id: "ballast-capacitors", name: "Ballast capacitors", price: 24, unique: true, effects: [{ kind: "ballast", units: 10, cap: 5 }] },
];
