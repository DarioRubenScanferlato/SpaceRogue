import type { RunState } from "../game/run";

/** Whether the route can be looked at from here (T251). Never during a fight, or once the run is over. */
export function canViewMap(run: RunState): boolean {
  const { stage } = run;
  if (stage.name === "battle") return stage.battle.outcome !== undefined && stage.battle.outcome !== "lost";
  return stage.name !== "pickShip" && stage.name !== "victory";
}

/**
 * The run as the map draws it between jumps, so sensors, stock previews and next jumps show while a
 * choice is still pending. Only for drawing: it is never handed back to the game.
 */
export function routePreview(run: RunState): RunState {
  const { stage } = run;
  if (!("ship" in stage)) return run;
  // A won fight's fuel is only written to the run on leaving it.
  const fuel = stage.name === "battle" ? stage.battle.fuel : run.fuel;
  return { ...run, fuel, stage: { name: "travel", ship: stage.ship } };
}
