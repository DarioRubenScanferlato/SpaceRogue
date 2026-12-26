import { insideKeel, pressureHull, type Deck } from "./hull";
import { Rejected } from "./rejected";

/** Rows of a grid or module shape, top to bottom. `#` is a cell, `.` is empty. */
export type Shape = readonly string[];

export interface Cell {
  x: number;
  y: number;
}

/** Quarter turns clockwise. */
export type Rotation = 0 | 1 | 2 | 3;

/** A passive change to the ship's numbers, from an item, a bonus or a module. */
export type Effect =
  | { kind: "maxHull"; amount: number }
  | { kind: "cargo"; amount: number }
  /** Added to the fuel cost of every jump. A jump never costs less than 1. */
  | { kind: "jumpCost"; amount: number }
  | { kind: "largeReactor"; cells: number; amount: number }
  | { kind: "plating"; amount: number }
  | { kind: "licence"; hull: number; credits: number }
  | { kind: "precharge" }
  | { kind: "energyCap"; amount: number }
  | { kind: "startingEnergy"; amount: number }
  /** Multiplies the seconds a reactor runs on 1 fuel. */
  | { kind: "fuelBurn"; secondsFactor: number }
  | { kind: "energyWeapons"; cooldownFactor: number; energyPerShot: number }
  | { kind: "kineticWeapons"; damage: number; ammoSize: number }
  /** Added to every shield module's cap. */
  | { kind: "shieldCapacity"; amount: number }
  /** Maximum hull for each installed module of at least `cells` cells, up to `max`. */
  | { kind: "largeHull"; amount: number; cells: number; max: number }
  /** Paid after each battle won. */
  | { kind: "salvage"; credits: number; fuel: number }
  /** Added to the overheat of every weapon that burns. */
  | { kind: "overheatStacks"; amount: number }
  /** Added to what a shop pays for each unit of trade goods. */
  | { kind: "tradePrice"; amount: number }
  /** Each weapon deals extra damage on every so-many-th shot. */
  | { kind: "rhythm"; every: number; damage: number }
  /** Once a battle, at a third of the hull or less, fills the reactors and burns this much fuel. */
  | { kind: "vent"; fuel: number }
  /** Your weapon shots deal more to an enemy that has Slow, Stun or Brownout. */
  | { kind: "hampered"; damage: number }
  /** The map shows what waits at nodes up to this many jumps ahead. */
  | { kind: "scan"; steps: number };

interface ModuleBase {
  id: string;
  name: string;
  shape: Shape;
  /** Shop price. Selling pays half. */
  price: number;
}

export interface Reactor extends ModuleBase {
  type: "reactor";
  energyPerSecond: number;
  /** Stored energy stops growing here, and the reactor stops burning fuel. */
  energyCap: number;
  /** Energy at the start of every battle. */
  startingEnergy: number;
  /** The reactor burns 1 fuel every this many seconds of combat while it produces energy. */
  secondsPerFuel: number;
}

/** Extra behaviour of a weapon. */
export type WeaponTrait =
  | { kind: "extraShotAtFullEnergy" }
  | { kind: "bonusBelowHalfHull"; damage: number }
  /** Extra damage while the target has no shield points when the shot lands. */
  | { kind: "bonusNoShields"; damage: number }
  /** One more damage for each shield point the ship holds, up to `max`. */
  | { kind: "bonusPerShieldPoint"; max: number }
  /** Extra damage for each overheat stack on the target, up to `max`. */
  | { kind: "bonusPerOverheat"; damage: number; max: number }
  /** Double damage to shield points. Emptying them stops them restoring for a while. */
  | { kind: "breaker"; pauseSeconds: number }
  | { kind: "ramp"; step: number; max: number };

export interface ModuleEffect {
  target: "random" | "all" | { name: string };
  seconds: number;
}

export interface Brownout {
  reduction: number;
  seconds: number;
}

export interface Weapon extends ModuleBase {
  brownout?: Brownout;
  slow?: ModuleEffect;
  stun?: ModuleEffect;
  vulnerableSeconds?: number;
  weakSeconds?: number;
  type: "weapon";
  damage: number;
  shots: number;
  cooldownSeconds: number;
  /** Energy per volley. */
  energyPerShot: number;
  /** Ammo per volley. */
  ammoPerShot: number;
  /** Overheat stacks a shot adds. */
  overheat?: number;
  /** Its shots skip shields. */
  piercing?: boolean;
  trait?: WeaponTrait;
}

export interface Shield extends ModuleBase {
  type: "shield";
  /** Shield points it holds. Each shield keeps its own, and they take hits in the order installed. */
  capacity: number;
  /** Seconds to restore one point when fully powered. */
  restoreSeconds: number;
  energyPerPoint: number;
  /** How its points come back, when not by paying energy over time. */
  restores?: "never" | "atStoreCap" | "onFuel";
  /** Points it gains once a battle, for energy, when the hull first falls below half. */
  emergency?: { points: number; energy: number };
  /** Damage the attacker takes when this shield alone stops a whole shot. */
  mirror?: number;
  /** A faster mode built in, at this cost: 1 hull for every `hullEvery` points it restores. */
  overclock?: { restoreSeconds: number; energyPerPoint: number; hullEvery: number };
  /** Seconds of Weak it gives the attacker when it absorbs damage. */
  weakens?: number;
  /** Energy its reactor gets back for each damage it stops. */
  siphon?: number;
  /** Piercing shots don't skip it, and breaker shots deal it normal damage. */
  hardened?: boolean;
  /** Added to its cap for each other shield module installed. */
  perOtherShield?: number;
}

export interface CargoBay extends ModuleBase {
  type: "cargoBay";
  capacity: number;
  /** The one thing that can go in it. Anything can when absent. */
  holds?: "fuel" | "ammo";
  /** Kinetic weapons charge faster while the ship holds at least this much ammo. */
  feed?: { ammo: number; cooldownFactor: number };
  effects?: readonly Effect[];
}

export interface Thrusters extends ModuleBase {
  type: "thrusters";
  escapeSeconds?: number;
  effects: readonly Effect[];
  /** Energy a second it drains while working in a battle. */
  upkeep?: number;
  /** Chance that an enemy shot misses while it is working. */
  evasion?: number;
  /** Works on fuel instead of energy, 1 for every `seconds`. Without `repeats`, only once a battle. */
  onFuel?: { seconds: number; repeats: boolean };
  /** Extra damage on your next weapon shot after an enemy shot misses. */
  feint?: number;
  /** Evasion for each one-cell module installed, up to `max`. */
  perSmallModule?: { evasion: number; max: number };
}

/** What a utility does in a fight, for energy. */
export type Job =
  /** While its upkeep is paid, every weapon shot deals more damage. */
  | { kind: "targeting"; upkeep: number; damage: number }
  /** While its upkeep is paid, remove one extra Overheat stack after each tick. */
  | { kind: "damageControl"; upkeep: number }
  /** Restores 1 hull every `seconds`, for `energy` a point, at most `limit` a battle. */
  | { kind: "repair"; seconds: number; energy: number; limit: number }
  /** Makes 1 ammo every `seconds`, for `energy` each, while there is cargo room. */
  | { kind: "ammo"; seconds: number; energy: number };

export interface Utility extends ModuleBase {
  type: "utility";
  effects: readonly Effect[];
  job?: Job;
}

export interface DronePort extends ModuleBase {
  type: "dronePort";
  launchEnergy: number;
  upkeep: number;
  action:
    | { kind: "strike"; seconds: number; damage: number }
    | { kind: "guard"; seconds: number }
    | { kind: "repair"; seconds: number; limit: number };
}

export type Module = DronePort | Reactor | Weapon | Shield | CargoBay | Thrusters | Utility;
export type ModuleType = Module["type"];

export type Consumable = {
  name: string;
  price: number;
  size: number;
} & (
  | { id: "flask" }
  | { id: "chaff"; shots: number }
  | { id: "thermite"; stacks: number }
  | { id: "primer" }
);

export interface Item {
  id: string;
  name: string;
  price: number;
  effects: readonly Effect[];
}

/** Cargo with no use on board, bought and sold at shops. */
/** How much of a trade good a shop has. It sets the shop's prices. */
export type Supply = "plentiful" | "normal" | "short";

export interface TradeGood {
  id: string;
  name: string;
  /** Cargo space one unit takes. */
  size: number;
  /** What a shop charges and what it pays for one unit, always the lower of the two. */
  prices: Record<Supply, { charges: number; pays: number }>;
  /** How many a shop has for sale. As many as you like when absent. */
  stock?: number;
}

/** A run's cargo, apart from the ship that carries it. */
export const droneUnitSize = 3;

export interface Hold {
  consumables?: readonly Consumable[];
  droneUnits?: number;
  fuel: number;
  ammo: number;
  goods: readonly { good: TradeGood; units: number }[];
}

export interface ShipDesign {
  deck?: Deck;
  reserved?: readonly (Cell & { type: "thrusters" | "weapon" })[];
  id: string;
  name: string;
  description: string;
  maxHull: number;
  grid: Shape;
}

export interface OwnedModule {
  /** Tells apart two copies of the same module. */
  uid: number;
  module: Module;
  /** How many times it has been upgraded. */
  upgrades: number;
  /** The reactor the player plugged it into. Without one, it takes the one with most to spare. */
  reactorUid?: number;
}

export interface InstalledModule extends OwnedModule {
  /** Grid position of the top-left corner of the turned shape. */
  x: number;
  y: number;
  rotation: Rotation;
}

export interface Ship {
  design: ShipDesign;
  hull: number;
  installed: InstalledModule[];
  /** Modules taken off the grid. They have no effect. */
  stowed: OwnedModule[];
  items: { uid: number; item: Item }[];
  /** Permanent effects that can't be sold. */
  buffs: Effect[];
  /** Plans that turn Scrap into a module, once each. */
  blueprints: { uid: number; module: Module }[];
  nextUid: number;
}

/** Extensions can't take the grid past this. */
const maxGrid = { columns: 8, rows: 5 };

export function cellsOf(shape: Shape): Cell[] {
  return shape.flatMap((row, y) => [...row].flatMap((char, x) => (char === "#" ? [{ x, y }] : [])));
}

export function rotate(shape: Shape, rotation: Rotation): Shape {
  let turned = shape;
  for (let turn = 0; turn < rotation; turn++) {
    const rows = turned;
    turned = [...(rows[0] ?? "")].map((_, x) =>
      rows
        .map((row) => row[x])
        .reverse()
        .join(""),
    );
  }
  return turned;
}

export function nextRotation(rotation: Rotation): Rotation {
  return ((rotation + 1) % 4) as Rotation;
}

/** Grid cells a module covers when placed at x, y. */
export function cellsAt(module: Module, x: number, y: number, rotation: Rotation = 0): Cell[] {
  return cellsOf(rotate(module.shape, rotation)).map((cell) => ({ x: cell.x + x, y: cell.y + y }));
}

export function coveredCells({ module, x, y, rotation }: InstalledModule): Cell[] {
  return cellsAt(module, x, y, rotation);
}

/** True for a module that takes energy from a reactor. */
export function needsReactor(module: Module): boolean {
  return (
    module.type === "dronePort" ||
    (module.type === "weapon" && module.energyPerShot > 0) ||
    (module.type === "shield" && (module.restores === undefined || module.restores === "atStoreCap" || module.emergency !== undefined)) ||
    (module.type === "thrusters" && module.upkeep !== undefined) ||
    (module.type === "utility" && module.job !== undefined)
  );
}

function accepts(reserved: ShipDesign["reserved"], module: Module, cell: Cell) {
  const rule = reserved?.find(r => r.x === cell.x && r.y === cell.y);
  return !rule || module.type === rule.type;
}

/** Check every rotated cell for bounds, occupancy and type restrictions. */
export function canPlace(ship: Ship, uid: number, module: Module, x: number, y: number, rotation: Rotation): boolean {
  const grid = new Set(cellsOf(ship.design.grid).map(key));
  const taken = new Set(ship.installed.filter((other) => other.uid !== uid).flatMap(coveredCells).map(key));
  return cellsAt(module, x, y, rotation).every((cell) => grid.has(key(cell)) && !taken.has(key(cell)) && accepts(ship.design.reserved, module, cell));
}

type Position = Cell & { rotation: Rotation };

/** Try the original orientation first, then quarter turns, in reading order. */
function* placements({ grid, reserved }: ShipDesign, module: Module) {
  const valid = new Set(cellsOf(grid).filter(c => accepts(reserved, module, c)).map(key));
  const width = Math.max(...grid.map(row => row.length));
  const seen = new Set<string>();
  for (const rotation of [0, 1, 2, 3] as const) {
    const shape = rotate(module.shape, rotation);
    if (seen.has(shape.join("/"))) continue;
    seen.add(shape.join("/"));
    const offsets = cellsOf(shape);
    for (let y = 0; y < grid.length; y++) {
      for (let x = 0; x < width; x++) {
        const cells = offsets.map(c => key({ x: x + c.x, y: y + c.y }));
        if (cells.every(c => valid.has(c))) yield { spot: { x, y, rotation }, cells };
      }
    }
  }
}

export function firstPlacement(ship: Ship, module: Module): Position | undefined {
  const taken = new Set(ship.installed.flatMap(coveredCells).map(key));
  const preferred = new Set(ship.design.reserved?.filter(c => c.type === module.type && !taken.has(key(c))).map(key));
  let fallback: Position | undefined;
  for (const { spot, cells } of placements(ship.design, module)) {
    if (cells.some(c => taken.has(c))) continue;
    if (!preferred.size || cells.some(cell => preferred.has(cell))) return spot;
    fallback ??= spot;
  }
  return fallback;
}

export function hasRoomFor(ship: Ship, module: Module): boolean {
  return firstPlacement(ship, module) !== undefined;
}

/** Only used when both the current layout and cargo fail. No modules actually move. */
export function canRearrange(ship: Ship, extra: Module): boolean {
  const grid = ship.design.grid;
  const modules = [...ship.installed.map(i => i.module), extra];
  const cells = cellsOf(grid);
  const required = modules.reduce((n, m) => n + cellsOf(m.shape).length, 0);
  if (required > cells.length) return false;

  // One bit per cell, including grids with more than 32 cells. Reserve compatible cells for singletons at the leaf.
  const bits = new Map(cells.map((cell, i) => [key(cell), 1n << BigInt(i)]));
  const singles = modules.filter(m => cellsOf(m.shape).length === 1);
  const options = modules.filter(m => cellsOf(m.shape).length > 1).map(m =>
    Array.from(placements(ship.design, m), p => p.cells.reduce((mask, c) => mask | bits.get(c)!, 0n)),
  ).sort((a, b) => a.length - b.length);
  const tried = options.map(() => new Set<bigint>());
  function pack(index: number, used: bigint): boolean {
    const choices = options[index];
    if (!choices) {
      // Match restricted cells first. Every other singleton fits any ordinary cell.
      const pending = [...singles];
      let wasted = 0;
      for (const cell of ship.design.reserved ?? []) {
        if (used & bits.get(key(cell))!) continue;
        const i = pending.findIndex(m => m.type === cell.type);
        if (i < 0) wasted++;
        else pending.splice(i, 1);
      }
      return required + wasted <= cells.length;
    }
    if (tried[index]!.has(used)) return false;
    tried[index]!.add(used);
    return choices.some(mask => !(mask & used) && pack(index + 1, used | mask));
  }
  return pack(0, 0n);
}


/** What an upgrade does to each kind of module. */
/** One more upgrade on `module`. `base` is the same module with none. */
export function upgradedModule(module: Module, base: Module = module): Module {
  switch (module.type) {
    case "dronePort": return module;
    case "reactor":
      return { ...module, energyPerSecond: module.energyPerSecond + 1, energyCap: module.energyCap + 2 };
    case "weapon":
      return { ...module, damage: module.damage + 1 };
    case "shield": {
      // Half of what it started with, in whole points.
      const from = base as Shield;
      const half = (points: number) => Math.ceil(points / 2);
      return module.emergency
        ? { ...module, emergency: { ...module.emergency, points: module.emergency.points + half(from.emergency!.points) } }
        : { ...module, capacity: module.capacity + half(from.capacity) };
    }
    case "cargoBay":
      return { ...module, capacity: module.capacity + 15 };
    case "thrusters": {
      const from = base as Thrusters;
      const more = (now: number, first: number) => Math.round((now + first / 2) * 1000) / 1000;
      return {
        ...module,
        effects: module.effects.map(strongerEffect),
        ...(module.evasion !== undefined && { evasion: more(module.evasion, from.evasion!) }),
        ...(module.perSmallModule && {
          perSmallModule: {
            evasion: more(module.perSmallModule.evasion, from.perSmallModule!.evasion),
            max: more(module.perSmallModule.max, from.perSmallModule!.max),
          },
        }),
      };
    }
    case "utility":
      return { ...module, effects: module.effects.map(strongerEffect), ...(module.job && { job: strongerJob(module.job) }) };
  }
}

/** Some modules have no upgrade: a Sensor mast never sees more than 2 jumps ahead. */
export const canUpgrade = (module: Module): boolean => JSON.stringify(upgradedModule(module)) !== JSON.stringify(module);

function strongerJob(job: Job): Job {
  switch (job.kind) {
    case "targeting":
      return { ...job, damage: job.damage + 1 };
    case "damageControl":
      return { ...job, upkeep: Math.max(0.5, job.upkeep - 0.5) };
    case "repair":
      return { ...job, limit: job.limit + 2 };
    case "ammo": {
      // Quicker at the same energy a second, so each ammo costs less.
      const seconds = Math.max(1, job.seconds - 1);
      return { ...job, seconds, energy: round((job.energy * seconds) / job.seconds) };
    }
  }
}

function strongerEffect(effect: Effect): Effect {
  switch (effect.kind) {
    case "jumpCost":
      return { ...effect, amount: effect.amount - 1 };
    case "maxHull":
    case "energyCap":
      return { ...effect, amount: effect.amount + 3 };
    case "fuelBurn":
      return { ...effect, secondsFactor: round(effect.secondsFactor * 1.2) };
    case "shieldCapacity":
    case "overheatStacks":
    case "tradePrice":
      return { ...effect, amount: effect.amount + 1 };
    case "largeHull":
      return { ...effect, max: effect.max + effect.amount };
    case "salvage":
      return { ...effect, credits: effect.credits + 2 };
    case "vent":
      return { ...effect, fuel: Math.max(1, effect.fuel - 1) };
    case "rhythm":
    case "hampered":
      return { ...effect, damage: effect.damage + 1 };
    default:
      return effect;
  }
}

/** The module as it is, with its upgrades but without the rest of the ship. */
export function baseModule({ module, upgrades }: OwnedModule): Module {
  let upgraded = module;
  for (let level = 0; level < upgrades; level++) upgraded = upgradedModule(upgraded, module);
  return upgraded;
}

/** Every passive effect on the ship. Stowed modules don't count. */
export function effectsOf(ship: Ship): Effect[] {
  return [
    ...ship.installed.flatMap((owned) => {
      const module = baseModule(owned);
      return "effects" in module ? (module.effects ?? []) : [];
    }),
    ...ship.items.flatMap(({ item }) => item.effects),
    ...ship.buffs,
  ];
}

/** The module's numbers on this ship, with its upgrade and every ship-wide effect. */
export function moduleOnShip(ship: Ship, owned: OwnedModule): Module {
  let module = baseModule(owned);
  for (const effect of effectsOf(ship)) {
    if (module.type === "reactor") {
      if (effect.kind === "largeReactor" && cellsOf(module.shape).length >= effect.cells) {
        module = { ...module, energyPerSecond: module.energyPerSecond + effect.amount };
      }
      if (effect.kind === "energyCap") module = { ...module, energyCap: module.energyCap + effect.amount };
      if (effect.kind === "startingEnergy") {
        // An effect can't push the store below empty.
        module = { ...module, startingEnergy: Math.max(0, module.startingEnergy + effect.amount) };
      }
      if (effect.kind === "fuelBurn") {
        module = { ...module, secondsPerFuel: round(module.secondsPerFuel * effect.secondsFactor) };
      }
    } else if (module.type === "shield") {
      if (effect.kind === "shieldCapacity") module = { ...module, capacity: module.capacity + effect.amount };
    } else if (module.type === "weapon") {
      if (effect.kind === "overheatStacks" && module.overheat) module = { ...module, overheat: module.overheat + effect.amount };
      if (effect.kind === "energyWeapons" && module.ammoPerShot === 0) {
        const cooldownSeconds = round(module.cooldownSeconds * effect.cooldownFactor);
        // What that leaves uneven is taken up to the next half a second.
        const perSecond = Math.ceil(((module.energyPerShot + effect.energyPerShot) / cooldownSeconds) * 2 - 1e-9) / 2;
        module = { ...module, cooldownSeconds, energyPerShot: round(perSecond * cooldownSeconds) };
      }
      if (effect.kind === "kineticWeapons" && module.ammoPerShot > 0) {
        module = { ...module, damage: module.damage + effect.damage };
      }
    }
  }
  // These depend on what else is installed.
  if (module.type === "shield" && module.perOtherShield) {
    const others = ship.installed.filter((other) => other.module.type === "shield" && other.uid !== owned.uid);
    module = { ...module, capacity: module.capacity + module.perOtherShield * others.length };
  }
  if (module.type === "thrusters" && module.perSmallModule) {
    const small = ship.installed.filter((other) => cellsOf(other.module.shape).length === 1).length;
    const { evasion, max } = module.perSmallModule;
    module = { ...module, evasion: Math.min(max, round(evasion * small)) };
  }
  return module;
}

export function maxHull(ship: Ship): number {
  return effectsOf(ship).reduce((total, effect) => {
    if (effect.kind === "maxHull") return total + effect.amount;
    if (effect.kind !== "largeHull") return total;
    const large = ship.installed.filter(({ module }) => cellsOf(module.shape).length >= effect.cells).length;
    return total + Math.min(effect.max, effect.amount * large);
  }, ship.design.maxHull);
}

/** Cargo space, split by what may use it. */
function cargoSpace(ship: Ship): { open: number; fuel: number; ammo: number } {
  const extra = effectsOf(ship).reduce((total, effect) => total + (effect.kind === "cargo" ? effect.amount : 0), 0);
  const space = { open: extra, fuel: 0, ammo: 0 };
  for (const owned of ship.installed) {
    const module = baseModule(owned);
    if (module.type === "cargoBay") space[module.holds ?? "open"] += module.capacity;
  }
  return space;
}

export function cargoCapacity(ship: Ship): number {
  const { open, fuel, ammo } = cargoSpace(ship);
  return open + fuel + ammo;
}

/** Cargo space one unit of ammo takes. */
export function ammoSize(ship: Ship): number {
  return effectsOf(ship).reduce((size, effect) => size + (effect.kind === "kineticWeapons" ? effect.ammoSize : 0), 1);
}

/** Cargo space each grid cell of a module takes while it is off the grid. */
export const cargoPerModuleCell = 3;

/** Cargo space taken by the modules that are off the grid, taken apart. */
export function stowedCargo({ stowed }: Ship): number {
  return stowed.reduce((space, { module }) => space + cellsOf(module.shape).length * cargoPerModuleCell, 0);
}

/** Cargo space in use. One unit of fuel takes one unit of space. */
export function cargoUsed(ship: Ship, { fuel, ammo, goods, consumables = [], droneUnits = 0 }: Hold): number {
  const supplies = droneUnits * droneUnitSize + fuel + ammo * ammoSize(ship) + stowedCargo(ship);
  const used = consumables.reduce((space, item) => space + item.size, supplies);
  return goods.reduce((space, { good, units }) => space + units * good.size, used);
}

/**
 * How full the space open to anything is. Fuel and ammo fill their own bays first, so only
 * what spills out of those counts. The cargo fits while `used` is no more than `size`.
 */
export function openCargo(ship: Ship, hold: Hold): { used: number; size: number } {
  const space = cargoSpace(ship);
  const ownBays = Math.min(hold.fuel, space.fuel) + Math.min(hold.ammo * ammoSize(ship), space.ammo);
  return { used: cargoUsed(ship, hold) - ownBays, size: space.open };
}

/** Space left for one kind of cargo. "other" is trade goods and anything else. */
export function cargoRoom(ship: Ship, hold: Hold, kind: "fuel" | "ammo" | "other"): number {
  const { used, size } = openCargo(ship, hold);
  const open = Math.max(0, size - used);
  if (kind === "other") return open;
  const taken = kind === "fuel" ? hold.fuel : hold.ammo * ammoSize(ship);
  return open + Math.max(0, cargoSpace(ship)[kind] - taken);
}

export function jumpCost(ship: Ship, baseCost: number): number {
  const change = effectsOf(ship).reduce((sum, effect) => sum + (effect.kind === "jumpCost" ? effect.amount : 0), 0);
  return Math.max(1, baseCost + change);
}


/**
 * Places the modules on the grid without overlaps, unturned, trying every position in reading order.
 * Returns undefined if they can't all fit.
 */
export function fitModules(grid: Shape, modules: readonly Module[], reserved?: ShipDesign["reserved"]): InstalledModule[] | undefined {
  const free = new Set(cellsOf(grid).map(key));
  const width = Math.max(...grid.map((row) => row.length));

  function place(index: number): InstalledModule[] | undefined {
    const module = modules[index];
    if (!module) return [];
    for (let y = 0; y < grid.length; y++) {
      for (let x = 0; x < width; x++) {
        const covered = cellsAt(module, x, y);
        if (reserved && !covered.every(c => accepts(reserved, module, c))) continue;
        const cells = covered.map(key);
        if (!cells.every((cell) => free.has(cell))) continue;
        cells.forEach((cell) => free.delete(cell));
        const rest = place(index + 1);
        if (rest) return [{ uid: index + 1, module, upgrades: 0, x, y, rotation: 0 }, ...rest];
        cells.forEach((cell) => free.add(cell));
      }
    }
    return undefined;
  }

  return place(0);
}

export function buildShip(design: ShipDesign, modules: readonly Module[]): Ship {
  const installed = fitModules(design.grid, modules, design.reserved);
  if (!installed) {
    throw new Rejected(`${modules.map((module) => module.name).join(", ")} don't fit in the ${design.name}`);
  }
  const empty = { stowed: [], items: [], buffs: [], blueprints: [] };
  return { design, hull: design.maxHull, installed, ...empty, nextUid: modules.length + 1 };
}

/**
 * Where a cell can be added: next to one the ship has. x or y is -1 for a spot left of or
 * above the grid.
 */
export function extensionSpots({ design }: Pick<Ship, "design">): Cell[] {
  const cells = cellsOf(design.grid);
  const taken = new Set(cells.map(key));
  const deck = design.deck;
  const widths = deck && pressureHull(deck.seed).hullHW;
  const rows = design.grid.length;
  const columns = Math.max(...design.grid.map((row) => row.length));
  const spots = new Map<string, Cell>();
  for (const { x, y } of cells) {
    for (const spot of [{ x: x - 1, y }, { x: x + 1, y }, { x, y: y - 1 }, { x, y: y + 1 }]) {
      const wide = Math.max(columns, spot.x + 1) + (spot.x < 0 ? 1 : 0);
      const tall = Math.max(rows, spot.y + 1) + (spot.y < 0 ? 1 : 0);
      // Reinforced wing bays stay separated even after repeated expansions.
      if (rows > maxGrid.rows && (spot.y < 2 || spot.y >= rows - 2)) continue;
      if (deck && !insideKeel(deck, spot.x, spot.y, widths)) continue;
      if (!taken.has(key(spot)) && wide <= maxGrid.columns && tall <= Math.max(rows, maxGrid.rows)) spots.set(key(spot), spot);
    }
  }
  return [...spots.values()];
}

/** Adds a cell to the hull. Growing left or up moves everything else over. */
export function extendGrid(ship: Ship, x: number, y: number): Ship {
  if (!extensionSpots(ship).some((spot) => spot.x === x && spot.y === y)) {
    throw new Rejected("A new cell must touch the ship and fit inside the main hull");
  }
  const shift = { x: x < 0 ? 1 : 0, y: y < 0 ? 1 : 0 };
  const columns = Math.max(...ship.design.grid.map((row) => row.length), x + 1) + shift.x;
  const rows = Math.max(ship.design.grid.length, y + 1) + shift.y;
  const cells = new Set([...cellsOf(ship.design.grid), { x, y }].map((cell) => key({ x: cell.x + shift.x, y: cell.y + shift.y })));
  const grid = Array.from({ length: rows }, (_, row) =>
    Array.from({ length: columns }, (_, column) => (cells.has(key({ x: column, y: row })) ? "#" : ".")).join(""),
  );
  return {
    ...ship,
    design: { ...ship.design, grid,
      ...(ship.design.reserved && { reserved: ship.design.reserved.map(r => ({ ...r, x: r.x + shift.x, y: r.y + shift.y })) }),
      ...(ship.design.deck && { deck: {
      ...ship.design.deck,
      x: ship.design.deck.x - shift.x * ship.design.deck.pitch,
      y: ship.design.deck.y - shift.y * ship.design.deck.pitch,
    } }) },
    installed: ship.installed.map((module) => ({ ...module, x: module.x + shift.x, y: module.y + shift.y })),
  };
}

function key({ x, y }: Cell): string {
  return `${x},${y}`;
}

function round(value: number): number {
  return Math.round(value * 100) / 100;
}
