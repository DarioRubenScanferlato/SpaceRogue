import type { PortConfig } from "../game/port";
import { portModules } from "./modules";
import { ore, scrap, tradeGoods } from "./tradeGoods";

/**
 * What the space port and the shops sell, and what the port gives away. The modules and items come from the proposals
 * in docs/content that work without overheat or drones. Numbers are first guesses.
 */
export const port: PortConfig = {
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
];
