import type { ActConfig, RunConfig } from "../game/run";
import { dreadnought, enemies } from "./enemies";
import { consumables } from "./consumables";
import { betaVoice } from "./eventVoice";
import { events } from "./events";
import { betaWeapons } from "./modules/weapons";
import { betaShields } from "./modules/shields";
import { betaUtilities } from "./modules/utilities";
import { escapeBurner } from "./modules/thrusters";
import { dronePorts } from "./modules/dronePorts";
import { startingModules } from "./modules";
import { betaItems, port } from "./port";
import { rest } from "./rest";

export const defaultRun: RunConfig = {
  startingFuel: 35,
  startingCredits: 40,
  startingModules,
  port,
  rest,
  enemies,
  boss: dreadnought,
  eliteRating: 3,
  fightRatings: [1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 2],
  events,
  map: {
    encounterLayers: 11,
    nodesPerLayer: { min: 2, max: 4 },
    fuelCost: { min: 1, max: 2 },
    encounterKinds: ["battle", "battle", "battle", "event", "event", "shop", "rest"],
  },
};

const betaEvents = betaVoice(events);

// T81 replaces these provisional rotations with dedicated enemies and bosses.
// Keep the full enemy lookup for event ambushes, but retire low ratings from the map.
function laterAct(act: 2 | 3): ActConfig {
  const scale = act === 2 ? 1.25 : 1.5;
  const [first, ...others] = enemies;
  const strengthen = (enemy: typeof first) => ({
    ...enemy,
    hull: Math.ceil(enemy.hull * scale),
    rewards: { ...enemy.rewards, credits: Math.ceil(enemy.rewards.credits * scale) },
  });
  const roster = others.map(strengthen);
  if (act === 2) {
    const corsair = roster.find(enemy => enemy.id === "corsair-cutter")!;
    roster.push({
      id: "corsair-support", name: "Corsair support frigate",
      challenge: corsair.challenge, hull: corsair.hull, drawing: corsair.drawing, rewards: corsair.rewards,
      note: "Select a weapon, then the drone or hull. Two drone launches available.",
      weapons: [
        { name: "Light gun", damage: 1, shots: 1, cooldownSeconds: 5 },
        { name: "Strike drone", damage: 2, shots: 1, cooldownSeconds: 3, launch: { units: 2, seconds: 4 } },
      ],
    });
  }
  const pool = betaEvents.filter((_, index) => index % 3 !== act - 2);
  if (!pool[0]) throw new Error("Missing later act events");
  return {
    enemies: [strengthen(first), ...roster],
    events: [pool[0], ...pool.slice(1)],
    eliteRating: 3,
    fightRatings: Array.from({ length: 11 }, () => 2),
    boss: strengthen(dreadnought),
  };
}

export const betaRun: RunConfig = {
  laterActs: [laterAct(2), laterAct(3)],
  ...defaultRun,
  map: { ...defaultRun.map, stationRoutes: true, proceduralEnemies: true },
  events: betaEvents,
  spreadWeaponPower: true,
  starterItems: true,
  reservedDecks: true,
  port: {
    ...port,
    consumables,
    items: betaItems,
    modules: [...port.modules, ...dronePorts, escapeBurner, ...betaWeapons, ...betaShields, ...betaUtilities],
    prices: { ...port.prices, droneUnits: 6 },
  },
};
