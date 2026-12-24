import { generateMap, type MapConfig, type MapNode, type RunMap } from "./map";
import { Rng } from "./rng";

export interface RunConfig {
  startingFuel: number;
  map: MapConfig;
}

/** Everything about a run in progress. Plain data, so it can be saved. */
export interface RunState {
  rngState: number;
  map: RunMap;
  currentNodeId: string;
  fuel: number;
}

export type RunAction = { type: "travel"; to: string };

export function createRun(config: RunConfig, seed: number): RunState {
  const rng = new Rng(seed);
  const map = generateMap(config.map, rng);
  const start = Object.values(map).find((node) => node.kind === "start");
  if (!start) throw new Error("The map has no start node");
  return { rngState: rng.state, map, currentNodeId: start.id, fuel: config.startingFuel };
}

/** Returns the state after the action. Throws if the action isn't allowed. */
export function applyAction(state: RunState, action: RunAction): RunState {
  switch (action.type) {
    case "travel":
      return travel(state, action.to);
  }
}

export function currentNode(state: RunState): MapNode {
  const node = state.map[state.currentNodeId];
  if (!node) throw new Error(`Unknown node ${state.currentNodeId}`);
  return node;
}

export function canTravel(state: RunState, to: string): boolean {
  return currentNode(state).connections.some(
    (connection) => connection.to === to && connection.fuelCost <= state.fuel,
  );
}

/** True when there is somewhere left to go but no connected node is affordable. */
export function isOutOfFuel(state: RunState): boolean {
  const { connections } = currentNode(state);
  return connections.length > 0 && connections.every(({ fuelCost }) => fuelCost > state.fuel);
}

function travel(state: RunState, to: string): RunState {
  const connection = currentNode(state).connections.find((candidate) => candidate.to === to);
  if (!connection) throw new Error(`Node ${to} is not connected to ${state.currentNodeId}`);
  if (connection.fuelCost > state.fuel) {
    throw new Error(`Travel to ${to} costs ${connection.fuelCost} fuel, but only ${state.fuel} is left`);
  }
  return { ...state, currentNodeId: to, fuel: state.fuel - connection.fuelCost };
}
