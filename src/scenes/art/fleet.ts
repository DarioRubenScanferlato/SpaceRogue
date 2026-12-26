import { genesFromSeed } from "../../game/hull";
import { Rng } from "../../game/rng";
import type { FleetFrame } from "../../game/variants";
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

export function fleetSprite({ seed, faction, barrels }: FleetFrame) {
  const yard = yards[faction];
  const rng = new Rng(seed ^ 0x71a);
  const genes = {
    ...genesFromSeed(seed),
    hull: rng.pick(yard.hulls),
    wing: rng.pick(yard.wings),
    livery: yard.livery,
  };
  const palette = PALETTES.find(p => p.id === yard.paint)!;
  return opponentSprite(seed, { genes, palette, barrels });
}
