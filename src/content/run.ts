import type { RunConfig } from "../game/run";

export const defaultRun: RunConfig = {
  startingFuel: 12,
  map: {
    encounterLayers: 5,
    nodesPerLayer: { min: 2, max: 4 },
    fuelCost: { min: 1, max: 3 },
    encounterKinds: ["battle", "battle", "battle", "event", "event", "shop", "rest"],
  },
};
