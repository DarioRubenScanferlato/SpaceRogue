import type { Enemy } from "../../game/battle";
import { genesFromSeed, hashString } from "../../game/hull";
import { factionSprite } from "./factions";
import { Rng } from "../../game/rng";
import type { FleetFrame } from "../../game/variants";
import type { Pixels } from "./pixels";
import { opponentSprite } from "./generatedShip";
import { PALETTES } from "./shipPalettes";

// Keep the player's materials and lighting. Each fleet has its own shipyard
// profile, with engines, bridge and surface detail inherited from the seed.
const yards = {
  Scrappers: { paint: "harbor", hulls: [2, 8], wings: [2, 8], livery: 5 },
  Arc: { paint: "glacial", hulls: [5, 6], wings: [7, 6], livery: 6 },
  Pyre: { paint: "molten", hulls: [1, 3], wings: [3, 5], livery: 1 },
  Corsairs: { paint: "polar", hulls: [4, 6], wings: [0, 1], livery: 7 },
  Lancers: { paint: "abyssal", hulls: [0, 7], wings: [4, 8], livery: 4 },
} as const;

export type EnemyLook = Pick<FleetFrame, "faction" | "size" | "seed" | "barrels">;

/** Enemies the fleet generator leaves alone: a station boss and the joke ship, each with its own yard. */
const specials = {
  // The darkest paint and the broadest hull in the game.
  dreadnought: { paint: "obsidian", hull: 3, wing: 5, livery: 1, barrels: 2 },
  "wooden-frigate": { paint: "copper", hull: 2, wing: 0, livery: 2, barrels: 1 },
  // The later acts' stations (T81).
  "bell-buoy": { paint: "molten", hull: 5, wing: 7, livery: 6, barrels: 2 },
  "night-shift": { paint: "abyssal", hull: 7, wing: 4, livery: 5, barrels: 2 },
} as const;

const factionOf: Partial<Record<string, FleetFrame["faction"]>> = {
  "scrapper-tender": "Scrappers", "scrap-skiff": "Scrappers", "ore-crawler": "Scrappers", "static-wisp": "Arc",
  "bastion-picket": "Arc", "cinder-moth": "Pyre", "pyre-carrier": "Pyre", "corsair-cutter": "Corsairs",
  "corsair-support": "Corsairs", "lancer-interceptor": "Lancers",
};

/** What an enemy looks like. Event fights and other ungenerated enemies keep one look per kind and build (T193). */
export function lookOfEnemy(enemy: Pick<Enemy, "id" | "drawing" | "build" | "frame">): EnemyLook {
  if (enemy.frame) return enemy.frame;
  const seed = hashString(`${enemy.id} ${enemy.build ?? ""}`);
  if (Object.hasOwn(specials, enemy.id)) {
    return { faction: "Scrappers", size: "Heavy", seed, barrels: specials[enemy.id as keyof typeof specials].barrels };
  }
  const faction = factionOf[enemy.id];
  if (!faction) throw new Error(`No drawing for ${enemy.id}`);
  const columns = Math.max(...enemy.drawing.map(row => row.length));
  return { faction, seed, size: columns <= 5 ? "Light" : columns <= 7 ? "Line" : "Heavy", barrels: 1 };
}

export function fleetSprite(enemy: Pick<Enemy, "id" | "drawing" | "build" | "frame" | "faction">): Pixels {
  const { seed, faction, barrels, size } = lookOfEnemy(enemy);
  // A faction flies its own ships (T273), at the same seed and class as the reskinned one.
  if (enemy.faction) return factionSprite(enemy.faction.id, size, seed);
  const special = !enemy.frame && Object.hasOwn(specials, enemy.id) ? specials[enemy.id as keyof typeof specials] : undefined;
  const yard = yards[faction];
  const rng = new Rng(seed ^ 0x71a);
  const genes = {
    ...genesFromSeed(seed),
    hull: special?.hull ?? rng.pick(yard.hulls),
    wing: special?.wing ?? rng.pick(yard.wings),
    livery: special?.livery ?? yard.livery,
  };
  const palette = PALETTES.find(p => p.id === (special?.paint ?? yard.paint))!;
  const image = opponentSprite(seed, { genes, palette, barrels });
  if (enemy.id === "wooden-frigate") plank(image, palette.c.outline.slice(1));
  return image;
}

/** Seams between planks, with staggered butt joints, so the frigate reads as timber. */
function plank(image: Pixels, seam: string): void {
  image.data.forEach((colour, at) => {
    const x = at % image.width, y = Math.floor(at / image.width);
    if (colour && (y % 4 === 0 || (x + Math.floor(y / 4) * 7) % 17 === 0)) image.data[at] = seam;
  });
}
