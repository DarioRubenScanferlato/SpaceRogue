import type { ActConfig, RunConfig } from "../game/run";
import { factions } from "./factions";
import { bellBuoy, dreadnought, enemies, nightShift, scrapperTender } from "./enemies";
import { consumables } from "./consumables";
import { betaVoice } from "./eventVoice";
import { weaponEvents, courierEvents, deckEvents, escortEvent, events, lastingEvents, recutEvent, tinkerWork, upgradeEvent } from "./events";
import { betaWeapons, heirloomGun, plasmaSpark, bloodLance } from "./modules/weapons";
import { feedHopper } from "./modules/cargoBays";
import { perks } from "./perks";
import { cowardsCore, overdriveCore, weldingPlant } from "./modules/reactors";
import { betaShields, bounceScreen, flywheelBarrier } from "./modules/shields";
import { betaUtilities, jumperCables, shipwrightCrate } from "./modules/utilities";
import { escapeBurner } from "./modules/thrusters";
import { boosters } from "./modules/boosters";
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

const betaLayers = 15; // The sixteenth jump is the station.
const betaEvents = betaVoice([...events, ...courierEvents, ...lastingEvents, escortEvent, recutEvent, upgradeEvent,
  ...deckEvents, ...weaponEvents]);

/** Catalogued as rare. The content test checks this against docs/content/modules. */
export const scarceModules = ["flash-boiler", "cascade-beam", "repair-gantry", "bastion-lattice", "mirror-veil", "siphon-screen",
  "repair-drone-port", "escape-burner", "leech-beam", "arc-net", "surge-lattice", "opportunist-targeter", "siege-cradle",
  "slipstream-coil", "overdrive-core", "flywheel-barrier", "backdraft", "last-gun", "welding-plant", "feed-hopper",
  "cowards-core", "blood-lance", "echo-barrel"];

// D37: ordinary enemies of each later act in thirds, weakest first. Ranked by `npm run sim -- --ratings`:
// enemy wins, then hull taken from the fleets entering that act.
const laterBands: Record<2 | 3, readonly (readonly string[])[]> = {
  2: [["scrap-skiff", "cinder-moth", "ore-crawler"], ["static-wisp", "bastion-picket"],
    ["lancer-interceptor", "corsair-cutter", "corsair-support"]],
  3: [["scrap-skiff", "cinder-moth"], ["ore-crawler", "static-wisp", "bastion-picket"],
    ["corsair-cutter", "lancer-interceptor"]],
};

// T81: each later act has its own station boss. Ordinary enemies are the Act 1 templates, made harder.
// Keep the full enemy lookup for event ambushes, but retire low ratings from the map.
function laterAct(act: 2 | 3): ActConfig {
  const offset = (act - 1) * 3;
  const lowest = offset + 1;
  // Elites are rated one above the act's hardest ordinary band.
  const eliteRating = lowest + 3;
  const rate = (id: string) => {
    const band = laterBands[act].findIndex(ids => ids.includes(id));
    if (band < 0) throw new Error(`No Act ${act} rating band for ${id}`);
    return lowest + band;
  };
  const scale = act === 2 ? 1.25 : 1.5;
  // Act 3 guns also reload faster: hull alone left them no deadlier than Act 1's (T81).
  const tempo = act === 2 ? 1 : 0.85;
  const [first, ...others] = enemies;
  const strengthen = (enemy: typeof first) => ({
    ...enemy,
    // Only the elites are rated 3 in the Act 1 templates.
    challenge: enemy.challenge === defaultRun.eliteRating ? eliteRating : rate(enemy.id),
    hull: Math.ceil(enemy.hull * scale),
    weapons: enemy.weapons.map(gun => ({ ...gun, cooldownSeconds: Math.round(gun.cooldownSeconds * tempo * 10) / 10 })),
    rewards: { ...enemy.rewards, credits: Math.ceil(enemy.rewards.credits * scale) },
  });
  const roster = others.map(strengthen);
  if (act === 2) {
    const corsair = roster.find(enemy => enemy.id === "corsair-cutter")!;
    roster.push({
      id: "corsair-support", name: "Corsair support frigate",
      challenge: rate("corsair-support"), hull: corsair.hull, drawing: corsair.drawing, rewards: corsair.rewards,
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
    eliteRating,
    // A third of the ordinary jumps to each band.
    fightRatings: Array.from({ length: betaLayers }, (_, i) => lowest + Math.floor(i * 3 / betaLayers)),
    boss: act === 2 ? bellBuoy : nightShift,
  };
}

export const betaRun: RunConfig = {
  laterActs: [laterAct(2), laterAct(3)],
  ...defaultRun,
  startingModules: { ...startingModules, plasma: plasmaSpark },
  enemies: [scrapperTender, ...enemies],
  boss: { ...dreadnought, challenge: 4 },
  fightRatings: Array.from({ length: betaLayers }, (_, i) => i < Math.floor(betaLayers / 2) ? 1 : 2),
  map: {
    ...defaultRun.map, encounterLayers: betaLayers, stationRoutes: true, proceduralEnemies: true,
    restWindows: [[3, 5], [7, 9], [12, 14]],
  },
  events: betaEvents,
  scarceModules,
  // The catalogue's Rare modules. Last gun is Unique and Backdraft Legendary.
  vaultModules: scarceModules.filter((id) => id !== "last-gun" && id !== "backdraft"),
  crate: shipwrightCrate,
  legendaryModules: ["backdraft"],
  tinkerWork,
  factions,
  fightChoices: true,
  transitionRepair: 0.5,
  spreadWeaponPower: true,
  starterItems: true,
  reservedDecks: true,
  port: {
    ...port,
    consumables,
    items: betaItems,
    modules: [...port.modules, ...dronePorts, escapeBurner, ...betaWeapons, ...betaShields, ...betaUtilities, ...boosters, overdriveCore, flywheelBarrier, weldingPlant, feedHopper,
      cowardsCore, bounceScreen, jumperCables, bloodLance],
    bonus: { ...port.bonus, special: { chance: 0.6, heirloom: heirloomGun } },
    perks,
    prices: { ...port.prices, droneUnits: 6, repair: 3 },
  },
};
