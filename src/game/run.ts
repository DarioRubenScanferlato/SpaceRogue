import { interviewOptions } from "./interview";
import type { Faction } from "./factions";
import { canCarry, carry, disembark, eventTerms } from "./encounters";
import type { Escort } from "./ally";
import { salvageMods, recycleNow } from "./salvage";
import {
  applyBattleAction,
  checkAllocation,
  openingSystems,
  powered,
  spareRate,
  opponents,
  useConsumable,
  stepBattle,
  stepSeconds,
  type BattleAction,
  type BattleEvent,
  type BattleState,
  type Enemy,
  type PowerSettings,
} from "./battle";
import { crateCells, eventFits, reshapes, tinkerWins } from "./deckEvents";
import { applyEventAction, battleSeed, startBattle, type EventAction, type EventStage, type GameEvent, type Prize } from "./event";
import { generateMap, paceEncounters, restDue, type MapConfig, type MapNode, type RunMap } from "./map";
import { alreadyOwned, addItem, cannotImprove, claimModule, offerable, upgradeTargets, applyPortAction, changeGoods, deliverCrates, dock, dockAfterBoss, draw, dumpCargo, openShop, stockShop, type Shop, removeItem, removePacked, type Bounty, type PortAction, type PortConfig, type PortStage } from "./port";
import { Rejected } from "./rejected";
import { applyRestAction, type RestAction, type RestConfig, type RestStage } from "./rest";
import { generateStarter, reserveCells } from "./starters";
import { addStarterItems } from "./starterItems";
import { Rng } from "./rng";
import {
  ammoSize,
  cargoOverflow,
  cargoRoom,
  effectsOf,
  jumpCost,
  maxHull,
  type CargoBay,
  type Item,
  type Hold,
  type Module,
  cargoPerModuleCell, cellsOf,
  type Reactor,
  type Consumable,
  type Ship,
  type Weapon, baseModule, canUpgrade, type OwnedModule } from "./ship";

export type NonEmpty<T> = readonly [T, ...T[]];

/** Each starting ship gets one module of each type, picked at random from these. */
export interface StartingModules {
  reactors: NonEmpty<Reactor>;
  weapons: NonEmpty<Weapon>;
  cargoBays: NonEmpty<CargoBay>;
  /** A hand-released starter. It takes an ordinary gun's place on some offers (D58). */
  plasma?: Weapon;
}

export type ActConfig = Pick<RunConfig, "enemies" | "events" | "boss" | "fightRatings" | "eliteRating">;

export interface RunConfig {
  spreadWeaponPower?: boolean;
  /** Who ordinary map enemies fly for (T273). */
  factions?: readonly Faction[];
  reservedDecks?: boolean;
  /** Each ship on offer brings one item from the shop's pool. */
  starterItems?: boolean;
  fightChoices?: boolean;
  transitionRepair?: number;
  laterActs?: readonly ActConfig[];
  startingFuel: number;
  startingCredits: number;
  startingModules: StartingModules;
  port: PortConfig;
  rest: RestConfig;
  /** An event node picks one of these. */
  events: NonEmpty<GameEvent>;
  /** Modules an encounter never gives away: those rarer than uncommon. */
  scarceModules?: readonly string[];
  /** The Legendary modules a rental clerk lends. */
  legendaryModules?: readonly string[];
  /** The Rare modules a sealed vault can hold. */
  vaultModules?: readonly string[];
  /** What a shipwright asks to have hauled (T296). */
  crate?: Module;
  /** The event a stowaway tinker's free upgrade is taken in. */
  tinkerWork?: GameEvent;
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
  marked?: Module;
  /** A ship mod an encounter left behind this fight. */
  stake?: Item;
  /** Set on a rescue: the ship that joins if it survives a win. */
  rescue?: Escort;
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
  completedFights?: { won: number; damage: number };
  jumpsSinceShop?: number;
  ammoVolleys?: number;
  /** Credits gained that haven't made up a whole point of repair yet. */
  repairCredit?: number;
  recycleDamage?: number;
  /** The player's last energy setting for each module, used to open the next fight. */
  power?: PowerSettings;
  seed: number;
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
  /** A rescued ship that flies with the player until the next act. */
  escort?: Escort;
  /** Something that happened on arrival, shown until the next jump. */
  news?: string;
  stage: Stage;
}

export type RunAction =
  | { type: "pickShip"; designId: string }
  | { type: "travel"; to: string }
  | { type: "planPower"; uid: number; energyPerSecond: number }
  | { type: "fightStation" }
  | { type: "payStation"; weapons?: number[] }
  | PortAction
  | RestAction
  | EventAction
  | { type: "useConsumable"; id: Consumable["id"]; good?: string; target?: string }
  | { type: "escape" }
  | BattleAction
  /** `take` is the place in the battle's offer of what the player takes. */
  | { type: "leaveBattle"; take?: number; leave?: readonly string[]; upgrade?: number };

export function createRun(config: RunConfig, seed: number): RunState {
  const rng = new Rng(seed);
  const map = generateMap(config.map, rng);
  const start = Object.values(map).find((node) => node.kind === "start");
  if (!start) throw new Error("The map has no start node");
  const { reactors, weapons, cargoBays, plasma } = config.startingModules;
  const targets = draw([rng.int(14, 16), rng.int(17, 20), rng.int(21, 24)], 3, rng);
  const offers: Ship[] = [];
  // Its own generator, so each seed keeps its ships. A starting gun is one row, so the shorter Spark fits.
  const swap = new Rng(seed ^ 0x245);
  for (const target of targets) {
    const modules = [rng.pick(reactors), rng.pick(weapons), rng.pick(cargoBays)];
    let ship = generateStarter(rng, modules, target, offers);
    if (plasma && swap.next() < 1 / (weapons.length + 1)) {
      ship = { ...ship, installed: ship.installed.map(m => m.module.type === "weapon" ? { ...m, module: plasma } : m) };
    }
    offers.push(config.reservedDecks ? reserveCells(ship) : ship);
  }
  populateMap(config, config.map, map, rng);
  // A generator of their own, so everything else a seed decides is the same with or without them.
  const ships = config.starterItems ? addStarterItems(offers, config.port.items.filter(item => !item.rewardOnly), config.startingFuel, new Rng(rng.state ^ 0x5eed)) : offers;
  return {
    act: 1,
    seed,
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
    if (streak < 3 && !restDue(layout, step, step - streak - 1) && possible(step + 1, streak + 1, blocked)) return true;
    return step > 1 && streak > 0 && !blocked.has(step) && possible(step + 1, 0, blocked);
  };
  if (!possible(1, 0, new Set(selected.map(group => group[0]!.layer)))) {
    // Keep a feasible set as we add each elite. A route can use rests for all required stops.
    selected.length = 0;
    for (const group of draw(groups, groups.length, rng)) {
      if (possible(1, 0, new Set([...selected, group].map(g => g[0]!.layer)))) selected.push(group);
      if (selected.length === count) break;
    }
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
  const shops = new Rng(rng.state ^ 0x212);
  const eventLayers = new Set(Object.values(map).filter(n => n.kind === "event").map(n => n.layer));
  const deck: string[] = [];
  let layer = -1;
  let parallel: string[] = [];
  for (const node of Object.values(map)) {
    if (node.kind === "shop") node.shopSeed = shops.int(0, 0xffffffff);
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

/** Preview the next battle seed without advancing the run or inventing an enemy. */
export function openingPower(config: RunConfig, state: RunState) {
  const { stage } = state;
  if (stage.name === "pickShip" || stage.name === "victory" || (stage.name === "battle" && stage.battle.outcome !== "won")) {
    throw new Rejected("Cannot plan power here");
  }
  const seed = battleSeed(new Rng(state.rngState));
  return openingSystems(stage.ship, new Rng(seed), state, config.spreadWeaponPower);
}

/** Returns the state after the action. Throws Rejected if the action isn't allowed. */
export function applyAction(config: RunConfig, state: RunState, action: RunAction): RunState {
  return repairFromCredits(state, resolveAction(config, state, action));
}

/** The station's salvage welder turns money coming in into hull (T262). Selling counts, as the owner
 * asked, so this looks only at what an action left the player with, wherever it came from. */
function repairFromCredits(before: RunState, after: RunState): RunState {
  const { stage } = after;
  const gained = after.credits - before.credits;
  if (gained <= 0 || !("ship" in stage)) return after;
  const welder = effectsOf(stage.ship).find((effect) => effect.kind === "creditRepair");
  if (welder?.kind !== "creditRepair") return after;
  const total = (before.repairCredit ?? 0) + gained;
  const hull = Math.min(maxHull(stage.ship), stage.ship.hull + Math.floor(total / welder.per));
  return { ...after, repairCredit: total % welder.per, stage: { ...stage, ship: { ...stage.ship, hull } } };
}

function resolveAction(config: RunConfig, state: RunState, action: RunAction): RunState {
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
    case "planPower": {
      const plan = openingPower(config, state);
      const { uid, energyPerSecond } = action;
      const { user, reactor } = checkAllocation(plan, uid, energyPerSecond);
      const power = { ...state.power, [uid]: energyPerSecond };
      // When deliberately drawing on storage, keep the other active sliders where the player saw them.
      // Otherwise automatic settings would shrink to bring the total back under generation.
      if (energyPerSecond - user.allocation > spareRate(plan, reactor)) {
        for (const part of powered(plan)) {
          if (part.reactorUid === reactor.uid && part.allocation > 0) power[part.uid] ??= part.allocation;
        }
      }
      return { ...state, power };
    }
    case "target":
    case "allocate":
    case "overclock":
    case "release": {
      const stage = battleStage(state);
      const next = { ...state, stage: { ...stage, battle: applyBattleAction(stage.battle, action) } };
      // Only what the player sets is remembered, not what a fight does to it (T253).
      return action.type === "allocate" ? { ...next, power: { ...state.power, [action.uid]: action.energyPerSecond } } : next;
    }
    case "useConsumable": {
      const item = state.consumables?.find(c => c.id === action.id);
      if (!item) throw new Rejected("You do not have that consumable");
      let after = dumpCargo(state, item.id, 1);
      if (item.id === "patch-kit") {
        if (state.stage.name !== "travel") throw new Rejected("Use a Patch kit on the map");
        const { ship } = state.stage;
        if (ship.hull >= maxHull(ship)) throw new Rejected("Hull already full");
        const hull = Math.min(ship.hull + item.hull, maxHull(ship));
        return { ...after, stage: { ...state.stage, ship: { ...ship, hull } } };
      }
      const stage = battleStage(state);
      if (item.id === "exit-interview") {
        if (stage.marked) throw new Rejected("A module is already marked");
        const choice = interviewOptions(config, state).find(o => o.module.id === action.target);
        if (!choice) throw new Rejected("Select a recoverable enemy module");
        if (!choice.fits) throw new Rejected("Not enough cargo space for that module");
        return { ...after, stage: { ...stage, marked: choice.module, battle: useConsumable(stage.battle, item) } };
      }
      const sacrifice = item.id === "decoy-crate" ? state.goods.find(g => g.good.id === action.good && g.units > 0)?.good : undefined;
      const battle = useConsumable(stage.battle, item, sacrifice);
      if (sacrifice) after = { ...after, goods: changeGoods(after, sacrifice, -1) };
      // Pads with no Scrap left in the hold have nothing to work with.
      const pads = effectsOf(stage.ship).find((effect) => effect.kind === "pads");
      if (battle.pads && pads?.kind === "pads" && !after.goods.some((held) => held.good.id === pads.good.id)) delete battle.pads;
      return { ...after, stage: { ...stage, battle } };
    }
    case "escape": {
      const { battle, ship } = battleStage(state);
      if (escapeSecondsLeft(state) !== 0) throw new Rejected("Escape is unavailable or still charging");
      return recycleNow(ship, {
        ...state, completedFights: fightTotals(state), fuel: battle.fuel, ammo: battle.ammo, droneUnits: battle.droneUnits,
        credits: state.credits - (battle.bill?.charged ?? 0),
        ammoVolleys: battle.breech?.volleys,
        // Running from the rescue leaves the other ship to it.
        escort: battle.ally && battle.ally.hull <= 0 ? undefined : state.escort,
        stage: { name: "travel", ship: { ...afterFight(ship, battle), hull: battle.hull } },
      }, battle.damageTaken ?? 0);
    }
    case "leaveBattle":
      return leaveBattle(config, state, action.take, action.leave, action.upgrade);
    case "dumpItem":
    case "abandonModule":
    case "dump":
      // Cargo can also be thrown away on a fight's result, to make room for what it pays.
      return state.stage.name === "battle"
        ? dumpAfterBattle(state, action)
        : applyPortAction(state, config.port, action);
    case "choose":
    case "leaveEvent":
    case "recutCell":
    case "weld":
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

/** Use the same per-node roll as arrival, independent of intervening battles. */
export function manifests(config: PortConfig, state: RunState): Map<string, Shop> {
  const found = new Map<string, Shop>();
  if (state.stage.name !== "travel") return found;
  const { ship } = state.stage;
  const reader = effectsOf(ship).find(e => e.kind === "manifest");
  if (!reader) return found;
  let ahead = [currentNode(state)];
  for (let i = 0; i < reader.steps; i++) {
    ahead = ahead.flatMap(node => node.connections.map(edge => state.map[edge.to]!));
    for (const node of ahead) {
      if (node.kind === "shop" && node.shopSeed !== undefined && !found.has(node.id)) {
        found.set(node.id, stockShop(config, new Rng(node.shopSeed), ship));
      }
    }
  }
  return found;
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
  const moved = { ...state, currentNodeId: to, fuel, news: undefined, jumpsSinceShop: (state.jumpsSinceShop ?? 0) + 1 };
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
  return { state: { ...payForPads(state, stage, battle), stage: { ...stage, battle } }, events };
}

/** The Scrap the pads used leaves the hold as soon as they have used it. */
function payForPads(state: RunState, stage: BattleStage, battle: BattleState): RunState {
  if (!battle.padsSpent || stage.battle.padsSpent) return state;
  const pads = effectsOf(stage.ship).find((effect) => effect.kind === "pads");
  return pads?.kind === "pads" ? { ...state, goods: changeGoods(state, pads.good, -1) } : state;
}

/** What a gun learned in the fight stays with it. */
/** What a fight changes on the ship for good: kills, Scar tissue's growth and a switch that has gone off. */
function afterFight(ship: Ship, battle: BattleState): Ship {
  let after = withKills(ship, battle);
  if (battle.scarred) after = { ...after, buffs: [...after.buffs, { kind: "maxHull", amount: battle.scarred }] };
  if (battle.switched) {
    const used = (item: Item) => item.effects.some(effect => effect.kind === "deadMan");
    after = { ...after,
      spent: [...(after.spent ?? []), ...after.items.filter(({ item }) => used(item)).map(({ item }) => item.id)],
      items: after.items.filter(({ item }) => !used(item)) };
  }
  return after;
}

function withKills(ship: Ship, battle: BattleState): Ship {
  const made = new Map(battle.weapons.flatMap((weapon) => (weapon.kills ? [[weapon.uid, weapon.kills] as const] : [])));
  if (!made.size) return ship;
  return { ...ship, installed: ship.installed.map((owned) =>
    made.has(owned.uid) ? { ...owned, kills: (owned.kills ?? 0) + made.get(owned.uid)! } : owned) };
}

function battleStage(state: RunState): BattleStage {
  if (state.stage.name !== "battle") throw new Rejected("There is no battle");
  return state.stage;
}

/** What a finished battle cost and what it pays. */
export interface BattleReport {
  recovered?: Module;
  hullLost: number;
  repair?: number;
  bond?: number;
  recycleDamage?: number;
  fuelBurnt: number;
  ammoUsed: number;
  credits: number;
  /** The ship mod a fight was for, and whether there was room for it. */
  stake?: { item: Item; taken: boolean };
  /** The part of the credits a bounty paid. */
  bounty: number;
  /** Credits the enemy's faction took for hits on the hull (T273). */
  billed?: number;
  /** Maximum hull Scar tissue grew in the fight. */
  scarred?: number;
  /** A Dead man's switch saved the ship and is spent. */
  switched?: true;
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
  const { ship, battle, dumped, marked } = battleStage(state);
  if (!battle.outcome) throw new Rejected("The battle isn't over");
  const rewards: Enemy["rewards"] = battle.outcome === "won" ? battle.enemy.rewards : { credits: 0, fuel: 0 };
  const mods = salvageMods(state, ship, battle, currentNode(state).kind === "boss");
  const supplies = { ...state, droneUnits: battle.droneUnits, fuel: battle.fuel, ammo: battle.ammo };
  // Reserve space for the mark before optional loot. If the hold filled up
  // during the fight, keep the base credits instead.
  const recovered = battle.outcome === "won" && marked && offerable(ship, marked) &&
    (upgradeTargets(ship, marked).length > 0 ||
      cargoRoom(ship, supplies, "other") >= cellsOf(marked.shape).length * cargoPerModuleCell) ? marked : undefined;
  const kept = afterFight(ship, battle);
  const loadedShip = recovered ? claimModule(kept, recovered).ship : kept;
  // What doesn't fit is lost. Fuel is loaded first, then ammo, then trade goods.
  let hold: Hold = supplies;
  const room = (kind: "fuel" | "ammo" | "other", units: number, size = 1) =>
    Math.min(units, Math.floor(cargoRoom(loadedShip, hold, kind) / size));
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
  const offered = mods.goods.map(({ good, units }) => ({ good, units: wanted(good.id, units) }));
  const bounty = battle.outcome === "won" && state.bounty?.enemyId === battle.enemy.id ? state.bounty.credits : 0;
  const goods = offered.map(({ good, units }) => {
    const loaded = room("other", units, good.size);
    hold = { ...hold, goods: [...hold.goods, { good, units: loaded }] };
    return { good, units: loaded };
  });
  // With no base pay to give up, a marked module is taken in place of the choice.
  const left = battle.outcome === "won" && !(recovered && !battle.baseCredits) ? battleStage(state).offer : undefined;
  const { stake } = battleStage(state);
  const carried = { consumables: state.consumables, droneUnits: battle.droneUnits, fuel: hold.fuel, ammo: hold.ammo, goods: mergeGoods(state, goods) };
  return {
    ...(left && {
      offer: left.map((prize) => ({ prize, reason: whyNotTake({ ...loadedShip, hull: battle.hull + mods.repair }, carried, prize) })),
    }),
    hullLost: ship.hull - Math.max(0, battle.hull),
    ...(battle.scarred && { scarred: battle.scarred }),
    ...(battle.switched && { switched: true as const }),
    fuelBurnt: state.fuel - battle.fuel - (dumped?.fuel ?? 0),
    ammoUsed: state.ammo - battle.ammo - (dumped?.ammo ?? 0),
    ...(recovered && { recovered }),
    ...(stake && battle.outcome === "won" && { stake: { item: stake,
      taken: !alreadyOwned(loadedShip, stake) && canCarry(loadedShip, carried, [stake]) } }),
    credits: rewards.credits - (recovered ? battle.baseCredits : 0) + bounty + salvaged + mods.bond - mods.spent,
    ...(mods.bond && { bond: mods.bond }),
    ...(battle.bill?.charged && { billed: battle.bill.charged }),
    ...(mods.repair && { repair: mods.repair }),
    ...(mods.remainder !== undefined && { recycleDamage: mods.remainder }),
    bounty,
    fuel,
    fuelLeftBehind: wanted("fuel", offeredFuel) - fuel,
    ammo,
    ammoLeftBehind: wanted("ammo", offeredAmmo) - ammo,
    offered: [
      { what: "fuel", name: "fuel", units: offeredFuel },
      { what: "ammo", name: "ammo", units: offeredAmmo },
      ...mods.goods.map(({ good, units }) => ({ what: good.id, name: good.name.toLowerCase(), units })),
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
function withPrize(ship: Ship, prize: Prize, limit?: number, upgrade?: number): Ship {
  if (prize.kind === "repair") return { ...ship, hull: Math.min(maxHull(ship), ship.hull + prize.amount) };
  if (prize.kind !== "module" && prize.kind !== "item") return ship;
  const taken = prize.kind === "module" ? claimModule(ship, prize.module, limit, upgrade).ship : addItem(ship, prize.item);
  return { ...taken, hull: ship.hull + maxHull(taken) - maxHull(ship) };
}

/** Why a prize can't be taken, or nothing when it can. */
function whyNotTake(ship: Ship, hold: Hold, prize: Prize): string | undefined {
  if (prize.kind === "repair" && ship.hull >= maxHull(ship)) return "Hull already full";
  if (prize.kind === "ammo" || prize.kind === "fuel") {
    const size = prize.kind === "ammo" ? ammoSize(ship) : 1;
    return cargoRoom(ship, hold, prize.kind) < size * prize.amount ? "No cargo room for it" : undefined;
  }
  if (prize.kind === "credits") return;
  if (prize.kind === "item" && alreadyOwned(ship, prize.item)) return "Only one per ship";
  if (prize.kind === "module" && !offerable(ship, prize.module)) return cannotImprove;
  const after = withPrize(ship, prize);
  if (after.hull <= 0) return "Your hull couldn't take it";
  return cargoOverflow(after, hold) ? "No cargo room for it" : undefined;
}

/** Takes the damage, the supplies used and any rewards back into the run. */
function leaveBattle(config: RunConfig, state: RunState, take?: number, leave?: readonly string[], upgrade?: number): RunState {
  const { ship, battle } = battleStage(state);
  const { credits, fuel, ammo, goods, bounty, offer, repair, recycleDamage, recovered, stake, billed = 0 } = battleReport(state, leave);
  const escort = escortAfter(state, battle);
  const boss = currentNode(state).kind === "boss";
  const act = state.act ?? 1;
  const next = config.laterActs?.[act - 1];
  if (boss && (!next || battle.outcome !== "won")) throw new Rejected("The run is over");
  if (battle.outcome === "lost") throw new Rejected("Your ship was destroyed. The run is over");
  let after: Ship = { ...afterFight(ship, battle), hull: battle.hull + (repair ?? 0) };
  // The pick belongs to the chosen module, or to the recovered one when no module is chosen.
  const picksPrize = take !== undefined && offer?.[take]?.prize.kind === "module";
  const limit = config.port.maxUpgrades;
  if (recovered) after = claimModule(after, recovered, limit, picksPrize ? undefined : upgrade).ship;
  if (stake?.taken) after = carry(after, stake.item);
  let prize: Prize | undefined;
  if (take !== undefined) {
    const chosen = offer?.[take];
    if (!chosen) throw new Rejected("That isn't on offer");
    if (chosen.reason) throw new Rejected(chosen.reason);
    prize = chosen.prize;
    after = withPrize(after, prize, limit, picksPrize ? upgrade : undefined);
  }
  const result: RunState = {
    ...state,
    completedFights: fightTotals(state),
    escort,
    ...(escort && !state.escort && { news: `${escort.name} flies with you until the next act.` }),
    credits: state.credits + credits - billed + (prize?.kind === "credits" ? prize.amount : 0),
    ammoVolleys: battle.breech?.volleys,
    recycleDamage,
    bounty: bounty > 0 ? undefined : state.bounty,
    fuel: battle.fuel + fuel + (prize?.kind === "fuel" ? prize.amount : 0),
    ammo: battle.ammo + ammo + (prize?.kind === "ammo" ? prize.amount : 0),
    droneUnits: battle.droneUnits,
    goods: mergeGoods(state, goods),
    stage: { name: "travel", ship: after },
  };
  const tinkered = tinkering(config, result, after, battle.outcome === "won");
  if (boss) return completeAct(config, tinkered.state, tinkered.ship, tinkered.ready ? 1 : 0);
  if (!tinkered.ready) return tinkered.state;
  const terms = eventTerms(config, tinkered.state, tinkered.ship, config.tinkerWork!.id);
  return { ...tinkered.state, stage: { name: "event", ship: tinkered.ship, eventId: config.tinkerWork!.id, ...(terms && { terms }) } };
}

/** Counts a win towards the tinker's next upgrade, and says whether it is due. */
function tinkering(config: RunConfig, state: RunState, ship: Ship, won: boolean): { state: RunState; ship: Ship; ready: boolean } {
  if (!ship.tinker || !won) return { state, ship, ready: false };
  const wins = ship.tinker.wins + 1;
  // With nothing left to upgrade, the wins wait for something that can be.
  const ready = wins >= tinkerWins && !!config.tinkerWork && [...ship.installed, ...ship.stowed]
    .some((owned) => owned.loan === undefined && owned.upgrades < config.port.maxUpgrades && canUpgrade(baseModule(owned)));
  const after = { ...ship, tinker: { wins: ready ? 0 : wins } };
  return { state: { ...state, stage: { name: "travel", ship: after } }, ship: after, ready };
}

/** An escort that dies is gone. A rescued ship joins only after a win. */
function escortAfter(state: RunState, battle: BattleState): Escort | undefined {
  if (battle.ally && battle.ally.hull <= 0) return;
  const { rescue } = battleStage(state);
  return rescue && battle.outcome === "won" ? rescue : state.escort;
}

function completeAct(config: RunConfig, result: RunState, after: Ship, upgrades = 0): RunState {
  const act = result.act ?? 1;
  const next = config.laterActs?.[act - 1];
  if (!next) return { ...result, stage: { name: "victory", ship: after } };
  const rng = new Rng(result.rngState);
  const map = generateMap(config.map, rng);
  populateMap(next, config.map, map, rng);
  const start = Object.values(map).find(node => node.kind === "start")!;
  // Apply once after combat salvage or payment, before choosing the new act bonus.
  const missing = Math.max(0, maxHull(after) - after.hull);
  const repaired = Math.ceil(missing * (config.transitionRepair ?? 0));
  // The marked stop is behind the ship now.
  const { passenger, ...aboard } = after;
  // A crate hauled on the deck unfolds here. One left in the hold is simply collected.
  const crate = (m: { module: Module }) => m.module.id === config.crate?.id;
  const cells = aboard.installed.some(crate) ? crateCells : 0;
  // The rental clerk collects here what wasn't paid for.
  const gone = (m: OwnedModule) => crate(m) || m.loan !== undefined;
  const collected = [...aboard.installed, ...aboard.stowed].filter((m) => m.loan !== undefined);
  const cleared = { ...aboard, installed: aboard.installed.filter((m) => !gone(m)), stowed: aboard.stowed.filter((m) => !gone(m)) };
  const unladen = { ...cleared, hull: aboard.hull + maxHull(cleared) - maxHull(aboard) };
  const docked = dockAfterBoss(config.port, unladen, rng, repaired);
  // Owed at the port that follows, on top of the act reward.
  const stage = cells || upgrades ? { ...docked, gift: { cells, upgrades } } : docked;
  const news = [passenger && "Your passenger gets off at the port without paying.",
    collected.length && `The clerk collects the ${collected.map((m) => m.module.name).join(" and ")}.`,
    result.escort && `${result.escort.name} heads home.`].filter(Boolean).join(" ") || undefined;
  return { ...result, news, escort: undefined, act: act + 1, map, currentNodeId: start.id, stage, rngState: rng.state };

}

function dumpAfterBattle(state: RunState, action: Extract<PortAction, { type: "dump" | "dumpItem" | "abandonModule" }>): RunState {
  const stage = battleStage(state);
  const { battle, dumped = { fuel: 0, ammo: 0 } } = stage;
  if (currentNode(state).kind === "boss") throw new Rejected("The run is over");
  if (battle.outcome !== "won") throw new Rejected("Cargo can be thrown away after a win");
  if (action.type !== "dump") {
    const before = stage.ship;
    const after = action.type === "dumpItem"
      ? removeItem({ ...before, hull: battle.hull }, action.uid, {
        ...state, fuel: battle.fuel, ammo: battle.ammo, droneUnits: battle.droneUnits,
      }).after
      : removePacked(before, action.uid);
    // Keep the damage reported for this fight independent of subsequent inventory changes.
    const delta = maxHull(after) - maxHull(before);
    const ship = { ...after, hull: before.hull + delta };
    return { ...state, stage: { ...stage, ship, battle: { ...battle, hull: battle.hull + delta } } };
  }
  const after = dumpCargo({ ...state, droneUnits: battle.droneUnits, fuel: battle.fuel, ammo: battle.ammo }, action.what, action.units);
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
function arrive(config: RunConfig, from: RunState, aboard: Ship): RunState {
  const { state, ship } = disembark(config, from, aboard);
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
    return meetEvent(config, state, ship);
  }
  if (kind !== "shop") return state;
  const rng = new Rng(currentNode(state).shopSeed ?? state.rngState);
  const stage = openShop(config.port, ship, rng);
  const chit = effectsOf(ship).find(e => e.kind === "fuelChit");
  const credits = state.credits + (state.jumpsSinceShop ?? 0) * (chit?.credits ?? 0);
  return deliverCrates({ ...state, credits, jumpsSinceShop: 0, rngState: rng.state, stage });
}

/** An event that reshapes the deck gives way to another when the ship can't take it up. */
function meetEvent(config: RunConfig, state: RunState, ship: Ship): RunState {
  const { encounter } = currentNode(state);
  let event = config.events.find((candidate) => candidate.id === encounter);
  if (!event) throw new Error(`Unknown event ${encounter}`);
  let terms = eventTerms(config, state, ship, event.id);
  if (reshapes(event) && !eventFits(config, state, ship, event, terms)) {
    const others = config.events.filter((candidate) => !reshapes(candidate));
    event = new Rng(state.rngState ^ 0x296).pick([others[0]!, ...others.slice(1)]);
    terms = eventTerms(config, state, ship, event.id);
    // The map remembers what was met.
    state = { ...state, map: { ...state.map, [state.currentNodeId]: { ...currentNode(state), encounter: event.id } } };
  }
  return { ...state, stage: { name: "event", ship, eventId: event.id, ...(terms && { terms }) } };
}

export const gatePrice = 40;

export function stationGuard(config: ActConfig, lane: "dealer" | "smugglers"): Enemy {
  const id = lane === "dealer" ? "wooden-frigate" : "pyre-carrier";
  const guard = config.enemies.find(enemy => enemy.id === id);
  if (!guard) throw new Error(`Missing station guard ${id}`);
  return guard;
}

export function stationWeapons(ship: Ship) {
  // A borrowed gun isn't yours to hand over.
  return [...ship.installed, ...ship.stowed].filter(m => m.module.type === "weapon" && m.loan === undefined);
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

export function fightTotals(state: RunState) {
  const prior = state.completedFights ?? { won: 0, damage: 0 };
  if (state.stage.name !== "battle") return prior;
  const { outcome } = state.stage.battle;
  return {
    won: prior.won + Number(outcome === "won"),
    damage: opponents(state.stage.battle).reduce((sum, e) => sum + e.maxHull - Math.max(0, e.hull), prior.damage),
  };
}
