import { Rejected } from "./rejected";
import { Rng } from "./rng";
import type { RunState } from "./run";
import {
  ammoSize,
  canPlace,
  cargoCapacity,
  cargoUsed,
  maxHull,
  type Item,
  type Module,
  type OwnedModule,
  type Rotation,
  type Ship,
} from "./ship";

export interface PortConfig {
  modules: readonly Module[];
  items: readonly Item[];
  modulesOnOffer: number;
  itemsOnOffer: number;
  prices: { fuel: number; ammo: number; upgrade: number; reroll: number };
  discount: { chance: number; off: number };
  bonus: { choices: number; credits: number; maxHull: number };
}

export interface Offer<T> {
  goods: T;
  price: number;
  discounted: boolean;
  bought: boolean;
}

export interface Shop {
  modules: Offer<Module>[];
  items: Offer<Item>[];
}

export type Bonus =
  | { kind: "module"; module: Module }
  | { kind: "item"; item: Item }
  | { kind: "upgrade" }
  | { kind: "credits"; amount: number }
  | { kind: "maxHull"; amount: number };

/** Docked at the space port: first the free bonus, then the shop. */
export type PortStage =
  | { name: "bonus"; ship: Ship; shop: Shop; bonuses: Bonus[] }
  | { name: "port"; ship: Ship; shop: Shop; freeUpgrades: number };

export type PortAction =
  | { type: "takeBonus"; index: number }
  | { type: "buyModule"; index: number }
  | { type: "buyItem"; index: number }
  | { type: "sellModule"; uid: number }
  | { type: "sellItem"; uid: number }
  | { type: "placeModule"; uid: number; x: number; y: number; rotation: Rotation }
  | { type: "stowModule"; uid: number }
  | { type: "upgradeModule"; uid: number }
  | { type: "buySupplies"; resource: "fuel" | "ammo"; amount: number }
  | { type: "reroll" }
  | { type: "undock" };

export function sellPrice(goods: Module | Item): number {
  return Math.floor(goods.price / 2);
}

/** Ship and port stock on arrival, drawn with the run's generator. */
export function dock(config: PortConfig, ship: Ship, rng: Rng): PortStage {
  const shop = stockShop(config, rng);
  const bonuses = draw(["module", "item", "upgrade", "credits", "maxHull"] as const, config.bonus.choices, rng).map(
    (kind): Bonus => {
      switch (kind) {
        case "module":
          return { kind, module: drawOne(config.modules, rng) };
        case "item":
          return { kind, item: drawOne(config.items, rng) };
        case "upgrade":
          return { kind };
        case "credits":
          return { kind, amount: config.bonus.credits };
        case "maxHull":
          return { kind, amount: config.bonus.maxHull };
      }
    },
  );
  return { name: "bonus", ship, shop, bonuses };
}

export function applyPortAction(state: RunState, config: PortConfig, action: PortAction): RunState {
  const { stage } = state;
  if (action.type === "takeBonus") return takeBonus(state, action.index);
  if (stage.name !== "port") {
    throw new Rejected(stage.name === "bonus" ? "Take your free bonus first" : "You aren't docked at a port");
  }
  const { ship, shop } = stage;

  switch (action.type) {
    case "buyModule": {
      const offer = openOffer(shop.modules, action.index);
      const paid = pay(state, offer.price);
      return withShip(paid, addModule(ship, offer.goods), { shop: markBought(shop, "modules", action.index) });
    }
    case "buyItem": {
      const offer = openOffer(shop.items, action.index);
      const paid = pay(state, offer.price);
      return withShip(paid, addItem(ship, offer.goods), { shop: markBought(shop, "items", action.index) });
    }
    case "sellModule": {
      const owned = findModule(ship, action.uid);
      // Without this, a player could sell the only reactor and never be able to leave.
      const otherInstalled = ship.installed.some(
        (other) => other.module.type === "reactor" && other.uid !== owned.uid,
      );
      if (owned.module.type === "reactor" && !otherInstalled) {
        throw new Rejected("Install another reactor before you sell this one");
      }
      return withShip(
        { ...state, credits: state.credits + sellPrice(owned.module) },
        removeModule(ship, action.uid),
      );
    }
    case "sellItem": {
      const owned = ship.items.find((candidate) => candidate.uid === action.uid);
      if (!owned) throw new Rejected("You don't own that item");
      return withShip(
        { ...state, credits: state.credits + sellPrice(owned.item) },
        { ...ship, items: ship.items.filter((candidate) => candidate !== owned) },
      );
    }
    case "placeModule":
      return withShip(state, placeModule(ship, action));
    case "stowModule": {
      const installed = ship.installed.find((candidate) => candidate.uid === action.uid);
      if (!installed) throw new Rejected("That module isn't on the grid");
      const { uid, module, upgraded } = installed;
      return withShip(state, {
        ...removeModule(ship, uid),
        stowed: [...ship.stowed, { uid, module, upgraded }],
      });
    }
    case "upgradeModule": {
      if (findModule(ship, action.uid).upgraded) throw new Rejected("That module is already upgraded");
      const free = stage.freeUpgrades > 0;
      const paid = free ? state : pay(state, config.prices.upgrade);
      const upgrade = <T extends OwnedModule>(owned: T): T =>
        owned.uid === action.uid ? { ...owned, upgraded: true } : owned;
      return withShip(
        paid,
        { ...ship, installed: ship.installed.map(upgrade), stowed: ship.stowed.map(upgrade) },
        { freeUpgrades: free ? stage.freeUpgrades - 1 : 0 },
      );
    }
    case "buySupplies": {
      const { resource, amount } = action;
      if (!Number.isInteger(amount) || amount < 1) throw new Rejected("Buy a whole number of units");
      const space = amount * (resource === "ammo" ? ammoSize(ship) : 1);
      if (cargoUsed(ship, state.fuel, state.ammo) + space > cargoCapacity(ship)) {
        throw new Rejected(`Not enough cargo space for ${amount} ${resource}`);
      }
      const paid = pay(state, amount * config.prices[resource]);
      return { ...paid, [resource]: paid[resource] + amount };
    }
    case "reroll": {
      const rng = new Rng(state.rngState);
      const restocked = stockShop(config, rng);
      const paid = pay(state, config.prices.reroll);
      return { ...paid, rngState: rng.state, stage: { ...stage, shop: restocked } };
    }
    case "undock": {
      if (!ship.installed.some(({ module }) => module.type === "reactor")) {
        throw new Rejected("Install a reactor before you leave");
      }
      if (ship.stowed.length > 0) throw new Rejected("Install or sell every removed module before you leave");
      if (stage.freeUpgrades > 0) throw new Rejected("Use your free upgrade before you leave");
      return { ...state, stage: { name: "travel", ship } };
    }
  }
}

function takeBonus(state: RunState, index: number): RunState {
  const { stage } = state;
  if (stage.name !== "bonus") throw new Rejected("There is no bonus to take");
  const bonus = stage.bonuses[index];
  if (!bonus) throw new Rejected("That bonus isn't on offer");
  const docked: RunState = {
    ...state,
    stage: { name: "port", ship: stage.ship, shop: stage.shop, freeUpgrades: bonus.kind === "upgrade" ? 1 : 0 },
  };
  switch (bonus.kind) {
    case "module":
      return withShip(docked, addModule(stage.ship, bonus.module));
    case "item":
      return withShip(docked, addItem(stage.ship, bonus.item));
    case "upgrade":
      return docked;
    case "credits":
      return { ...docked, credits: docked.credits + bonus.amount };
    case "maxHull":
      return withShip(docked, {
        ...stage.ship,
        buffs: [...stage.ship.buffs, { kind: "maxHull", amount: bonus.amount }],
      });
  }
}

/**
 * Puts a changed ship into the docked state. Hull moves with maximum hull. A change that
 * would leave cargo with nowhere to go, or no hull, is rejected.
 */
function withShip(state: RunState, ship: Ship, stageChanges: { shop?: Shop; freeUpgrades?: number } = {}): RunState {
  const { stage } = state;
  if (stage.name !== "port") throw new Rejected("You aren't docked at a port");
  if (cargoUsed(ship, state.fuel, state.ammo) > cargoCapacity(ship)) {
    throw new Rejected("Your fuel and ammo wouldn't fit in the cargo bays");
  }
  const hull = stage.ship.hull + maxHull(ship) - maxHull(stage.ship);
  if (hull <= 0) throw new Rejected("Your hull couldn't take it");
  return { ...state, stage: { ...stage, ...stageChanges, ship: { ...ship, hull } } };
}

function placeModule(ship: Ship, { uid, x, y, rotation }: { uid: number; x: number; y: number; rotation: Rotation }): Ship {
  const { module, upgraded } = findModule(ship, uid);
  const otherReactor = ship.installed.some((other) => other.module.type === "reactor" && other.uid !== uid);
  if (module.type === "reactor" && otherReactor) {
    throw new Rejected("Remove the installed reactor first. A ship runs one reactor");
  }
  if (!canPlace(ship, uid, module, x, y, rotation)) throw new Rejected(`${module.name} doesn't fit there`);
  const placed = { uid, module, upgraded, x, y, rotation };
  return {
    ...ship,
    installed: ship.installed.some((other) => other.uid === uid)
      ? ship.installed.map((other) => (other.uid === uid ? placed : other))
      : [...ship.installed, placed],
    stowed: ship.stowed.filter((other) => other.uid !== uid),
  };
}

function findModule(ship: Ship, uid: number): OwnedModule {
  const owned = [...ship.installed, ...ship.stowed].find((candidate) => candidate.uid === uid);
  if (!owned) throw new Rejected("You don't own that module");
  return owned;
}

function addModule(ship: Ship, module: Module): Ship {
  return {
    ...ship,
    stowed: [...ship.stowed, { uid: ship.nextUid, module, upgraded: false }],
    nextUid: ship.nextUid + 1,
  };
}

function addItem(ship: Ship, item: Item): Ship {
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

function stockShop(config: PortConfig, rng: Rng): Shop {
  const offer = <T extends { price: number }>(goods: T): Offer<T> => {
    const discounted = rng.next() < config.discount.chance;
    const price = discounted ? Math.floor(goods.price * (1 - config.discount.off)) : goods.price;
    return { goods, price, discounted, bought: false };
  };
  return {
    modules: draw(config.modules, config.modulesOnOffer, rng).map(offer),
    items: draw(config.items, config.itemsOnOffer, rng).map(offer),
  };
}

/** Up to `count` different entries, in random order. */
function draw<T>(pool: readonly T[], count: number, rng: Rng): T[] {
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
