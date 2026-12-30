import { genesFromSeed, pressureHull } from "../../../src/game/hull";
import { PALETTES } from "../../../src/scenes/art/shipPalettes";

// T248. Independent pairs of costs and benefits for the wiki experiment only.
export function traits(seed: number, hull: number, drive: number, paint: number) {
  const genes = { ...genesFromSeed(seed), hull, drive };
  const { bodyLen, hullHW } = pressureHull(seed, genes);
  const beam = Math.max(...hullHW) * 2;
  const frame = beam / bodyLen >= 0.34 ? 1 : beam / bodyLen < 0.28 ? -1 : 0;
  const bank = [0, 5, 6].includes(drive) ? 1 : [2, 3, 4].includes(drive) ? -1 : 0;
  const finish = [1, 4, 6, 9].includes(paint) ? 1 : [3, 7, 8, 10].includes(paint) ? -1 : 0;
  return {
    genes, palette: PALETTES[paint]!, beam, bodyLen,
    hull: 24 + 3 * frame, dodge: 5 - 5 * frame,
    reserve: 4 + 2 * bank, output: 3 - 0.5 * bank,
    cargo: 60 - 4 * finish, credits: 40 + 6 * finish,
    frame: ["Slender", "Balanced", "Broad"][frame + 1],
    drive: ["Sustained", "Balanced", "Buffered"][bank + 1],
    finish: ["Freight", "Standard", "Sponsor"][finish + 1],
  };
}
