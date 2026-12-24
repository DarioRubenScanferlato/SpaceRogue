import { generateMap, type MapConfig, type MapNode, type RunMap } from "./map";
import { Rng } from "./rng";
import { buildShip, type CargoBay, type Reactor, type Ship, type ShipDesign, type Weapon } from "./ship";

type NonEmpty<T> = readonly [T, ...T[]];

/** Each starting ship gets one module of each type, picked at random from these. */
export interface StartingModules {
  reactors: NonEmpty<Reactor>;
  weapons: NonEmpty<Weapon>;
  cargoBays: NonEmpty<CargoBay>;
}

export interface RunConfig {
  startingFuel: number;
  startingCredits: number;
  /** One offer is made for each design. */
  startingShips: NonEmpty<ShipDesign>;
  startingModules: StartingModules;
  map: MapConfig;
}

/** The player first picks a ship from the offers, then travels. */
export type Stage = { name: "pickShip"; offers: Ship[] } | { name: "travel"; ship: Ship };

/** Everything about a run in progress. Plain data, so it can be saved. */
export interface RunState {
  rngState: number;
  map: RunMap;
  currentNodeId: string;
  fuel: number;
  credits: number;
  stage: Stage;
}

export type RunAction = { type: "pickShip"; designId: string } | { type: "travel"; to: string };

export function createRun(config: RunConfig, seed: number): RunState {
  const rng = new Rng(seed);
  const map = generateMap(config.map, rng);
  const start = Object.values(map).find((node) => node.kind === "start");
  if (!start) throw new Error("The map has no start node");
  const { reactors, weapons, cargoBays } = config.startingModules;
  const offers = config.startingShips.map((design) =>
    buildShip(design, [rng.pick(reactors), rng.pick(weapons), rng.pick(cargoBays)]),
  );
  return {
    rngState: rng.state,
    map,
    currentNodeId: start.id,
    fuel: config.startingFuel,
    credits: config.startingCredits,
    stage: { name: "pickShip", offers },
  };
}

/** Returns the state after the action. Throws if the action isn't allowed. */
export function applyAction(state: RunState, action: RunAction): RunState {
  switch (action.type) {
    case "pickShip":
      return pickShip(state, action.designId);
    case "travel":
      return travel(state, action.to);
  }
}

export function currentNode(state: RunState): MapNode {
  const node = state.map[state.currentNodeId];
  if (!node) throw new Error(`Unknown node ${state.currentNodeId}`);
  return node;
}

/** Cargo space in use. Fuel is the only cargo so far, one unit of space per unit of fuel. */
export function cargoUsed(state: RunState): number {
  return state.fuel;
}

export function canTravel(state: RunState, to: string): boolean {
  return state.stage.name === "travel" && currentNode(state).connections.some(
    (connection) => connection.to === to && connection.fuelCost <= state.fuel,
  );
}

/** True when there is somewhere left to go but no connected node is affordable. */
export function isOutOfFuel(state: RunState): boolean {
  const { connections } = currentNode(state);
  return connections.length > 0 && connections.every(({ fuelCost }) => fuelCost > state.fuel);
}

function pickShip(state: RunState, designId: string): RunState {
  if (state.stage.name !== "pickShip") throw new Error("A ship has already been picked");
  const ship = state.stage.offers.find((offer) => offer.design.id === designId);
  if (!ship) throw new Error(`No ship ${designId} is on offer`);
  return { ...state, stage: { name: "travel", ship } };
}

function travel(state: RunState, to: string): RunState {
  if (state.stage.name !== "travel") throw new Error("Pick a ship before travelling");
  const connection = currentNode(state).connections.find((candidate) => candidate.to === to);
  if (!connection) throw new Error(`Node ${to} is not connected to ${state.currentNodeId}`);
  if (connection.fuelCost > state.fuel) {
    throw new Error(`Travel to ${to} costs ${connection.fuelCost} fuel, but only ${state.fuel} is left`);
  }
  return { ...state, currentNodeId: to, fuel: state.fuel - connection.fuelCost };
}
