import type { RunConfig } from "../game/run";
import { startingModules } from "./modules";
import { port } from "./port";
import { startingShips } from "./ships";

export const defaultRun: RunConfig = {
  startingFuel: 40,
  startingCredits: 40,
  startingShips,
  startingModules,
  port,
  map: {
    encounterLayers: 5,
    nodesPerLayer: { min: 2, max: 4 },
    fuelCost: { min: 2, max: 5 },
    encounterKinds: ["battle", "battle", "battle", "event", "event", "shop", "rest"],
  },
};
