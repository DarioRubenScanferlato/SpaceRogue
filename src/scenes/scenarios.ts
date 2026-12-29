import { advanceBattle, applyAction, createRun } from "../game/run";
import { runConfig } from "./runConfig";

/** Local playtest entry points. Skip only the route to the last jump.
 * The reward comes from playing the same fight through at default power. */
export function scenario(name: string | null) {
  if (name !== "boss" && name !== "reward") return;
  const start = createRun(runConfig, 2);
  if (start.stage.name !== "pickShip") throw Error("Expected starting ships");
  const picked = applyAction(runConfig, start, { type: "pickShip", designId: start.stage.offers[2]!.design.id });
  const port = applyAction(runConfig, picked, { type: "takeBonus", index: 0 });
  const travel = applyAction(runConfig, port, { type: "undock" });
  const nodes = Object.values(travel.map);
  const boss = nodes.find(n => n.kind === "boss" && n.lane === "blockade");
  const from = nodes.find(n => n.connections.some(c => c.to === boss?.id));
  if (!boss || !from) throw Error("Missing Blockade approach");
  const fight = applyAction(runConfig, { ...travel, currentNodeId: from.id }, { type: "travel", to: boss.id });
  if (name === "boss") return fight;
  const won = advanceBattle(fight, 6000).state;
  return applyAction(runConfig, won, { type: "leaveBattle" });
}
