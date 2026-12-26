import {
  applyBattleAction,
  useConsumable,
  stepBattle,
  stepSeconds,
  type BattleAction,
  type BattleEvent,
  type BattleState,
  type Enemy,
} from "./battle";
import { applyEventAction, startBattle, type EventAction, type EventStage, type GameEvent, type Prize } from "./event";
import { generateMap, paceEncounters, type MapConfig, type MapNode, type RunMap } from "./map";
import { addItem, addModule, applyPortAction, changeGoods, dock, dockAfterBoss, draw, dumpCargo, openShop, type Bounty, type PortAction, type PortConfig, type PortStage } from "./port";
import { Rejected } from "./rejected";
import { applyRestAction, type RestAction, type RestConfig, type RestStage } from "./rest";
import { generateStarter, reserveCells } from "./starters";
import { addStarterItems } from "./starterItems";
import { Rng } from "./rng";
import {
  ammoSize,
  cargoCapacity,
  cargoRoom,
  cargoUsed,
  effectsOf,
  jumpCost,
  maxHull,
  type CargoBay,
  type Hold,
  type Reactor,
  type Consumable,
  type Ship,
  type Weapon,
} from "./ship";

export type NonEmpty<T> = readonly [T, ...T[]];

/** Each starting ship gets one module of each type, picked at random from these. */
export interface StartingModules {
  reactors: NonEmpty<Reactor>;
  weapons: NonEmpty<Weapon>;
  cargoBays: NonEmpty<CargoBay>;
}

export type ActConfig = Pick<RunConfig, "enemies" | "events" | "boss" | "fightRatings" | "eliteRating">;

export interface RunConfig {
  spreadWeaponPower?: boolean;
  reservedDecks?: boolean;
  /** Each ship on offer brings one item from the shop's pool. */
  starterItems?: boolean;
  laterActs?: readonly ActConfig[];
  startingFuel: number;
  startingCredits: number;
  startingModules: StartingModules;
  port: PortConfig;
  rest: RestConfig;
  /** An event node picks one of these. */
  events: NonEmpty<GameEvent>;
  /** A battle picks one of these. */
  enemies: NonEmpty<Enemy>;
  boss: Enemy;
  eliteRating?: number;
  /** The challenge rating of an ordinary fight on each layer of the map, from layer 1. */
  fightRatings: readonly number[];
  map: MapConfig;
}

/** The ship is kept as it went in: what the battle changes is applied on leaving it. */
export interface BattleStage {
  name: "battle";
  ship: Ship;
  battle: BattleState;
  /** What the enemy leaves if it is beaten. The player takes one, or none. */
  offer?: Prize[];
  /** Fuel and ammo thrown away after the fight, so they don't count as used. */
  dumped?: { fuel: number; ammo: number };
}

/** The player picks a ship, docks at the space port, then travels, stopping to fight, trade and rest. */
export type Stage =
  | { name: "pickShip"; offers: Ship[] }
  | PortStage
  | RestStage
  | BattleStage
  | EventStage
  | { name: "station"; ship: Ship; lane: "dealer" | "smugglers" }
  | { name: "victory"; ship: Ship }
  | { name: "travel"; ship: Ship };

/** Everything about a run in progress. Plain data, so it can be saved. */
export interface RunState {
  /** Omitted by older single-act saves. */
  act?: number;
  rngState: number;
  map: RunMap;
  currentNodeId: string;
  fuel: number;
  ammo: number;
  droneUnits?: number;
  consumables?: Hold["consumables"];
  /** Trade goods in the cargo bays. */
  goods: Hold["goods"];
  credits: number;
  /** A bounty from the space port, until it is paid. */
  bounty?: Bounty;
  /** An event left the reactors charged for the next battle. */
  charged?: boolean;
  stage: Stage;
}

export type RunAction =
  | { type: "pickShip"; designId: string }
  | { type: "travel"; to: string }
  | { type: "fightStation" }
  | { type: "payStation"; weapons?: number[] }
  | PortAction
  | RestAction
  | EventAction
  | { type: "useConsumable"; id: Consumable["id"] }
  | { type: "escape" }
  | BattleAction
  /** `take` is the place in the battle's offer of what the player takes. */
  | { type: "leaveBattle"; take?: number; leave?: readonly string[] };

export function createRun(config: RunConfig, seed: number): RunState {
  const rng = new Rng(seed);
  const map = generateMap(config.map, rng);
  const start = Object.values(map).find((node) => node.kind === "start");
  if (!start) throw new Error("The map has no start node");
  const { reactors, weapons, cargoBays } = config.startingModules;
  const targets = draw([rng.int(14, 16), rng.int(17, 20), rng.int(21, 24)], 3, rng);
  const offers: Ship[] = [];
  for (const target of targets) {
    const modules = [rng.pick(reactors), rng.pick(weapons), rng.pick(cargoBays)];
    const ship = generateStarter(rng, modules, target, offers);
    offers.push(config.reservedDecks ? reserveCells(ship) : ship);
  }
  populateMap(config, config.map, map, rng);
  // A generator of their own, so everything else a seed decides is the same with or without them.
  const ships = config.starterItems ? addStarterItems(offers, config.port.items, config.startingFuel, new Rng(rng.state ^ 0x5eed)) : offers;
  return {
    act: 1,
    rngState: rng.state,
    map,
    currentNodeId: start.id,
    fuel: config.startingFuel,
    ammo: 0,
    goods: [],
    credits: config.startingCredits,
    stage: { name: "pickShip", offers: ships },
  };
}

/** Protect one connected route, then prefer promoting existing battles off it.
 * A sparse map can donate another kind of node to reach the quota. */
function scatterElites(map: RunMap, layout: MapConfig, rng: Rng): void {
  if (!layout.encounterKinds.includes("battle")) return;
  const nodes = Object.values(map);
  const route = new Set<string>();
  let current = nodes.find(node => node.kind === "start")!;
  while (current.connections.length) {
    const edge = current.connections[rng.int(0, current.connections.length - 1)]!;
    route.add(edge.to);
    current = map[edge.to]!;
  }
  const layers = new Map<number, MapNode[]>();
  const firstThird = Math.ceil((layout.encounterLayers + 1) / 3);
  for (const node of nodes) {
    if (node.layer <= firstThird || node.kind === "boss" || route.has(node.id)) continue;
    const options = layers.get(node.layer) ?? [];
    options.push(node);
    layers.set(node.layer, options);
  }
  const groups = [...layers.values()].map(options => {
    const battles = options.filter(node => node.kind === "battle");
    return battles.length ? battles : options;
  });
  const count = rng.int(3, 4);
  const preferred = draw(groups.filter(group => group[0]!.kind === "battle"), count, rng);
  const extra = draw(groups.filter(group => group[0]!.kind !== "battle"), count - preferred.length, rng);
  const selected = [...preferred, ...extra];
  // Four forced elites would leave no room for a service stop. Reserve a
  // feasible spacing pattern before committing the last elite.
  const possible = (step: number, streak: number, blocked: Set<number>): boolean => {
    if (step > layout.encounterLayers) return true;
    if (streak < 3 && possible(step + 1, streak + 1, blocked)) return true;
    return step > 1 && streak > 0 && !blocked.has(step) && possible(step + 1, 0, blocked);
  };
  if (!possible(1, 0, new Set(selected.map(group => group[0]!.layer)))) {
    // Every third layer can host a stop, leaving five eligible layers in a twelve-step act.
    selected.splice(0, selected.length, ...draw(groups.filter(group => group[0]!.layer % 3 !== 0), count, rng));
  }
  for (const group of selected) {
    const chosen = group[rng.int(0, group.length - 1)]!;
    chosen.kind = "battle";
    chosen.elite = true;
  }
}

function populateMap(config: ActConfig, layout: MapConfig, map: RunMap, rng: Rng): void {
  if (config.eliteRating !== undefined) scatterElites(map, layout, rng);
  paceEncounters(map, layout, rng);
  // A route visits at most one node per layer. Reserve a card for every later
  // event layer before giving parallel branches extra cards.
  const eventLayers = new Set(Object.values(map).filter(n => n.kind === "event").map(n => n.layer));
  const deck: string[] = [];
  let layer = -1;
  let parallel: string[] = [];
  for (const node of Object.values(map)) {
    if (node.kind === "battle") {
      node.encounter = drawEnemy(config, node, rng).id;
      // Fork without advancing the map stream or changing subsequent encounters.
      if (layout.proceduralEnemies) node.enemySeed = new Rng(rng.state ^ 0x171).int(0, 0xffffffff);
    }
    if (node.kind !== "event") continue;
    if (node.layer !== layer) {
      layer = node.layer;
      eventLayers.delete(layer);
      parallel = [];
      if (deck.length === 0) deck.push(...config.events.map(event => event.id));
    }
    if (!parallel.length || deck.length > eventLayers.size) {
      parallel.unshift(deck.splice(rng.int(0, deck.length - 1), 1)[0]!);
    }
    node.encounter = parallel[0]!;
    parallel.push(parallel.shift()!);
  }
}

function drawEnemy(config: ActConfig, node: MapNode, rng: Rng): Enemy {
  const { layer } = node;
  const rating = node.elite ? config.eliteRating : config.fightRatings[layer - 1];
  const [first, ...rest] = config.enemies.filter((enemy) => enemy.challenge === rating);
  if (!first) throw new Error(`No enemy rated ${rating} for layer ${layer}`);
  return rng.pick([first, ...rest]);
}

/** Returns the state after the action. Throws Rejected if the action isn't allowed. */
export function applyAction(config: RunConfig, state: RunState, action: RunAction): RunState {
  const act = state.act ?? 1;
  if (act > 1) config = { ...config, ...config.laterActs?.[act - 2] };
  switch (action.type) {
    case "pickShip":
      return pickShip(config, state, action.designId);
    case "fightStation":
    case "payStation":
      return resolveStation(config, state, action);
    case "travel":
      return travel(config, state, action.to);
    case "rest":
    case "explore":
      return applyRestAction(state, config, action);
    case "target":
    case "allocate":
    case "overclock": {
      const stage = battleStage(state);
      return { ...state, stage: { ...stage, battle: applyBattleAction(stage.battle, action) } };
    }
    case "useConsumable": {
      const stage = battleStage(state);
      const item = state.consumables?.find(c => c.id === action.id);
      if (!item) throw new Rejected("You do not have that consumable");
      const after = dumpCargo(state, item.id, 1);
      const battle = useConsumable(stage.battle, item);
      return { ...after, stage: { ...stage, battle } };
    }
    case "escape": {
      const { battle, ship } = battleStage(state);
      if (escapeSecondsLeft(state) !== 0) throw new Rejected("Escape is unavailable or still charging");
      return {
        ...state, fuel: battle.fuel, ammo: battle.ammo, droneUnits: battle.droneUnits,
        stage: { name: "travel", ship: { ...ship, hull: battle.hull } },
      };
    }
    case "leaveBattle":
      return leaveBattle(config, state, action.take, action.leave);
    case "dump":
      // Cargo can also be thrown away on a fight's result, to make room for what it pays.
      return state.stage.name === "battle"
        ? dumpAfterBattle(state, action.what, action.units)
        : applyPortAction(state, config.port, action);
    case "choose":
    case "leaveEvent":
      return applyEventAction(state, config, action);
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

/** The nodes whose enemy or event the ship's sensors can see. */
export function scannedNodes(state: RunState): Set<string> {
  const seen = new Set<string>();
  if (state.stage.name === "pickShip") return seen;
  const steps = Math.max(0, ...effectsOf(state.stage.ship).map((effect) => (effect.kind === "scan" ? effect.steps : 0)));
  let ahead = [currentNode(state)];
  for (let step = 0; step < steps; step++) {
    ahead = ahead.flatMap((node) => node.connections.map(({ to }) => state.map[to]!));
    for (const node of ahead) if (node.encounter) seen.add(node.id);
  }
  return seen;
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
  const stage = dock(config.port, ship, rng, config.enemies);
  return { ...state, rngState: rng.state, stage };
}

function travel(config: RunConfig, state: RunState, to: string): RunState {
  const { stage } = state;
  if (stage.name !== "travel") throw new Rejected("Leave the space port before travelling");
  const connection = currentNode(state).connections.find((candidate) => candidate.to === to);
  if (!connection) throw new Rejected(`Node ${to} is not connected to ${state.currentNodeId}`);
  const cost = travelCost(state, connection.fuelCost);
  if (cost > state.fuel) throw new Rejected(`Travel to ${to} costs ${cost} fuel, but only ${state.fuel} is left`);
  const fuel = state.fuel - cost;
  const moved = { ...state, currentNodeId: to, fuel };
  return arrive(config, moved, stage.ship);
}

/** Powered seconds still needed by the first burner to be ready. A boss has no onward route. */
export function escapeSecondsLeft(state: RunState): number | undefined {
  if (state.stage.name !== "battle" || state.stage.battle.outcome || currentNode(state).kind === "boss") return;
  const left = state.stage.battle.devices.flatMap(d => d.escapeStepsLeft === undefined ? [] : [d.escapeStepsLeft]);
  return left.length ? Math.min(...left) * stepSeconds : undefined;
}

/** Advances the battle in progress, and says what happened so it can be shown. */
export function advanceBattle(state: RunState, steps = 1): { state: RunState; events: BattleEvent[] } {
  const stage = battleStage(state);
  let battle = stage.battle;
  const events: BattleEvent[] = [];
  for (let step = 0; step < steps && !battle.outcome; step++) {
    const after = stepBattle(battle);
    battle = after.state;
    events.push(...after.events);
  }
  return { state: { ...state, stage: { ...stage, battle } }, events };
}

function battleStage(state: RunState): BattleStage {
  if (state.stage.name !== "battle") throw new Rejected("There is no battle");
  return state.stage;
}

/** What a finished battle cost and what it pays. */
export interface BattleReport {
  hullLost: number;
  fuelBurnt: number;
  ammoUsed: number;
  credits: number;
  /** The part of the credits a bounty paid. */
  bounty: number;
  /** Reward fuel that goes into the cargo bays. */
  fuel: number;
  /** Reward fuel there is no room for. */
  fuelLeftBehind: number;
  ammo: number;
  ammoLeftBehind: number;
  goods: Hold["goods"];
  goodsLeftBehind: Hold["goods"];
  /** The supplies the win pays, taken or not. `what` is "fuel", "ammo" or a good's id. */
  offered: { what: string; name: string; units: number }[];
  /** What can be taken, and why not for what can't. */
  offer?: { prize: Prize; reason?: string }[];
}

/** `leave` names the supplies the player turns down, so that others fit. */
export function battleReport(state: RunState, leave: readonly string[] = []): BattleReport {
  const { ship, battle, dumped } = battleStage(state);
  if (!battle.outcome) throw new Rejected("The battle isn't over");
  const rewards: Enemy["rewards"] = battle.outcome === "won" ? battle.enemy.rewards : { credits: 0, fuel: 0 };
  const supplies = { ...state, droneUnits: battle.droneUnits, fuel: battle.fuel, ammo: battle.ammo };
  // What doesn't fit is lost. Fuel is loaded first, then ammo, then trade goods.
  let hold: Hold = supplies;
  const room = (kind: "fuel" | "ammo" | "other", units: number, size = 1) =>
    Math.min(units, Math.floor(cargoRoom(ship, hold, kind) / size));
  // A Salvage arm adds to what a win pays.
  const salvage = effectsOf(ship).flatMap((effect) =>
    currentNode(state).kind !== "boss" && battle.outcome === "won" && effect.kind === "salvage" ? [effect] : [],
  );
  const salvaged = salvage.reduce((sum, effect) => sum + effect.credits, 0);
  const offeredFuel = salvage.reduce((sum, effect) => sum + effect.fuel, rewards.fuel);
  const offeredAmmo = rewards.ammo ?? 0;
  const wanted = (what: string, units: number) => (leave.includes(what) ? 0 : units);
  const fuel = room("fuel", wanted("fuel", offeredFuel));
  hold = { ...hold, fuel: hold.fuel + fuel };
  const ammo = room("ammo", wanted("ammo", offeredAmmo), ammoSize(ship));
  hold = { ...hold, ammo: hold.ammo + ammo };
  const offered = (rewards.goods ?? []).map(({ good, units }) => ({ good, units: wanted(good.id, units) }));
  const bounty = battle.outcome === "won" && state.bounty?.enemyId === battle.enemy.id ? state.bounty.credits : 0;
  const goods = offered.map(({ good, units }) => {
    const loaded = room("other", units, good.size);
    hold = { ...hold, goods: [...hold.goods, { good, units: loaded }] };
    return { good, units: loaded };
  });
  const left = battle.outcome === "won" ? battleStage(state).offer : undefined;
  const carried = { consumables: state.consumables, droneUnits: battle.droneUnits, fuel: hold.fuel, ammo: hold.ammo, goods: mergeGoods(state, goods) };
  return {
    ...(left && {
      offer: left.map((prize) => ({ prize, reason: whyNotTake({ ...ship, hull: battle.hull }, carried, prize) })),
    }),
    hullLost: ship.hull - Math.max(0, battle.hull),
    fuelBurnt: state.fuel - battle.fuel - (dumped?.fuel ?? 0),
    ammoUsed: state.ammo - battle.ammo - (dumped?.ammo ?? 0),
    credits: rewards.credits + bounty + salvaged,
    bounty,
    fuel,
    fuelLeftBehind: wanted("fuel", offeredFuel) - fuel,
    ammo,
    ammoLeftBehind: wanted("ammo", offeredAmmo) - ammo,
    offered: [
      { what: "fuel", name: "fuel", units: offeredFuel },
      { what: "ammo", name: "ammo", units: offeredAmmo },
      ...(rewards.goods ?? []).map(({ good, units }) => ({ what: good.id, name: good.name.toLowerCase(), units })),
    ].filter(({ units }) => units > 0),
    goods: goods.filter(({ units }) => units > 0),
    goodsLeftBehind: offered
      .map(({ good, units }, index) => ({ good, units: units - goods[index]!.units }))
      .filter(({ units }) => units > 0),
  };
}

function mergeGoods(state: RunState, won: Hold["goods"]): Hold["goods"] {
  return won.reduce((hold, { good, units }) => changeGoods({ ...state, goods: hold }, good, units), state.goods);
}

/** The ship with a prize aboard. A module waits off the grid until the next stop. */
function withPrize(ship: Ship, prize: Prize): Ship {
  const taken = prize.kind === "module" ? addModule(ship, prize.module) : addItem(ship, prize.item);
  return { ...taken, hull: ship.hull + maxHull(taken) - maxHull(ship) };
}

/** Why a prize can't be taken, or nothing when it can. */
function whyNotTake(ship: Ship, hold: Hold, prize: Prize): string | undefined {
  const after = withPrize(ship, prize);
  if (after.hull <= 0) return "Your hull couldn't take it";
  return cargoUsed(after, hold) > cargoCapacity(after) ? "No cargo room for it" : undefined;
}

/** Takes the damage, the supplies used and any rewards back into the run. */
function leaveBattle(config: RunConfig, state: RunState, take?: number, leave?: readonly string[]): RunState {
  const { ship, battle } = battleStage(state);
  const { credits, fuel, ammo, goods, bounty, offer } = battleReport(state, leave);
  const boss = currentNode(state).kind === "boss";
  const act = state.act ?? 1;
  const next = config.laterActs?.[act - 1];
  if (boss && (!next || battle.outcome !== "won")) throw new Rejected("The run is over");
  if (battle.outcome === "lost") throw new Rejected("Your ship was destroyed. The run is over");
  let after: Ship = { ...ship, hull: battle.hull };
  if (take !== undefined) {
    const chosen = offer?.[take];
    if (!chosen) throw new Rejected("That isn't on offer");
    if (chosen.reason) throw new Rejected(chosen.reason);
    after = withPrize(after, chosen.prize);
  }
  const result: RunState = {
    ...state,
    credits: state.credits + credits,
    bounty: bounty > 0 ? undefined : state.bounty,
    fuel: battle.fuel + fuel,
    ammo: battle.ammo + ammo,
    droneUnits: battle.droneUnits,
    goods: mergeGoods(state, goods),
    stage: { name: "travel", ship: after },
  };
  return boss ? completeAct(config, result, after) : result;
}

function completeAct(config: RunConfig, result: RunState, after: Ship): RunState {
  const act = result.act ?? 1;
  const next = config.laterActs?.[act - 1];
  if (!next) return { ...result, stage: { name: "victory", ship: after } };
  const rng = new Rng(result.rngState);
  const map = generateMap(config.map, rng);
  populateMap(next, config.map, map, rng);
  const start = Object.values(map).find(node => node.kind === "start")!;
  const stage = dockAfterBoss(config.port, after, rng);
  return { ...result, act: act + 1, map, currentNodeId: start.id, stage, rngState: rng.state };

}

function dumpAfterBattle(state: RunState, what: string, units: number): RunState {
  const stage = battleStage(state);
  const { battle, dumped = { fuel: 0, ammo: 0 } } = stage;
  if (currentNode(state).kind === "boss") throw new Rejected("The run is over");
  if (battle.outcome !== "won") throw new Rejected("Cargo can be thrown away after a win");
  const after = dumpCargo({ ...state, droneUnits: battle.droneUnits, fuel: battle.fuel, ammo: battle.ammo }, what, units);
  return {
    ...state,
    goods: after.goods,
    consumables: after.consumables,
    stage: {
      ...stage,
      battle: { ...battle, droneUnits: after.droneUnits, fuel: after.fuel, ammo: after.ammo },
      dumped: { fuel: dumped.fuel + battle.fuel - after.fuel, ammo: dumped.ammo + battle.ammo - after.ammo },
    },
  };
}

/** What the node does on arrival. */
function arrive(config: RunConfig, state: RunState, ship: Ship): RunState {
  const { kind, lane } = currentNode(state);
  if (kind === "boss" && (lane === "dealer" || lane === "smugglers")) {
    return { ...state, stage: { name: "station", lane, ship } };
  }
  if (kind === "boss") return startBattle(config, state, ship, config.boss);
  if (kind === "rest") return { ...state, stage: { name: "rest", ship } };
  if (kind === "battle") {
    const { encounter } = currentNode(state);
    const enemy = config.enemies.find((candidate) => candidate.id === encounter);
    if (!enemy) throw new Error(`Unknown enemy ${encounter}`);
    return startBattle(config, state, ship, enemy);
  }
  if (kind === "event") {
    const { encounter } = currentNode(state);
    if (!config.events.some((event) => event.id === encounter)) throw new Error(`Unknown event ${encounter}`);
    return { ...state, stage: { name: "event", ship, eventId: encounter! } };
  }
  if (kind !== "shop") return state;
  const rng = new Rng(state.rngState);
  const stage = openShop(config.port, ship, rng);
  return { ...state, rngState: rng.state, stage };
}

export const gatePrice = 40;

export function stationGuard(config: ActConfig, lane: "dealer" | "smugglers"): Enemy {
  const id = lane === "dealer" ? "wooden-frigate" : "pyre-carrier";
  const guard = config.enemies.find(enemy => enemy.id === id);
  if (!guard) throw new Error(`Missing station guard ${id}`);
  return guard;
}

export function stationWeapons(ship: Ship) {
  return [...ship.installed, ...ship.stowed].filter(m => m.module.type === "weapon");
}

function surrenderWeapons(ship: Ship, weapons: number[]): Ship {
  const keep = (m: { uid: number }) => !weapons.includes(m.uid);
  const after = { ...ship, installed: ship.installed.filter(keep), stowed: ship.stowed.filter(keep) };
  return { ...after, hull: ship.hull + maxHull(after) - maxHull(ship) };
}

export function stationRefusal(state: RunState, weapons: number[]): string | undefined {
  const { stage } = state;
  if (stage.name !== "station") return "This station is no longer available";
  if (stage.lane === "smugglers") {
    const missing = gatePrice - state.credits;
    return missing > 0 ? `You need ${missing} more credit${missing === 1 ? "" : "s"}` : undefined;
  }
  const guns = stationWeapons(stage.ship);
  if (guns.length < 3) return "You need two spare weapons";
  if (weapons.length !== 2 || new Set(weapons).size !== 2 || !weapons.every(uid => guns.some(g => g.uid === uid))) {
    return "Select two weapons to hand over";
  }
  if (!stage.ship.installed.some(m => m.module.type === "weapon" && !weapons.includes(m.uid))) {
    return "Keep one weapon installed";
  }
  if (surrenderWeapons(stage.ship, weapons).hull <= 0) return "Losing that hull bonus would destroy your ship";
}

function resolveStation(config: RunConfig, state: RunState, action: Extract<RunAction, { type: "fightStation" | "payStation" }>): RunState {
  const { stage } = state;
  if (stage.name !== "station") throw new Rejected("You are not at a station");
  const { ship, lane } = stage;
  if (action.type === "fightStation") {
    const guard = stationGuard(config, lane);
    return startBattle(config, state, ship, { ...guard, rewards: { credits: 0, fuel: 0 } });
  }
  const weapons = action.weapons ?? [];
  const refusal = stationRefusal(state, weapons);
  if (refusal) throw new Rejected(refusal);
  if (lane === "smugglers") return completeAct(config, { ...state, credits: state.credits - gatePrice }, ship);
  return completeAct(config, state, surrenderWeapons(ship, weapons));
}
