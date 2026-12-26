import type { StartingModules } from "../../game/run";
import type { Module } from "../../game/ship";
import { portCargoBays, startingCargoBays } from "./cargoBays";
import { portReactors, startingReactors } from "./reactors";
import { portShields } from "./shields";
import { portThrusters } from "./thrusters";
import { portUtilities } from "./utilities";
import { portWeapons, startingWeapons } from "./weapons";

/** Starting modules are slightly weaker than the ones found later in a run. */
export const startingModules: StartingModules = {
  reactors: startingReactors,
  weapons: startingWeapons,
  cargoBays: startingCargoBays,
};

/** Every module the space port sells. The order decides what a seed draws. */
export const portModules: readonly Module[] = [
  ...portReactors,
  ...portWeapons,
  ...portCargoBays,
  ...portThrusters,
  ...portUtilities,
  ...portShields,
];
