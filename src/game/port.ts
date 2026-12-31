import { Rejected } from "./rejected";
import { Rng } from "./rng";
import type { RunState } from "./run";
import { heldPart, takePart, typeOf } from "./parts";
import { attachPods, podFit } from "./refit";
import {
  ammoSize,
  droneUnitSize,
  canPlace,
  canRearrange,
  cargoPerModuleCell,
  firstPlacement,
  type Hold,
  cargoRoom,
  cargoOverflow,
  effectsOf,
  openCargo,
  cellsAt, cellsOf,
  extendGrid,
  extensionSpots,
  maxHull,
  needsReactor,
  type Consumable,
  type Item,
  type Module,
  type OwnedModule,
  type Perk,
  type Rotation,
  type Ship,
  type Supply,
  type TradeGood,
  type Weapon,
  baseModule,
  canUpgrade,
  swapSpots,
  type InstalledModule,
  type Position,
  vowedOut,
} from "./ship";

export interface PortConfig {
  stationModules: readonly Module[];
  /** Station upgrades offered beside the station modules (T262). */
  perks?: readonly Perk[];
  consumables?: readonly Consumable[];
  modules: readonly Module[];
  items: readonly Item[];
  tradeGoods: readonly TradeGood[];
  /** How many times one module can be upgraded. */
  maxUpgrades: number;
  modulesOnOffer: number;
  itemsOnOffer: number;
  prices: { repair?: number; droneUnits?: number; fuel: number; ammo: number; upgrade: number; reroll: number };
  discount: { chance: number; off: number };
  bonus: {
    choices: number;
    credits: number;
    maxHull: number;
    cells: number;
    /** How often the grid extension arrives as a component the ship grows itself. */
    refitChance: number;
    goods: { good: TradeGood; units: number };
    fuel: number;
    bounty: number;
    /** Blueprints use this up. */
    scrap: TradeGood;
    /** How often the third bonus is one of the two that change the starting gun instead (T270). */
    special?: { chance: number; heirloom: Weapon };
  };
}

export interface Offer<T> {
  goods: T;
  price: number;
  discounted: boolean;
  bought: boolean;
}

/** A trade good at one shop. */
export interface GoodOffer {
  good: TradeGood;
  opening: Supply;
  /** Units bought minus units sold at this shop. */
  net: number;
  supply: Supply;
  /** What the shop charges for a unit. */
  price: number;
  /** What the shop gives for a unit. */
  pays: number;
  /** Units left to buy, for a good the shop has only a few of. */
  stock?: number;
}

export interface Shop {
  modules: Offer<Module>[];
  items: Offer<Item>[];
  supply?: Consumable;
  goods: GoodOffer[];
}

export type Bonus =
  | { kind: "module"; module: Module; edge?: boolean }
  /** A lasting upgrade to the ship, offered where the station modules are. */
  | { kind: "perk"; perk: Perk }
  | { kind: "item"; item: Item }
  | { kind: "upgrade"; count?: number }
  | { kind: "credits"; amount: number }
  | { kind: "maxHull"; amount: number }
  /** Cells to add to the grid: placed by the player before leaving, or grown on the hull. */
  | { kind: "gridExtension"; cells: number; refit?: boolean }
  | { kind: "goods"; good: TradeGood; units: number }
  | { kind: "fuel"; amount: number }
  | { kind: "blueprint"; module: Module }
  /** The starting gun hits twice as hard, on a hull a third weaker. */
  | { kind: "glassGunner" }
  /** Paid for winning a fight against that enemy. */
  | { kind: "bounty"; enemyId: string; name: string; credits: number };

/** A bounty taken and not yet paid. */
export interface Bounty {
  enemyId: string;
  name: string;
  credits: number;
}

/** A blueprint takes this much Scrap for each cell of the module it builds. */
const scrapPerCell = 4;

export const blueprintCost = (module: Module): number => cellsOf(module.shape).length * scrapPerCell;

/**
 * Docked at the space port, first for the free bonus and then the shop, or at a shop on
 * the map, which has no bonus.
 */
export type PortStage =
  | { name: "bonus"; ship: Ship; shop: Shop; bonuses: Bonus[]; repaired?: number;
      /** Deck cells and free upgrades owed from the last act (T296). */
      gift?: { cells: number; upgrades: number } }
  | {
      name: "port";
      deliveryPaid?: number;
      ship: Ship;
      shop: Shop;
      freeUpgrades: number;
      freeCells: number;
      /** Trade goods bought during this visit, by id, that the player may still hold. */
      traded?: boolean;
      bought: Partial<Record<string, number>>;
    };

export type PortAction =
  | { type: "takeBonus"; index: number; upgrade?: number }
  | { type: "skipActReward" }
  | { type: "buyRepair"; amount: number }
  | { type: "buyModule"; index: number; upgrade?: number }
  | { type: "buyConsumable"; id: Consumable["id"] }
  | { type: "sellItem"; uid: number }
  | { type: "buyItem"; index: number }
  | { type: "sellModule"; uid: number }
  | { type: "placeModule"; uid: number; x: number; y: number; rotation: Rotation }
  | { type: "stowModule"; uid: number }
  /** Two installed modules trade places (T279). */
  | { type: "swapModules"; uid: number; other: number }
  /** Plugs an installed module into a reactor. */
  | { type: "assignReactor"; uid: number; reactorUid: number }
  /** Leaves a removed module behind, for nothing. */
  | { type: "abandonModule"; uid: number }
  | { type: "upgradeModule"; uid: number }
  | { type: "buySupplies"; resource: "fuel" | "ammo" | "droneUnits"; amount: number }
  | { type: "buyGood"; id: string; units: number }
  | { type: "sellGood"; id: string; units: number }
  /** Throws cargo away. `what` is "fuel", "ammo" or a trade good's id. */
  | { type: "dump"; what: string; units: number }
  /** Throws an item away, for nothing. */
  | { type: "dumpItem"; uid: number }
  | { type: "reroll" }
  /** Adds a free cell from the grid extension bonus. */
  | { type: "extendGrid"; x: number; y: number }
  /** Pays for a borrowed module, at any shop. */
  | { type: "keepLoan"; uid: number }
  /** Turns Scrap into the blueprint's module. */
  | { type: "build"; uid: number; upgrade?: number }
  | { type: "undock" };

export function sellPrice(goods: Module | Item): number {
  return Math.floor(goods.price / 2);
}

/** What the ship gets for one unit of a good carried into a shop that pays `pays`. */
export function salePrice(ship: Ship, pays: number): number {
  return effectsOf(ship).reduce((sum, effect) => sum + (effect.kind === "tradePrice" ? effect.amount : 0), pays);
}

/** An enemy a bounty can name. */
type Target = { id: string; name: string };

/** Every route into a new act offers ship parts: one each of up to three types, never one the ship
 * has (D61, D64). */
export function dockAfterBoss(config: PortConfig, ship: Ship, rng: Rng, repaired: number): PortStage {
  const shop = stockShop(config, rng, ship);
  const modules = config.stationModules.filter(module => !vowedOut(ship, undefined, module))
    .map(module => ({ kind: "module" as const, module, edge: true }));
  const perks = (config.perks ?? []).map(perk => ({ kind: "perk" as const, perk }));
  const parts = [...modules, ...perks].filter(part => {
    const id = "perk" in part ? part.perk.id : part.module.id;
    return heldPart(ship, typeOf(part), config.stationModules)?.id !== id;
  });
  // Forked, so the draw moves nothing later in the run.
  const rolls = new Rng(rng.state ^ 0x262);
  const bonuses: Bonus[] = draw([...new Set(parts.map(typeOf))], config.bonus.choices, rolls)
    .map(type => drawOne(parts.filter(part => typeOf(part) === type), rolls));
  return { name: "bonus", ship: { ...ship, hull: ship.hull + repaired }, repaired, shop, bonuses };
}

/** Ship and port stock on arrival, drawn with the run's generator. */
export function dock(config: PortConfig, ship: Ship, rng: Rng, bountyTargets: readonly Target[]): PortStage {
  const shop = stockShop(config, rng, ship);
  const kinds = [
    "module", "item", "upgrade", "credits", "maxHull",
    "gridExtension", "goods", "fuel", "blueprint", "bounty",
  ] as const;
  const availableItems = config.items.filter(item => !item.rewardOnly && !alreadyOwned(ship, item));
  const eligible = kinds.filter(kind => kind !== "item" || availableItems.length > 0);
  const usableModule = () => {
    const [module] = usable([drawOne(config.modules, rng)], config.modules, ship, config.maxUpgrades, rng.state);
    if (!module) throw new Error("Nothing left to offer at the port");
    return module;
  };
  const bonuses = draw(eligible, config.bonus.choices, rng).map(
    (kind): Bonus => {
      switch (kind) {
        case "module":
          return { kind, module: usableModule() };
        case "item":
          return { kind, item: drawOne(availableItems, rng) };
        case "upgrade":
          return { kind };
        case "credits":
          return { kind, amount: config.bonus.credits };
        case "maxHull":
          return { kind, amount: config.bonus.maxHull };
        case "gridExtension": {
          // Its own generator, so the rest of the port rolls as it would without the refit.
          const refit = new Rng(rng.state ^ 0x258).next() < config.bonus.refitChance && !!podFit(ship, config.bonus.cells);
          return { kind, cells: config.bonus.cells, ...(refit && { refit }) };
        }
        case "goods":
          return { kind, ...config.bonus.goods };
        case "fuel":
          return { kind, amount: config.bonus.fuel };
        case "blueprint":
          return { kind, module: usableModule() };
        case "bounty": {
          const target = drawOne(bountyTargets, rng);
          return { kind, enemyId: target.id, name: target.name, credits: config.bonus.bounty };
        }
      }
    },
  );
  // Its own generator, so the port rolls as it did for every other bonus.
  const extra = new Rng(rng.state ^ 0x270);
  const { special } = config.bonus;
  if (special && extra.next() < special.chance) {
    const gunner = ship.installed.some(m => m.module.type === "weapon") && extra.next() < 0.5;
    bonuses[bonuses.length - 1] = gunner ? { kind: "glassGunner" } : { kind: "module", module: special.heirloom };
  }
  return { name: "bonus", ship, shop, bonuses };
}

/** Settle once on entering a shop, including the port between acts. */
export function deliverCrates(state: RunState): RunState {
  const { stage } = state;
  if (stage.name !== "port" || !stage.ship.delivery) return state;
  const { delivery, ...ship } = stage.ship;
  return { ...state, credits: state.credits + delivery.payout, stage: { ...stage, ship, deliveryPaid: delivery.payout } };
}

/** Arriving at a shop on the map. */
export function openShop(config: PortConfig, ship: Ship, rng: Rng): PortStage {
  return { name: "port", ship, shop: stockShop(config, rng, ship), freeUpgrades: 0, freeCells: 0, bought: {} };
}

export function purchaseDestination(ship: Ship, hold: Hold, module: Module) {
  // Callers upgrade first, so a copy that gets this far would only sit beside the one owned.
  if (!offerable(ship, module)) return { kind: "blocked", reason: cannotImprove } as const;
  const spot = firstPlacement(ship, module);
  if (spot) return { kind: "grid", spot } as const;
  const space = cellsOf(module.shape).length * cargoPerModuleCell;
  if (cargoRoom(ship, hold, "other") >= space) return { kind: "cargo", space } as const;
  const reason = vowedOut(ship, undefined, module) ? "Your vow allows one weapon, and there is no cargo room."
    : canRearrange(ship, module)
    ? "This module doesn't fit the current arrangement."
    : "No space on the grid or in cargo.";
  return { kind: "blocked", reason } as const;
}

export function removePacked(ship: Ship, uid: number): Ship {
  const packed = ship.stowed.find(candidate => candidate.uid === uid);
  if (!packed) throw new Rejected("Remove a module from the grid before you leave it behind");
  keepAReactor(ship, packed);
  keepWhatIsBound(ship, packed);
  return removeModule(ship, uid);
}

/** The caller applies the change in maximum hull to the current hull exactly once. */
export function removeItem(ship: Ship, uid: number, hold: Hold) {
  const owned = ship.items.find(candidate => candidate.uid === uid);
  if (!owned) throw new Rejected("You don't own that ship mod");
  const after = { ...ship, items: ship.items.filter(candidate => candidate !== owned) };
  if (ship.hull + maxHull(after) - maxHull(ship) <= 0) throw new Rejected("Your hull would not survive without it");
  // D01 allows an overloaded deck while rearranging. Never make that overload worse.
  if (cargoOverflow(after, hold) > cargoOverflow(ship, hold)) throw new Rejected("Make cargo room before removing this mod");
  return { after, item: owned.item };
}

export function applyPortAction(state: RunState, config: PortConfig, action: PortAction): RunState {
  const result = transact(state, config, action);
  if (state.stage.name !== "port" || result.stage.name !== "port") return result;
  const traded = action.type.startsWith("buy") || action.type.startsWith("sell");
  return traded ? { ...result, stage: { ...result.stage, traded: true } } : result;
}

function transact(state: RunState, config: PortConfig, action: PortAction): RunState {
  const { stage } = state;
  if (action.type === "skipActReward") {
    if (stage.name !== "bonus" || (state.act ?? 1) === 1) throw new Rejected("No act reward to skip");
    const { cells = 0, upgrades = 0 } = stage.gift ?? {};
    return deliverCrates({ ...state, stage: { name: "port", shop: stage.shop, ship: stage.ship, freeCells: cells, freeUpgrades: upgrades, bought: {} } });
  }
  if (action.type === "takeBonus") return deliverCrates(takeBonus(state, config, action.index, action.upgrade));
  // Cargo and items can be thrown away on the way too (D48).
  const dropping = action.type === "dump" || action.type === "dumpItem" || action.type === "abandonModule";
  if (stage.name === "bonus" && !dropping) throw new Rejected("Take your free bonus first");
  if (stage.name !== "port" && stage.name !== "rest" && !(dropping &&
    (stage.name === "travel" || stage.name === "event" || stage.name === "bonus" || stage.name === "station"))) {
    throw new Rejected("You aren't docked");
  }
  const { ship } = stage;

  // Modules can be rearranged and cargo thrown away anywhere you stop.
  switch (action.type) {
    case "placeModule":
      return withShip(state, placeModule(ship, action));
    case "swapModules":
      return withShip(state, swapModules(ship, action.uid, action.other));
    case "stowModule": {
      const installed = ship.installed.find((candidate) => candidate.uid === action.uid);
      if (!installed) throw new Rejected("That module isn't on the grid");
      if (ship.vow === installed.uid) throw new Rejected("Your vow keeps that gun fitted");
      const { x, y, rotation, reactorUid, ...packed } = installed;
      return withShip(state, { ...removeModule(ship, installed.uid), stowed: [...ship.stowed, packed] });
    }
    case "assignReactor": {
      const module = ship.installed.find((candidate) => candidate.uid === action.uid);
      if (!module || !needsReactor(module.module)) throw new Rejected("That module takes no energy");
      const reactor = ship.installed.find((candidate) => candidate.uid === action.reactorUid);
      if (reactor?.module.type !== "reactor") throw new Rejected("That isn't an installed reactor");
      const installed = ship.installed.map((other) =>
        other === module ? { ...other, reactorUid: action.reactorUid } : other,
      );
      return withShip(state, { ...ship, installed });
    }
    case "dump":
      return dumpCargo(state, action.what, action.units);
    case "abandonModule":
      return withShip(state, removePacked(ship, action.uid));
    case "dumpItem":
      if (stage.name === "port") throw new Rejected("Sell ship mods while in a shop");
      return withShip(state, removeItem(ship, action.uid, state).after);
    case "undock":
      return leave(state, config);
  }
  if (stage.name !== "port") throw new Rejected("There is no shop here");
  const { shop } = stage;

  switch (action.type) {
    case "buyModule": {
      const offer = openOffer(shop.modules, action.index);
      const paid = pay(state, offer.price);
      if (action.upgrade !== undefined || upgradeTargets(ship, offer.goods, config.maxUpgrades).length) {
        const after = claimModule(ship, offer.goods, config.maxUpgrades, action.upgrade).ship;
        return withShip(paid, after, { shop: markBought(shop, "modules", action.index) });
      }
      const destination = purchaseDestination(ship, state, offer.goods);
      if (destination.kind === "blocked") throw new Rejected(destination.reason);
      const bought = addModule(ship, offer.goods);
      const after = destination.kind === "grid"
        ? placeModule(bought, { uid: ship.nextUid, ...destination.spot })
        : bought;
      return withShip(paid, after, { shop: markBought(shop, "modules", action.index) });
    }
    case "buyConsumable": {
      const item = config.consumables?.find(c => c.id === action.id);
      if (!item || shop.supply?.id !== action.id) throw new Rejected("This shop does not sell that consumable");
      if (item.size > cargoRoom(ship, state, "other")) throw new Rejected("Not enough cargo space");
      return { ...pay(state, item.price), consumables: [...(state.consumables ?? []), item] };
    }
    case "sellItem": {
      const { after, item } = removeItem(ship, action.uid, state);
      return withShip({ ...state, credits: state.credits + sellPrice(item) }, after);
    }
    case "buyItem": {
      const offer = openOffer(shop.items, action.index);
      const paid = pay(state, offer.price);
      return sold(withShip(paid, claimItem(ship, offer.goods, state), { shop: markBought(shop, "items", action.index) }));
    }
    case "sellModule": {
      const owned = findModule(ship, action.uid);
      keepAReactor(ship, owned);
      keepWhatIsBound(ship, owned);
      return sold(withShip({ ...state, credits: state.credits + sellPrice(owned.module) }, removeModule(ship, action.uid)));
    }
    case "keepLoan": {
      const owned = findModule(ship, action.uid);
      if (owned.loan === undefined) throw new Rejected("That module is already yours");
      const keep = <T extends OwnedModule>(m: T): T => {
        if (m.uid !== action.uid) return m;
        const { loan, ...bought } = m;
        return bought as T;
      };
      return withShip(pay(state, owned.loan), { ...ship, installed: ship.installed.map(keep), stowed: ship.stowed.map(keep) });
    }
    case "extendGrid": {
      if (stage.freeCells < 1) throw new Rejected("You have no cells to add");
      return withShip(state, extendGrid(ship, action.x, action.y), { freeCells: stage.freeCells - 1 });
    }
    case "build": {
      const blueprint = ship.blueprints.find((candidate) => candidate.uid === action.uid);
      if (!blueprint) throw new Rejected("You don't have that blueprint");
      const { scrap } = config.bonus;
      const cost = blueprintCost(blueprint.module);
      const held = state.goods.find(({ good }) => good.id === scrap.id)?.units ?? 0;
      if (held < cost) throw new Rejected(`It takes ${cost} ${scrap.name}, and you have ${held}`);
      const used = { ...state, goods: changeGoods(state, scrap, -cost) };
      const blueprints = ship.blueprints.filter((candidate) => candidate !== blueprint);
      return withShip(used, claimModule({ ...ship, blueprints }, blueprint.module, config.maxUpgrades, action.upgrade).ship);
    }
    case "upgradeModule": {
      const refitted = upgradeShip(ship, action.uid, config.maxUpgrades);
      const free = stage.freeUpgrades > 0;
      const paid = free ? state : pay(state, config.prices.upgrade);
      return { ...paid, stage: { ...stage, ship: refitted, freeUpgrades: free ? stage.freeUpgrades - 1 : 0 } };
    }
    case "buyRepair": {
      requireUnits(action.amount);
      if (!config.prices.repair) throw new Rejected("No repair service here");
      if (ship.hull + action.amount > maxHull(ship)) throw new Rejected("Repair exceeds maximum hull");
      const paid = pay(state, action.amount * config.prices.repair);
      return { ...paid, stage: { ...stage, ship: { ...ship, hull: ship.hull + action.amount } } };
    }
    case "buySupplies": {
      const { resource, amount } = action;
      requireUnits(amount);
      if (resource === "droneUnits") {
        if (config.prices.droneUnits === undefined) throw new Rejected("This shop has no drone units");
        if (amount * droneUnitSize > cargoRoom(ship, state, "other")) throw new Rejected("Not enough cargo space for drone units");
        const paid = pay(state, amount * config.prices.droneUnits);
        return { ...paid, droneUnits: (paid.droneUnits ?? 0) + amount };
      }
      const space = amount * (resource === "ammo" ? ammoSize(ship) : 1);
      if (space > cargoRoom(ship, state, resource)) {
        throw new Rejected(`Not enough cargo space for ${amount} ${resource}`);
      }
      const paid = pay(state, amount * config.prices[resource]);
      return { ...paid, [resource]: paid[resource] + amount };
    }
    case "reroll": {
      const rng = new Rng(state.rngState);
      const restocked = stockShop(config, rng, ship);
      const paid = pay(state, config.prices.reroll);
      // Trade goods are the shop's own: only what is for sale on the Outfit tab is re-rolled.
      return { ...paid, rngState: rng.state, stage: { ...stage, shop: { ...restocked, goods: shop.goods } } };
    }
    case "buyGood": {
      const { id, units } = action;
      requireUnits(units);
      const offer = shop.goods.find((candidate) => candidate.good.id === id);
      if (!offer) throw new Rejected("This shop doesn't trade that");
      if (offer.stock !== undefined && units > offer.stock) throw new Rejected(`The shop has ${offer.stock} to sell`);
      if (units * offer.good.size > cargoRoom(ship, state, "other")) {
        throw new Rejected(`Not enough cargo space for ${units} ${offer.good.name}`);
      }
      const { total, next } = trade(offer, units);
      const paid = pay(state, total);
      return {
        ...paid,
        goods: changeGoods(state, offer.good, units),
        stage: {
          ...stage,
          shop: { ...shop, goods: shop.goods.map(g => g === offer ? next : g) },
          bought: { ...stage.bought, [id]: (stage.bought[id] ?? 0) + units },
        },
      };
    }
    case "sellGood": {
      const { id, units } = action;
      requireUnits(units);
      const offer = shop.goods.find((candidate) => candidate.good.id === id);
      if (!offer) throw new Rejected("This shop doesn't trade that");
      const goods = changeGoods(state, offer.good, -units);
      // A shop pays the extra only for goods carried in, so buying and selling in one place earns nothing.
      // Those are sold first.
      const held = state.goods.find(({ good }) => good.id === id)?.units ?? 0;
      const { total, next } = trade(offer, -units);
      const bought = stage.bought[id] ?? 0;
      const carried = Math.min(units, Math.max(0, held - bought));
      return {
        ...state,
        credits: state.credits + total + carried * salePrice(ship, 0),
        goods,
        stage: {
          ...stage,
          shop: { ...shop, goods: shop.goods.map(g => g === offer ? next : g) },
          bought: { ...stage.bought, [id]: Math.max(0, bought - (units - carried)) },
        },
      };
    }
  }
}

/** Leaving a port, shop or rest stop. Everything a change broke has to be put right first. */
function leave(state: RunState, config: PortConfig): RunState {
  const { stage } = state;
  if (stage.name !== "port" && stage.name !== "rest") throw new Rejected("You aren't docked");
  const { ship } = stage;
  if (!ship.installed.some(({ module }) => module.type === "reactor")) {
    throw new Rejected("Install a reactor before you leave");
  }
  const { used, size } = openCargo(ship, state);
  if (used > size) {
    throw new Rejected(`Your cargo is ${used} of ${size}. Make room before you leave`);
  }
  if (ship.hull <= 0) throw new Rejected("Your hull couldn't take it. Undo the change before you leave");
  if (stage.name === "port" && stage.freeUpgrades > 0 &&
      [...ship.installed, ...ship.stowed].some(m => m.upgrades < config.maxUpgrades && canUpgrade(baseModule(m)))) {
    throw new Rejected("Use your free upgrade before you leave");
  }
  if (stage.name === "port" && stage.freeCells > 0 && extensionSpots(ship).length > 0) {
    throw new Rejected("Add your new cells before you leave");
  }
  const clean = stage.name === "port" && !stage.traded && state.map[state.currentNodeId]?.kind === "shop";
  const rebate = clean ? effectsOf(ship).find(e => e.kind === "cleanShop") : undefined;
  return { ...state, credits: state.credits + (rebate?.credits ?? 0), stage: { name: "travel", ship } };
}

export function dumpCargo(state: RunState, what: string, units: number): RunState {
  requireUnits(units);
  if (state.consumables?.some(c => c.id === what)) {
    let remaining = units;
    const consumables = state.consumables.filter(c => {
      if (c.id !== what || !remaining) return true;
      remaining--;
      return false;
    });
    if (remaining) throw new Rejected("Not enough consumables");
    return { ...state, consumables };
  }
  if (what === "droneUnits") {
    const held = state.droneUnits ?? 0;
    if (units > held) throw new Rejected("Not enough drone units");
    return { ...state, droneUnits: held - units };
  }
  if (what === "fuel" || what === "ammo") {
    if (units > state[what]) throw new Rejected(`You only have ${state[what]} ${what}`);
    return { ...state, [what]: state[what] - units };
  }
  const held = state.goods.find(({ good }) => good.id === what);
  if (!held) throw new Rejected("You aren't carrying that");
  return { ...state, goods: changeGoods(state, held.good, -units) };
}

function requireUnits(units: number): void {
  if (!Number.isInteger(units) || units < 1) throw new Rejected("Choose a whole number of units");
}

/** The cargo's goods with `units` more, or fewer, of one of them. */
export function changeGoods(state: RunState, good: TradeGood, units: number): RunState["goods"] {
  const held = state.goods.find((entry) => entry.good.id === good.id)?.units ?? 0;
  const total = held + units;
  if (total < 0) throw new Rejected(`You only have ${held} ${good.name}`);
  const others = state.goods.filter((entry) => entry.good.id !== good.id);
  return total === 0 ? others : [...others, { good, units: total }];
}

/** A sale can't be taken back, so it may not leave the ship without hull. */
function sold(state: RunState): RunState {
  if (state.stage.name === "port" && state.stage.ship.hull <= 0) throw new Rejected("Your hull couldn't take it");
  return state;
}

function takeBonus(state: RunState, config: PortConfig, index: number, upgrade?: number): RunState {
  const { stage } = state;
  const limit = config.maxUpgrades;
  if (stage.name !== "bonus") throw new Rejected("There is no bonus to take");
  const bonus = stage.bonuses[index];
  if (!bonus) throw new Rejected("That bonus isn't on offer");
  const docked: RunState = {
    ...state,
    stage: {
      name: "port",
      ship: stage.ship,
      shop: stage.shop,
      freeUpgrades: (bonus.kind === "upgrade" ? bonus.count ?? 1 : 0) + (stage.gift?.upgrades ?? 0),
      freeCells: (bonus.kind === "gridExtension" && !bonus.refit ? bonus.cells : 0) + (stage.gift?.cells ?? 0),
      bought: {},
    },
  };
  switch (bonus.kind) {
    case "module":
      if (bonus.edge) return withShip(docked, takePart(stage.ship, bonus, state, config.stationModules));
      return withShip(docked, claimModule(stage.ship, bonus.module, limit, upgrade).ship);
    case "perk":
      return withShip(docked, takePart(stage.ship, bonus, state, config.stationModules));
    case "item":
      return sold(withShip(docked, claimItem(stage.ship, bonus.item, state)));
    case "upgrade":
      return docked;
    case "credits":
      return { ...docked, credits: docked.credits + bonus.amount };
    case "maxHull":
      return withShip(docked, {
        ...stage.ship,
        buffs: [...stage.ship.buffs, { kind: "maxHull", amount: bonus.amount }],
      });
    case "glassGunner": {
      const gun = stage.ship.installed.find(m => m.module.type === "weapon");
      if (!gun) throw new Rejected("There is no gun to overcharge");
      return withShip(docked, {
        ...stage.ship,
        installed: stage.ship.installed.map(m => m.uid === gun.uid ? { ...m, doubled: true } : m),
        buffs: [...stage.ship.buffs, { kind: "maxHull", amount: -Math.floor(maxHull(stage.ship) / 3) }],
      });
    }
    case "gridExtension":
      return bonus.refit ? withShip(docked, attachPods(stage.ship, bonus.cells)) : docked;
    case "goods":
      return { ...docked, goods: changeGoods(docked, bonus.good, bonus.units) };
    case "fuel": {
      const room = cargoRoom(stage.ship, state, "fuel");
      return { ...docked, fuel: docked.fuel + Math.min(bonus.amount, room) };
    }
    case "blueprint": {
      const { ship } = stage;
      const blueprints = [...ship.blueprints, { uid: ship.nextUid, module: bonus.module }];
      return withShip(docked, { ...ship, blueprints, nextUid: ship.nextUid + 1 });
    }
    case "bounty":
      return { ...docked, bounty: { enemyId: bonus.enemyId, name: bonus.name, credits: bonus.credits } };
  }
}

/**
 * Puts a changed ship into the docked state. Hull moves with maximum hull. A change may
 * leave too little cargo space or hull, which has to be put right before leaving.
 */
function withShip(
  state: RunState,
  ship: Ship,
  stageChanges: { shop?: Shop; freeUpgrades?: number; freeCells?: number } = {},
): RunState {
  const { stage } = state;
  if (stage.name !== "port" && stage.name !== "rest" && stage.name !== "travel" && stage.name !== "event" && stage.name !== "bonus" && stage.name !== "station") {
    throw new Rejected("You aren't docked");
  }
  const hull = stage.ship.hull + maxHull(ship) - maxHull(stage.ship);
  return { ...state, stage: { ...stage, ...stageChanges, ship: { ...ship, hull } } };
}

export function placeModule(ship: Ship, { uid, x, y, rotation }: { uid: number; x: number; y: number; rotation: Rotation }): Ship {
  const owned = findModule(ship, uid);
  const { module } = owned;
  if (!canPlace(ship, uid, module, x, y, rotation)) {
    const cells = cellsAt(module, x, y, rotation);
    const conflict = ship.design.reserved?.find(rule => rule.type !== module.type &&
      cells.some(c => c.x === rule.x && c.y === rule.y));
    if (conflict) throw new Rejected(conflict.type === "weapon" ? "W cells only accept weapons." : "T cells only accept thrusters.");
    if (vowedOut(ship, uid, module)) throw new Rejected("Your vow allows one weapon");
    throw new Rejected(`${module.name} doesn't fit there`);
  }
  // Kills, grafts and the like go where the module goes.
  const placed = { ...owned, x, y, rotation };
  return {
    ...ship,
    installed: ship.installed.some((other) => other.uid === uid)
      ? ship.installed.map((other) => (other.uid === uid ? placed : other))
      : [...ship.installed, placed],
    stowed: ship.stowed.filter((other) => other.uid !== uid),
  };
}

/**
 * Two installed modules trade places (T279). Each takes a spot that covers some of the other's old cells,
 * turned or spread into free cells where the shapes differ. Upgrades, reactors and power settings stay.
 */
export function swapModules(ship: Ship, uid: number, other: number): Ship {
  if (uid === other) throw new Rejected("Choose another module to swap with");
  const first = ship.installed.find((m) => m.uid === uid);
  const second = ship.installed.find((m) => m.uid === other);
  if (!first || !second) throw new Rejected("That module isn't on the grid");
  const spots = swapSpots(ship, first, second);
  if (!spots) {
    // Say so when it is only the marked cells that stand in the way.
    const { reserved, ...open } = ship.design;
    const conflict = reserved && swapSpots({ ...ship, design: open }, first, second);
    const rule = conflict && reserved.find((r) => [[first, conflict[0]], [second, conflict[1]]].some(([part, spot]) =>
      (part as InstalledModule).module.type !== r.type &&
      cellsAt((part as InstalledModule).module, (spot as Position).x, (spot as Position).y, (spot as Position).rotation).some((c) => c.x === r.x && c.y === r.y)));
    if (rule) throw new Rejected(rule.type === "weapon" ? "W cells only accept weapons." : "T cells only accept thrusters.");
    throw new Rejected(`${first.module.name} and ${second.module.name} can't trade places: not enough room`);
  }
  const moved = new Map([[uid, spots[0]], [other, spots[1]]]);
  return { ...ship, installed: ship.installed.map((m) => ({ ...m, ...moved.get(m.uid) })) };
}

/** A borrowed module isn't yours to get rid of, and a vowed gun stays with you. */
function keepWhatIsBound(ship: Ship, owned: OwnedModule): void {
  if (owned.loan !== undefined) throw new Rejected("It is on loan. Pay for it first");
  if (ship.vow === owned.uid) throw new Rejected("Your vow keeps that gun fitted");
}

/** Without this, a player could give up the only reactor and never be able to leave. */
function keepAReactor(ship: Ship, leaving: OwnedModule): void {
  const another = [...ship.installed, ...ship.stowed].some(
    (other) => other.module.type === "reactor" && other.uid !== leaving.uid,
  );
  if (leaving.module.type === "reactor" && !another) {
    throw new Rejected("Get another reactor before you give this one up");
  }
}

/** Owned copies that another copy of `module` would upgrade, instead of being added. */
export function upgradeTargets(ship: Ship, module: Module, limit = Infinity): OwnedModule[] {
  return [...ship.installed, ...ship.stowed]
    .filter((owned) => owned.module.id === module.id && owned.loan === undefined && owned.upgrades < limit && canUpgrade(baseModule(owned)))
    .sort((a, b) => a.uid - b.uid);
}

export const cannotImprove = "You have one, and it can't be upgraded";

/** A copy of an owned module is only worth anything while it would upgrade one (T221). */
export function offerable(ship: Ship, module: Module, limit = Infinity): boolean {
  return ![...ship.installed, ...ship.stowed].some((owned) => owned.module.id === module.id)
    || upgradeTargets(ship, module, limit).length > 0;
}

/**
 * Swaps anything drawn that the ship can't use for something it can, or drops it when the pool has nothing left.
 * The swap rolls its own generator from `seed`, so nothing else in the run rolls differently.
 */
export function usable(drawn: Module[], pool: readonly Module[], ship: Ship, limit: number, seed: number): Module[] {
  const rng = new Rng(seed ^ 0x221);
  const spare = pool.filter((module) => offerable(ship, module, limit) && !drawn.some(({ id }) => id === module.id));
  return drawn.flatMap((module) => offerable(ship, module, limit) ? [module]
    : spare.length ? spare.splice(rng.int(0, spare.length - 1), 1) : []);
}

/**
 * Takes a module aboard. A copy of one the ship owns upgrades it where it is, `pick` choosing
 * between several. A copy that can't upgrade anything is refused.
 */
export function claimModule(ship: Ship, module: Module, limit = Infinity, pick?: number): { ship: Ship; upgraded?: number } {
  const targets = upgradeTargets(ship, module, limit);
  if (pick !== undefined && !targets.some((owned) => owned.uid === pick)) {
    throw new Rejected(`That isn't a ${module.name} you can upgrade`);
  }
  const uid = pick ?? targets[0]?.uid;
  if (uid === undefined && !offerable(ship, module, limit)) throw new Rejected(cannotImprove);
  return uid === undefined ? { ship: addModule(ship, module) } : { ship: upgradeShip(ship, uid, limit), upgraded: uid };
}

/** Paid refits and free grants use the same rules. The caller handles credits or event costs. */
export function upgradeShip(ship: Ship, uid: number, limit: number): Ship {
  const owned = findModule(ship, uid);
  if (owned.loan !== undefined) throw new Rejected("It is on loan. Pay for it first");
  if (owned.upgrades >= limit) throw new Rejected(`That module has all ${limit} upgrades`);
  if (!canUpgrade(baseModule(owned))) throw new Rejected(`There is nothing to upgrade on a ${owned.module.name}`);
  const improve = <T extends OwnedModule>(m: T): T => m.uid === uid ? { ...m, upgrades: m.upgrades + 1 } : m;
  const after = { ...ship, installed: ship.installed.map(improve), stowed: ship.stowed.map(improve) };
  return { ...after, hull: ship.hull + maxHull(after) - maxHull(ship) };
}

function findModule(ship: Ship, uid: number): OwnedModule {
  const owned = [...ship.installed, ...ship.stowed].find((candidate) => candidate.uid === uid);
  if (!owned) throw new Rejected("You don't own that module");
  return owned;
}

export function addModule(ship: Ship, module: Module): Ship {
  return {
    ...ship,
    stowed: [...ship.stowed, { uid: ship.nextUid, module, upgrades: 0 }],
    nextUid: ship.nextUid + 1,
  };
}

export function alreadyOwned(ship: Ship, item: Item): boolean {
  return !!ship.spent?.includes(item.id) || (!!item.unique && ship.items.some(owned => owned.item.id === item.id));
}

function claimItem(ship: Ship, item: Item, hold: Hold): Ship {
  const after = addItem(ship, item);
  if (cargoOverflow(after, hold)) throw new Rejected("No cargo room");
  return after;
}

export function addItem(ship: Ship, item: Item): Ship {
  if (alreadyOwned(ship, item)) throw new Rejected("Only one per ship");
  return { ...ship, items: [...ship.items, { uid: ship.nextUid, item }], nextUid: ship.nextUid + 1 };
}

function removeModule(ship: Ship, uid: number): Ship {
  return {
    ...ship,
    installed: ship.installed.filter((other) => other.uid !== uid),
    stowed: ship.stowed.filter((other) => other.uid !== uid),
  };
}

function openOffer<T>(offers: Offer<T>[], index: number): Offer<T> {
  const offer = offers[index];
  if (!offer) throw new Rejected("That isn't on offer");
  if (offer.bought) throw new Rejected("Already bought");
  return offer;
}

function markBought(shop: Shop, shelf: keyof Shop, index: number): Shop {
  const mark = <T>(offers: Offer<T>[]) =>
    offers.map((offer, at) => (at === index ? { ...offer, bought: true } : offer));
  return shelf === "modules" ? { ...shop, modules: mark(shop.modules) } : { ...shop, items: mark(shop.items) };
}

function pay(state: RunState, price: number): RunState {
  if (price > state.credits) throw new Rejected(`Costs ${price} credits, you have ${state.credits}`);
  return { ...state, credits: state.credits - price };
}

const supplies: readonly Supply[] = ["plentiful", "normal", "short"];

/** A reverse trade crosses the same price step in reverse, paying the spread.
 * Otherwise buying the fifth unit and immediately selling it could earn credits.
 */
export function marketOffer(good: TradeGood, opening: Supply, net = 0): GoodOffer {
  const tier = (balance: number) => {
    if (good.stock !== undefined) return opening;
    const index = supplies.indexOf(opening) + Math.trunc(balance / 5);
    return supplies[Math.max(0, Math.min(index, supplies.length - 1))]!;
  };
  return {
    good, opening, net, supply: tier(net),
    price: good.prices[tier(net < 0 ? net + 1 : net)].charges,
    pays: good.prices[tier(net > 0 ? net - 1 : net)].pays,
    stock: good.stock === undefined ? undefined : good.stock - net,
  };
}

function trade(offer: GoodOffer, change: number) {
  const step = Math.sign(change);
  let total = 0;
  let next = offer;
  for (let i = 0; i < Math.abs(change); i++) {
    total += step > 0 ? next.price : next.pays;
    next = marketOffer(offer.good, offer.opening, next.net + step);
  }
  return { total, next };
}

export function stockShop(config: PortConfig, rng: Rng, ship: Ship): Shop {
  const offer = <T extends { price: number }>(goods: T): Offer<T> => {
    const discounted = rng.next() < config.discount.chance;
    const price = discounted ? Math.floor(goods.price * (1 - config.discount.off)) : goods.price;
    return { goods, price, discounted, bought: false };
  };
  // Fork the stock roll so existing offers, starting bonuses and routes stay reproducible.
  const roll = new Rng(rng.state ^ 0x177);
  const supply = config.consumables?.length && roll.next() < 0.5 ? drawOne(config.consumables, roll) : undefined;
  return {
    ...(supply && { supply }),
    modules: usable(draw(config.modules, config.modulesOnOffer, rng), config.modules, ship, config.maxUpgrades, rng.state).map(offer),
    items: draw(config.items.filter(item => !item.rewardOnly), config.itemsOnOffer, rng).map(offer),
    goods: config.tradeGoods.map((good) => {
      const supply = supplies[rng.int(0, supplies.length - 1)]!;
      return marketOffer(good, supply);
    }),
  };
}

/** Up to `count` different entries, in random order. */
export function draw<T>(pool: readonly T[], count: number, rng: Rng): T[] {
  const left = [...pool];
  const drawn: T[] = [];
  while (drawn.length < count && left.length > 0) {
    drawn.push(...left.splice(rng.int(0, left.length - 1), 1));
  }
  return drawn;
}

function drawOne<T>(pool: readonly T[], rng: Rng): T {
  const [entry] = draw(pool, 1, rng);
  if (entry === undefined) throw new Error("Nothing to draw from");
  return entry;
}
