import { generateMap, type MapConfig, type MapNode, type RunMap } from "./map";
import { applyPortAction, dock, type PortAction, type PortConfig, type PortStage } from "./port";
import { Rejected } from "./rejected";
import { Rng } from "./rng";
import {
  buildShip,
  cargoCapacity,
  cargoUsed,
  fuelPerJump,
  jumpCost,
  type CargoBay,
  type Reactor,
  type Ship,
  type ShipDesign,
  type Weapon,
} from "./ship";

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
  port: PortConfig;
  map: MapConfig;
}

/** The player picks a ship, docks at the space port, then travels. */
export type Stage = { name: "pickShip"; offers: Ship[] } | PortStage | { name: "travel"; ship: Ship };

/** Everything about a run in progress. Plain data, so it can be saved. */
export interface RunState {
  rngState: number;
  map: RunMap;
  currentNodeId: string;
  fuel: number;
  ammo: number;
  credits: number;
  stage: Stage;
}

export type RunAction = { type: "pickShip"; designId: string } | { type: "travel"; to: string } | PortAction;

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
    ammo: 0,
    credits: config.startingCredits,
    stage: { name: "pickShip", offers },
  };
}

/** Returns the state after the action. Throws Rejected if the action isn't allowed. */
export function applyAction(config: RunConfig, state: RunState, action: RunAction): RunState {
  switch (action.type) {
    case "pickShip":
      return pickShip(config, state, action.designId);
    case "travel":
      return travel(state, action.to);
    default:
      return applyPortAction(state, config.port, action);
  }
}

export function currentNode(state: RunState): MapNode {
  const node = state.map[state.currentNodeId];
  if (!node) throw new Error(`Unknown node ${state.currentNodeId}`);
  return node;
}

/** Fuel this ship needs for a connection with the given base cost. */
export function travelCost(state: RunState, baseCost: number): number {
  return state.stage.name === "travel" ? jumpCost(state.stage.ship, baseCost) : baseCost;
}

export function canTravel(state: RunState, to: string): boolean {
  return (
    state.stage.name === "travel" &&
    currentNode(state).connections.some(
      (connection) => connection.to === to && travelCost(state, connection.fuelCost) <= state.fuel,
    )
  );
}

/** True when there is somewhere left to go but no connected node is affordable. */
export function isOutOfFuel(state: RunState): boolean {
  const { connections } = currentNode(state);
  return connections.length > 0 && connections.every(({ fuelCost }) => travelCost(state, fuelCost) > state.fuel);
}

function pickShip(config: RunConfig, state: RunState, designId: string): RunState {
  if (state.stage.name !== "pickShip") throw new Rejected("A ship has already been picked");
  const ship = state.stage.offers.find((offer) => offer.design.id === designId);
  if (!ship) throw new Rejected(`No ship ${designId} is on offer`);
  const rng = new Rng(state.rngState);
  const stage = dock(config.port, ship, rng);
  return { ...state, rngState: rng.state, stage };
}

function travel(state: RunState, to: string): RunState {
  const { stage } = state;
  if (stage.name !== "travel") throw new Rejected("Leave the space port before travelling");
  const connection = currentNode(state).connections.find((candidate) => candidate.to === to);
  if (!connection) throw new Rejected(`Node ${to} is not connected to ${state.currentNodeId}`);
  const cost = travelCost(state, connection.fuelCost);
  if (cost > state.fuel) throw new Rejected(`Travel to ${to} costs ${cost} fuel, but only ${state.fuel} is left`);
  const fuel = state.fuel - cost;
  const room = cargoCapacity(stage.ship) - cargoUsed(stage.ship, fuel, state.ammo);
  return { ...state, currentNodeId: to, fuel: fuel + Math.min(fuelPerJump(stage.ship), room) };
}
