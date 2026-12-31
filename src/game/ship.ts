import { formAt } from "../content/modules/upgrades";
import type { Deck } from "./hull";
import { insideFrame, playerFrame } from "./frame";
import { Rejected } from "./rejected";

/** Rows of a grid or module shape, top to bottom. `#` is a cell, `.` is empty. */
export type Shape = readonly string[];

export interface Cell {
  x: number;
  y: number;
}

/** Quarter turns clockwise. */
export type Rotation = 0 | 1 | 2 | 3;

export type ReactorTuning = { kind: "tuning"; output: number; capacity: number; fuelFactor: number };

/** A passive change to the ship's numbers, from an item, a bonus or a module. */
export type Effect =
  | ReactorTuning
  | { kind: "maxHull"; amount: number }
  | { kind: "cargo"; amount: number }
  /** Added to the fuel cost of every jump. A jump never costs less than 1. */
  | { kind: "jumpCost"; amount: number }
  | { kind: "largeReactor"; cells: number; amount: number }
  | { kind: "plating"; amount: number }
  | { kind: "licence"; hull: number; credits: number }
  | { kind: "precharge" }
  /** Every `every`th ammo volley costs nothing. Counts within a battle. */
  | { kind: "hopper"; every: number }
  /** Energy put into the emptiest reactor each time a shot misses the ship. */
  | { kind: "dynamo"; energy: number }
  /** Hull lost to enemy shots is lost by the enemy too. */
  | { kind: "counterclaim" }
  /** The first shot to reach the hull in a battle spends 1 unit of `good` to block up to `block`. */
  | { kind: "pads"; block: number; good: TradeGood }
  | { kind: "paste"; hull: number; cost: number }
  | { kind: "bond"; clean: number; damaged: number }
  | { kind: "breech"; every: number }
  | { kind: "cleanShop"; credits: number }
  | { kind: "manifest"; steps: number }
  | { kind: "recycle"; damage: number; scrap: TradeGood }
  | { kind: "fuelChit"; credits: number }
  | { kind: "clamps"; units: number; scrap: TradeGood }
  | { kind: "gel"; every: number; energy: number }
  | { kind: "harmonizer"; interval: number; penalty: number }
  | { kind: "focus"; bonus: number; energy: number }
  | { kind: "microCharge"; rate: number }
  | { kind: "trace"; factor: number; penalty: number }
  | { kind: "charts"; factor: number }
  | { kind: "reclaim"; seconds: number }
  | { kind: "ballast"; units: number; cap: number }
  | { kind: "energyCap"; amount: number }
  | { kind: "startingEnergy"; amount: number }
  /** Multiplies the seconds a reactor runs on 1 fuel. */
  | { kind: "fuelBurn"; secondsFactor: number }
  | { kind: "energyWeapons"; cooldownFactor: number; energyPerShot: number }
  | { kind: "kineticWeapons"; damage: number; ammoSize: number }
  | { kind: "shieldRate"; factor: number }
  /** When a weapon next to it fires, every other weapon next to it gains this much charge. */
  | { kind: "jumper"; seconds: number }
  /** Once a run, the hit that would destroy the ship leaves it at 1 hull and loads its weapons. */
  | { kind: "deadMan" }
  /** Once a fight, when the hull drops below half: maximum hull for the run, and repairs. */
  | { kind: "scar"; maxHull: number; repair: number }
  /** A reactor runs on while its store is full, and every `per` spare energy deals `damage`. */
  | { kind: "overflow"; per: number; damage: number }
  /** Each ship or drone destroyed gives every weapon `fraction` of a full charge. */
  | { kind: "chain"; fraction: number }
  /** Added to every shield module's cap. */
  | { kind: "shieldCapacity"; amount: number }
  /** Maximum hull for each installed module of at least `cells` cells, up to `max`. */
  | { kind: "largeHull"; amount: number; cells: number; max: number }
  /** Paid after each battle won. */
  | { kind: "salvage"; credits: number; fuel: number }
  /** Added to the overheat of every weapon that burns. */
  | { kind: "overheatStacks"; amount: number; interval?: number }
  /** Added to what a shop pays for each unit of trade goods. */
  | { kind: "tradePrice"; amount: number }
  /** Each weapon deals extra damage on every so-many-th shot. */
  | { kind: "rhythm"; every: number; damage: number }
  /** Once a battle, at a third of the hull or less, fills the reactors and burns this much fuel. */
  | { kind: "vent"; fuel: number }
  /** Your weapon shots deal more to an enemy that has Slow, Stun or Brownout. */
  | { kind: "hampered"; damage: number }
  /** The map shows what waits at nodes up to this many jumps ahead. */
  | { kind: "scan"; steps: number }
  /** A chance that an enemy shot misses, with nothing to power. */
  | { kind: "evasion"; amount: number }
  /** Each of your weapon shots has `chance` to deal `factor` times its damage. */
  | { kind: "crit"; chance: number; factor: number }
  /** Overheat stacks the enemy takes for each fuel your ship burns in a fight. */
  | { kind: "fuelHeat"; stacks: number }
  /** Repairs 1 hull for every `per` credits gained. */
  | { kind: "creditRepair"; per: number }
  /** The first installed reactor starts with more energy and makes more. */
  | { kind: "auxCoil"; output: number; start: number }
  /** A shield point of its own for each enemy shot that damages the hull, up to `cap`. */
  | { kind: "reactive"; points: number; cap: number };

/** A lasting upgrade a station grows on the hull (T262). It can't be sold, moved or lost. */
export interface Perk {
  id: string;
  name: string;
  description: string;
  /** The component the hull grows to show it. */
  fitting: Exclude<Fitting, "pod">;
  effects: readonly Effect[];
}

/** What the hull grows when a ship gains cells with new hardware (T258). */
export type Fitting = "mount" | "wing" | "drive" | "pod";

/** A component on the hull. Its cells are the top-left corners of the cells it brought, in hull
 * pixels, so they stay put when the grid grows up or left. The drawing shapes it around them. */
export interface Part {
  kind: Fitting;
  /** The station reward it came with, which decides its shape (T288). A port's pod has none. */
  from?: string;
  cells: readonly Cell[];
  /** A perk's component: it brought no deck cells, and its equipment can't leave. */
  fixed?: true;
}

interface ModuleBase {
  /** The component a station reward grows on the hull. */
  fitting?: Exclude<Fitting, "pod">;
  /** Derived from the owned module’s upgrade count. Never stored on the original. */
  rank?: 1 | 2;
  id: string;
  name: string;
  shape: Shape;
  /** Shop price. Selling pays half. */
  price: number;
}

export interface Reactor extends ModuleBase {
  type: "reactor";
  energyPerSecond: number;
  /** Extra energy a second for each weapon it touches. */
  perWeapon?: number;
  /** Stored energy stops growing here, and the reactor stops burning fuel. */
  energyCap: number;
  /** Energy at the start of every battle. */
  startingEnergy: number;
  /** The reactor burns 1 fuel every this many seconds of combat while it produces energy. */
  secondsPerFuel: number;
  /** One direct hull damage per interval of active generation. */
  hullDamageSeconds?: number;
  /** What it makes instead while the hull is below half. A unit of fuel is worth the same, so it burns faster. */
  hurtEnergyPerSecond?: number;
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
  /** Hull repaired by each of its shots that damages an enemy hull. */
  leech?: number;
  /** Damage is multiplied by this while no other weapon is on the deck. */
  loneFactor?: number;
  /** Overheat stacks a shot adds while the weapon touches a thruster. */
  exhaust?: number;
  /** Gains 1 damage and 1 second of cooldown for each enemy ship it has killed. */
  grows?: boolean;
  firstHit?: number;
  openingCharge?: number;
  freeEvery?: number;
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
  /**
   * A Plasma gun stores its energy and waits to be released (D58). Its stats are those of a full store, and
   * releasing early scales down its damage and Overheat, or its number of shots.
   */
  release?: "damage" | "shots";
  /** The two guns a fused one was made of, kept whole so that each keeps its own numbers (T296). */
  barrels?: readonly [Weapon, Weapon];
  /** Fires whatever another of your guns fired last, and pays its ammo (T301). */
  echo?: true;
  /** A fused gun's other volley, which follows the first. */
  second?: Weapon;
  /** Set on the ship's copy: what the run has done to this gun. */
  graft?: Graft;
  vowed?: true;
  loan?: number;
}

export interface Shield extends ModuleBase {
  extraCapacity?: number;
  fuse?: number;
  slipstream?: { drives: number[]; progress: number; seconds: number };
  type: "shield";
  /** Shield points it holds. Each shield keeps its own, and they take hits in the order installed. */
  capacity: number;
  /** Seconds to restore one point when fully powered. */
  restoreSeconds: number;
  energyPerPoint: number;
  /** How its points come back, when not by paying energy over time. */
  restores?: "never" | "atStoreCap" | "onFuel" | { kind: "volley"; minCooldown: number; points: number; decaySeconds: number };
  /** Points it gains once a battle, for energy, when the hull first falls below half. */
  emergency?: { points: number; energy: number };
  /** Damage the attacker takes when this shield alone stops a whole shot. */
  mirror?: number;
  /** Damage the attacker takes for each shot this shield stops any of. */
  bounce?: number;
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
  vanes?: { evasion: number; limit: number };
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
    | { kind: "strike"; seconds: number; damage: number; overheat?: number; piercing?: boolean }
    | { kind: "shield"; seconds: number }
    | { kind: "guard"; seconds: number }
    | { kind: "repair"; seconds: number; limit: number };
}

export interface Booster extends ModuleBase {
  type: "booster";
  boost:
    | { kind: "spacer"; capacity: number }
    | { kind: "fuse"; progress: number }
    | { kind: "vanes"; evasion: number; limit: number }
    | { kind: "braid"; gun: number; shield: number }
    | { kind: "coil"; discount: number; progress: number; seconds: number }
    | { kind: "punch"; damage: number }
    | { kind: "governor"; threshold: number; seconds: number; start: number }
    | { kind: "salvage"; every: number }
    | { kind: "siege"; threshold: number; damage: number; discount: number };
}

export type Module = Booster | DronePort | Reactor | Weapon | Shield | CargoBay | Thrusters | Utility;
export type ModuleType = Module["type"];

export type Consumable = {
  name: string;
  price: number;
  size: number;
} & (
  | { id: "exit-interview" }
  | { id: "patch-kit"; hull: number }
  | { id: "phoenix-foam"; hull: number; stacks: number }
  | { id: "cold-snap"; stacks: number; seconds: number }
  | { id: "decoy-crate" }
  | { id: "pressure-valve"; points: number; energy: number }
  | { id: "flask" }
  | { id: "chaff"; shots: number }
  | { id: "thermite"; stacks: number }
  | { id: "primer" }
);

export interface Item {
  unique?: boolean;
  /** Never sold or given at a port: it comes from a fight or an encounter. */
  rewardOnly?: boolean;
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

export type Sealing = "weld" | "workshop";
export type Graft = "splinter" | "leech" | "spark";

/** What a Vow of one gun multiplies the gun's damage by. */
export const vowFactor = 1.6;
/** Hull a Leech graft repairs for each kill. */
export const graftRepair = 3;

/** True for a weapon the vow keeps off the deck. Pass no uid for one the ship doesn't have yet. */
export const vowedOut = (ship: Pick<Ship, "vow">, uid: number | undefined, module: Pick<Module, "type">): boolean =>
  ship.vow !== undefined && module.type === "weapon" && uid !== ship.vow;

export interface ShipDesign {
  deck?: Deck;
  parts?: readonly Part[];
  reserved?: readonly (Cell & { type: "thrusters" | "weapon" })[];
  /** Cells an encounter took off the deck for good: welded shut, or given to a tinker (T296). */
  sealed?: readonly (Cell & { by: Sealing })[];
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
  /** Enemy ships a growing gun has killed this run. */
  kills?: number;
  /** Deals double damage: the Glass gunner bonus. */
  doubled?: boolean;
  /** What a ship surgeon added to this weapon (T297). */
  graft?: Graft;
  /** Borrowed: the credits that keep it, at a shop, before the act's station. */
  loan?: number;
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
  /** The one weapon a gunnery monk tuned. No other can be fitted for the run. */
  vow?: number;
  /** A stowaway tinker aboard, and the fights won since their last upgrade. */
  tinker?: { wins: number };
  delivery?: { space: number; payout: number };
  /** Riding in the cargo bays until the ship reaches `to`. */
  passenger?: { to: string; space: number; payout: number; mod: boolean };
  design: ShipDesign;
  hull: number;
  installed: InstalledModule[];
  /** Modules taken off the grid. They have no effect. */
  stowed: OwnedModule[];
  items: { uid: number; item: Item }[];
  /** Permanent effects that can't be sold. */
  buffs: Effect[];
  /** Ship mods used up for the run, which shops no longer offer. */
  spent?: readonly string[];
  /** Station upgrades taken instead of a module. */
  perks?: readonly Perk[];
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
export function cellsAt(module: Pick<Module, "shape">, x: number, y: number, rotation: Rotation = 0): Cell[] {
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
  if (vowedOut(ship, uid, module)) return false;
  const grid = new Set(cellsOf(ship.design.grid).map(key));
  const taken = new Set(ship.installed.filter((other) => other.uid !== uid).flatMap(coveredCells).map(key));
  return cellsAt(module, x, y, rotation).every((cell) => grid.has(key(cell)) && !taken.has(key(cell)) && accepts(ship.design.reserved, module, cell));
}

export type Position = Cell & { rotation: Rotation };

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
  if (vowedOut(ship, undefined, module)) return undefined;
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

/**
 * Where two modules would go if they traded places, or nothing if they can't. Most of the other's old
 * cells covered wins, then keeping the way each is turned, then the nearest corner.
 */
export function swapSpots(ship: Ship, first: InstalledModule, second: InstalledModule): [Position, Position] | undefined {
  const rest = new Set(ship.installed.filter((m) => m.uid !== first.uid && m.uid !== second.uid).flatMap(coveredCells).map(key));
  const options = (mover: InstalledModule, into: InstalledModule) => {
    const target = new Set(coveredCells(into).map(key));
    return [...placements(ship.design, mover.module)]
      .filter(({ cells }) => !cells.some((c) => rest.has(c)) && cells.some((c) => target.has(c)))
      .map(({ spot, cells }) => {
        // A turn that leaves the shape as it was isn't one: the module keeps facing as before.
        const same = rotate(mover.module.shape, spot.rotation).join("/") === rotate(mover.module.shape, mover.rotation).join("/");
        return {
          spot: same ? { ...spot, rotation: mover.rotation } : spot, cells,
          score: cells.filter((c) => target.has(c)).length * 1000 - Number(!same) * 100 -
            Math.abs(spot.x - into.x) - Math.abs(spot.y - into.y),
        };
      });
  };
  const seconds = options(second, first);
  let best: { score: number; spots: [Position, Position] } | undefined;
  for (const a of options(first, second)) {
    for (const b of seconds) {
      if (a.score + b.score <= (best?.score ?? -Infinity) || b.cells.some((c) => a.cells.includes(c))) continue;
      best = { score: a.score + b.score, spots: [a.spot, b.spot] };
    }
  }
  return best?.spots;
}

export function hasRoomFor(ship: Ship, module: Module): boolean {
  return firstPlacement(ship, module) !== undefined;
}

/** Only used when both the current layout and cargo fail. No modules actually move. */
export function canRearrange(ship: Ship, extra: Module): boolean {
  if (vowedOut(ship, undefined, extra)) return false;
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


/** Resolve ranks from the original module so a refit cannot apply bonuses twice. */
export function baseModule({ module, upgrades }: OwnedModule): Module {
  return upgrades ? formAt(module, upgrades >= 2 ? 2 : 1) : module;
}

export function upgradedModule(module: Module): Module {
  return module.rank === 2 ? module : formAt(module, module.rank === 1 ? 2 : 1);
}

export const canUpgrade = (module: Module): boolean => upgradedModule(module) !== module;

export function effectsOf(ship: Ship): Effect[] {
  return [
    ...ship.installed.flatMap((owned) => {
      const module = baseModule(owned);
      return "effects" in module ? (module.effects ?? []) : [];
    }),
    ...ship.items.flatMap(({ item }) => item.effects),
    ...ship.buffs,
    ...(ship.perks ?? []).flatMap((perk) => perk.effects),
  ];
}

export function adjacent(a: InstalledModule, b: InstalledModule): boolean {
  if (a.uid === b.uid) return false;
  const cells = coveredCells(b);
  return coveredCells(a).some(p => cells.some(q => Math.abs(p.x - q.x) + Math.abs(p.y - q.y) === 1));
}

/** Each eligible type applies once. Prefer a cradle paired with the assigned reactor. */
export function boostsFor(ship: Ship, owned: OwnedModule) {
  const links = new Map<string, { source: InstalledModule; booster: Booster; paired: boolean }>();
  if (!ship.installed.some(m => m.module.type === "booster")) return [];
  const target = ship.installed.find(m => m.uid === owned.uid);
  if (!target) return [];
  const base = baseModule(owned);
  if (base.type !== "weapon" && base.type !== "shield" && base.type !== "thrusters") return [];
  const reactors = ship.installed.filter(m => m.module.type === "reactor");
  const reactor = reactors.find(r => r.uid === owned.reactorUid) ?? (reactors.length === 1 ? reactors[0] : undefined);
  for (const source of ship.installed) {
    const booster = source.module;
    if (booster.type !== "booster" || !adjacent(source, target)) continue;
    const { boost } = booster;
    switch (boost.kind) {
      case "punch":
      case "governor": if (base.type !== "weapon") continue; break;
      case "salvage": if (base.type !== "weapon" || !base.ammoPerShot) continue; break;
      case "siege": if (base.type !== "weapon" || base.cooldownSeconds < boost.threshold) continue; break;
      case "spacer": if (base.type !== "shield" || !base.capacity) continue; break;
      case "fuse": if (base.type !== "shield" || !base.restoreSeconds) continue; break;
      case "vanes": if (base.type !== "thrusters") continue; break;
      case "braid":
        if (!(base.type === "weapon" && base.energyPerShot || base.type === "shield" && base.energyPerPoint)) continue;
        break;
      case "coil":
        if (!(base.type === "thrusters" && base.upkeep || base.type === "shield" && base.restoreSeconds)) continue;
        break;
    }
    const paired = boost.kind === "siege" && base.type === "weapon" && !!base.energyPerShot && !!reactor && adjacent(reactor, source);
    if (!links.has(booster.id) || (paired && !links.get(booster.id)!.paired)) {
      links.set(booster.id, { source, booster, paired });
    }
  }
  return [...links.values()];
}

function boosted(ship: Ship, owned: OwnedModule, base: Weapon): Weapon {
  let module = base;
  for (const { booster, paired } of boostsFor(ship, owned)) {
    const effect = booster.boost;
    switch (effect.kind) {
      case "braid":
        module = { ...module, energyPerShot: Math.min(module.energyPerShot, Math.max(0.5, module.energyPerShot - effect.gun)) };
        break;
      case "punch":
      case "siege":
        module = { ...module, firstHit: (module.firstHit ?? 0) + effect.damage };
        if (effect.kind === "siege" && paired) module.energyPerShot = Math.max(0.5, module.energyPerShot - effect.discount);
        break;
      case "governor":
        module = base.cooldownSeconds >= effect.threshold
          ? { ...module, cooldownSeconds: Math.round((base.cooldownSeconds - effect.seconds) * 10) / 10 }
          : { ...module, openingCharge: effect.start };
        break;
      case "salvage":
        module = { ...module, freeEvery: effect.every };
        break;
    }
  }
  return module;
}

/** The module's numbers on this ship, with its upgrade and every ship-wide effect. */
export function moduleOnShip(ship: Ship, owned: OwnedModule): Module {
  let module = baseModule(owned);
  if (module.type === "weapon" && module.barrels) {
    // Each barrel meets the ship's effects as the gun it was, and then they share one trigger.
    const [one, two] = module.barrels.map(gun => moduleOnShip(ship, { ...owned, module: gun, upgrades: 0 }) as Weapon);
    const fused = combineBarrels({ ...module, barrels: module.barrels }, one!, two!);
    // The pair starts charged when a graft says so, whichever half is slower to fill.
    return owned.graft ? { ...fused, graft: owned.graft, ...(owned.graft === "spark" && { openingCharge: 1 }) } : fused;
  }
  if (module.type === "weapon" && module.grows && owned.kills) {
    // Its draw stays the same, so each kill costs the energy of one more second.
    const cooldownSeconds = module.cooldownSeconds + owned.kills;
    module = { ...module, damage: module.damage + owned.kills, cooldownSeconds,
      energyPerShot: round(module.energyPerShot / module.cooldownSeconds * cooldownSeconds) };
  }
  const baseModuleCooldown = module.type === "weapon" ? module.cooldownSeconds : undefined;
  if (module.type === "weapon") module = boosted(ship, owned, module);
  const placed = ship.installed.find(m => m.uid === owned.uid);
  const touching = (type: ModuleType) => placed ? ship.installed.filter(m => m.module.type === type && adjacent(m, placed)).length : 0;
  if (module.type === "weapon" && module.exhaust && touching("thrusters")) {
    module = { ...module, overheat: (module.overheat ?? 0) + module.exhaust };
  }
  if (module.type === "reactor" && module.perWeapon) {
    module = { ...module, energyPerSecond: module.energyPerSecond + module.perWeapon * touching("weapon") };
  }
  if (module.type === "shield" || module.type === "thrusters") {
    for (const { booster } of boostsFor(ship, owned)) {
      const b = booster.boost;
      if (module.type === "thrusters") {
        if (b.kind === "vanes") module = { ...module, vanes: b };
        if (b.kind === "coil") module = { ...module, upkeep: Math.max(0.5, module.upkeep! - b.discount) };
      } else if (b.kind === "spacer") {
        module = { ...module, capacity: module.capacity + b.capacity, extraCapacity: b.capacity };
      } else if (b.kind === "fuse") {
        module = { ...module, fuse: b.progress };
      } else if (b.kind === "braid") {
        const cost = (value: number) => Math.min(value, Math.max(0.5, value - b.shield));
        module = { ...module, energyPerPoint: cost(module.energyPerPoint),
          ...(module.overclock && { overclock: { ...module.overclock, energyPerPoint: cost(module.overclock.energyPerPoint) } }) };
      } else if (b.kind === "coil") {
        // Any neighbouring coil may supply the dodge, but a shield gets one bonus.
        const target = ship.installed.find(m => m.uid === owned.uid)!;
        const coils = ship.installed.filter(m => m.module.id === booster.id && adjacent(m, target));
        const drives = ship.installed.filter(m => m.module.type === "thrusters" && m.module.upkeep &&
          coils.some(coil => adjacent(coil, m))).map(m => m.uid);
        module = { ...module, slipstream: { drives, seconds: b.seconds, progress: b.progress } };
      }
    }
  }
  const effects = effectsOf(ship);
  for (const effect of effects) {
    if (effect.kind === "gel" && module.type === "dronePort" && module.action.kind === "strike" && module.action.overheat) {
      module = { ...module, upkeep: round(module.upkeep + 0.2) };
    }
    if (module.type === "reactor") {
      if (effect.kind === "auxCoil" && ship.installed.find(m => m.module.type === "reactor")?.uid === owned.uid) {
        module = { ...module, energyPerSecond: module.energyPerSecond + effect.output,
          startingEnergy: Math.min(module.energyCap, module.startingEnergy + effect.start) };
      }
      if (effect.kind === "tuning") {
        // D54 follows installation order. Moving a reactor preserves its position in that order.
        const first = ship.installed.find(m => m.module.type === "reactor")?.uid === owned.uid;
        module = { ...module, secondsPerFuel: round(module.secondsPerFuel * effect.fuelFactor),
          energyPerSecond: module.energyPerSecond + (first ? effect.output : 0),
          energyCap: module.energyCap + (first ? effect.capacity : 0) };
      }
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
      if (effect.kind === "harmonizer") {
        module = { ...module, restoreSeconds: module.restoreSeconds * effect.interval,
          ...(module.overclock && { overclock: { ...module.overclock, restoreSeconds: module.overclock.restoreSeconds * effect.interval } }) };
      }
      if (effect.kind === "trace" && module.weakens) module = { ...module, weakens: module.weakens * effect.factor };
      if (effect.kind === "shieldRate" && module.restoreSeconds) {
        const faster = (seconds: number) => Math.max(0.1, Math.round(seconds * effect.factor * 10) / 10);
        module = { ...module, restoreSeconds: faster(module.restoreSeconds),
          energyPerPoint: round(module.energyPerPoint * faster(module.restoreSeconds) / module.restoreSeconds),
          ...(module.overclock && { overclock: { ...module.overclock, restoreSeconds: faster(module.overclock.restoreSeconds),
            energyPerPoint: round(module.overclock.energyPerPoint * faster(module.overclock.restoreSeconds) / module.overclock.restoreSeconds) } }) };
      }
      if (effect.kind === "shieldCapacity") module = { ...module, capacity: module.capacity + effect.amount };
    } else if (module.type === "weapon") {
      if (effect.kind === "trace") {
        const f = effect.factor;
        module = { ...module,
          ...(module.vulnerableSeconds && { vulnerableSeconds: module.vulnerableSeconds * f }),
          ...(module.weakSeconds && { weakSeconds: module.weakSeconds * f }),
          ...(module.slow && { slow: { ...module.slow, seconds: module.slow.seconds * f } }),
          ...(module.stun && { stun: { ...module.stun, seconds: module.stun.seconds * f } }),
          ...(module.brownout && { brownout: { ...module.brownout, seconds: module.brownout.seconds * f } }),
          ...(module.trait?.kind === "breaker" && { trait: { ...module.trait, pauseSeconds: module.trait.pauseSeconds * f } }),
        };
      }
      if (effect.kind === "overheatStacks" && module.overheat) {
        const cycle = Math.max(0.1, Math.round(module.cooldownSeconds * (effect.interval ?? 1) * 10) / 10);
        module = { ...module, overheat: module.overheat + effect.amount,
          ...(effect.interval && { cooldownSeconds: cycle, energyPerShot: round(module.energyPerShot * cycle / module.cooldownSeconds) }) };
      }
      if (effect.kind === "energyWeapons" && module.ammoPerShot === 0) {
        const scaled = module.cooldownSeconds * effect.cooldownFactor;
        const cooldownSeconds = module.cooldownSeconds !== baseModuleCooldown ? Math.round(scaled * 10) / 10 : round(scaled);
        // What that leaves uneven is taken up to the next half a second.
        const perSecond = Math.ceil(((module.energyPerShot + effect.energyPerShot) / cooldownSeconds) * 2 - 1e-9) / 2;
        module = { ...module, cooldownSeconds, energyPerShot: round(perSecond * cooldownSeconds) };
      }
      if (effect.kind === "kineticWeapons" && module.ammoPerShot > 0) {
        module = { ...module, damage: module.damage + effect.damage };
      }
    }
  }
  if (module.type === "reactor" && module.energyCap < 0) module = { ...module, energyCap: 0 };
  // Flat costs apply after any cooldown rounding, regardless of inventory order.
  for (const effect of effects) {
    if (module.type === "weapon" && ((effect.kind === "gel" && module.overheat) ||
        (effect.kind === "focus" && !module.ammoPerShot))) {
      module = { ...module, energyPerShot: module.energyPerShot + effect.energy };
    }
  }
  // These depend on what else is installed.
  if (module.type === "weapon") {
    const lone = module.loneFactor && placed && !ship.installed.some(m => m.module.type === "weapon" && m.uid !== owned.uid);
    const factor = (lone ? module.loneFactor! : 1) * (owned.doubled ? 2 : 1);
    if (factor !== 1) module = { ...module, damage: module.damage * factor };
    if (ship.vow === owned.uid) module = { ...module, damage: Math.round(module.damage * vowFactor), vowed: true };
    if (owned.graft) module = { ...module, graft: owned.graft, ...(owned.graft === "spark" && { openingCharge: 1 }) };
    if (owned.loan !== undefined) module = { ...module, loan: owned.loan };
  }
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

/** Both guns' damage and costs at the slower cooldown, on one trigger (T296). */
export function combineBarrels(fused: Weapon, one: Weapon, two: Weapon): Weapon {
  const cooldownSeconds = Math.max(one.cooldownSeconds, two.cooldownSeconds);
  // What that leaves uneven is taken up to the next half an energy a second.
  const perSecond = Math.ceil((one.energyPerShot + two.energyPerShot) / cooldownSeconds * 2 - 1e-9) / 2;
  const { id, name, shape, price, barrels } = fused;
  const openingCharge = Math.min(one.openingCharge ?? 0, two.openingCharge ?? 0);
  return {
    ...one, id, name, shape, price, ...(barrels && { barrels }),
    cooldownSeconds,
    energyPerShot: round(perSecond * cooldownSeconds),
    ammoPerShot: one.ammoPerShot + two.ammoPerShot,
    openingCharge,
    second: two,
  };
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
  const supplies = ship.items.length + (ship.delivery?.space ?? 0) + (ship.passenger?.space ?? 0) + droneUnits * droneUnitSize + fuel + ammo * ammoSize(ship) + stowedCargo(ship);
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

/** Dedicated fuel and ammo bays cannot hold ship mods or packed equipment. */
export function cargoOverflow(ship: Ship, hold: Hold): number {
  const { used, size } = openCargo(ship, hold);
  return Math.max(0, used - size);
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
  const taken = new Set([...cells, ...design.sealed ?? []].map(key));
  const deck = design.deck;
  const frame = deck && playerFrame(deck.seed);
  const rows = design.grid.length;
  const columns = Math.max(...design.grid.map((row) => row.length));
  const spots = new Map<string, Cell>();
  for (const { x, y } of cells) {
    for (const spot of [{ x: x - 1, y }, { x: x + 1, y }, { x, y: y - 1 }, { x, y: y + 1 }]) {
      const wide = Math.max(columns, spot.x + 1) + (spot.x < 0 ? 1 : 0);
      const tall = Math.max(rows, spot.y + 1) + (spot.y < 0 ? 1 : 0);
      if (deck && frame) {
        const left = deck.x + spot.x * deck.pitch, top = deck.y + spot.y * deck.pitch;
        // Reinforced wing bays stay separated even after repeated expansions.
        if (deck.bays && !onMainDeck(top, deck.pitch)) continue;
        if (!insideFrame(frame, left, top, deck.pitch)) continue;
      }
      if (!taken.has(key(spot)) && wide <= Math.max(columns, maxGrid.columns) && tall <= Math.max(rows, maxGrid.rows)) {
        spots.set(key(spot), spot);
      }
    }
  }
  return [...spots.values()];
}

/** The detached weapon bays end at y=8 or start at y=40 in hull pixels, and keep a gap of 4. */
export const onMainDeck = (top: number, pitch: number) => top >= 12 && top + pitch <= 36;

/** Adds a cell to the hull. Growing left or up moves everything else over. */
export function extendGrid(ship: Ship, x: number, y: number): Ship {
  if (!extensionSpots(ship).some((spot) => spot.x === x && spot.y === y)) {
    throw new Rejected("A new cell must touch the ship and fit inside the main hull");
  }
  return addDeckCells(ship, [{ x, y }]);
}

/** Groups of cells joined edge to edge. */
function pieces(cells: readonly Cell[]): number {
  const left = new Set(cells.map(key));
  let found = 0;
  for (const cell of cells) {
    if (!left.delete(key(cell))) continue;
    found++;
    const open = [cell];
    for (let at = open.pop(); at; at = open.pop()) {
      for (const next of [{ x: at.x - 1, y: at.y }, { x: at.x + 1, y: at.y }, { x: at.x, y: at.y - 1 }, { x: at.x, y: at.y + 1 }]) {
        if (left.delete(key(next))) open.push(next);
      }
    }
  }
  return found;
}

/**
 * Whether a cell can be taken off the deck: empty, not part of fitted hardware, and not holding
 * two parts of the deck together.
 */
export function canLift(ship: Ship, cell: Cell): boolean {
  const cells = cellsOf(ship.design.grid);
  if (!cells.some(c => c.x === cell.x && c.y === cell.y)) return false;
  if (ship.installed.some(m => cellsAt(m.module, m.x, m.y, m.rotation).some(c => c.x === cell.x && c.y === cell.y))) return false;
  const { deck, parts = [] } = ship.design;
  const at = deck ? { x: deck.x + cell.x * deck.pitch, y: deck.y + cell.y * deck.pitch } : cell;
  if (parts.some(part => !part.fixed && part.cells.some(c => c.x === at.x && c.y === at.y))) return false;
  const rest = cells.filter(c => c.x !== cell.x || c.y !== cell.y);
  return rest.length > 0 && pieces(rest) <= pieces(cells);
}

const withoutCell = (ship: Ship, cell: Cell): Ship => ({
  ...ship,
  design: {
    ...ship.design,
    grid: ship.design.grid.map((row, y) => y === cell.y ? row.slice(0, cell.x) + "." + row.slice(cell.x + 1) : row),
    // A mark stays with the cell it was on, and leaves with it.
    ...(ship.design.reserved && { reserved: ship.design.reserved.filter(r => r.x !== cell.x || r.y !== cell.y) }),
  },
});

/** Where a lifted cell can be put down, which is never where it came from. */
export function moveSpots(ship: Ship, from: Cell): Cell[] {
  if (!canLift(ship, from)) return [];
  return extensionSpots(withoutCell(ship, from)).filter(c => c.x !== from.x || c.y !== from.y);
}

/** Moves an empty cell to another place on the edge of the deck. */
export function moveCell(ship: Ship, from: Cell, to: Cell): Ship {
  if (!canLift(ship, from)) throw new Rejected("That cell can't be moved");
  if (!moveSpots(ship, from).some(c => c.x === to.x && c.y === to.y)) {
    throw new Rejected("A cell must be put on the edge of the deck, inside the main hull");
  }
  return addDeckCells(withoutCell(ship, from), [to]);
}

/** Deck cells with nothing in them. */
export function emptyCells(ship: Ship): Cell[] {
  const taken = new Set(ship.installed.flatMap(coveredCells).map(key));
  return cellsOf(ship.design.grid).filter(cell => !taken.has(key(cell)));
}

/** Takes empty cells off the deck for good. */
export function sealCells(ship: Ship, cells: readonly Cell[], by: Sealing): Ship {
  const empty = new Set(emptyCells(ship).map(key));
  const chosen = new Set(cells.map(key));
  if (chosen.size !== cells.length || ![...chosen].every(cell => empty.has(cell))) {
    throw new Rejected("Only empty deck cells can be given up");
  }
  return cells.reduce<Ship>((after, cell) => {
    const without = withoutCell(after, cell);
    return { ...without, design: { ...without.design, sealed: [...without.design.sealed ?? [], { x: cell.x, y: cell.y, by }] } };
  }, ship);
}

/** Takes a ship part's cells off the grid, and trims what that leaves empty round the edge. Nothing
 * may stand on them. The deck moves with the trim, so every other cell keeps its place on the hull. */
export function removeDeckCells(ship: Ship, gone: readonly Cell[]): Ship {
  if (!gone.length) return ship;
  const off = new Set(gone.map(key));
  const stays = <T extends Cell>(list: readonly T[]) => list.filter(cell => !off.has(key(cell)));
  const cells = stays(cellsOf(ship.design.grid)), sealed = stays(ship.design.sealed ?? []);
  const all = [...cells, ...sealed];
  const dx = Math.min(...all.map(c => c.x)), dy = Math.min(...all.map(c => c.y));
  const move = <T extends Cell>(list: readonly T[]) => list.map(c => ({ ...c, x: c.x - dx, y: c.y - dy }));
  const kept = new Set(move(cells).map(key));
  const width = Math.max(...move(all).map(c => c.x)) + 1;
  const grid = Array.from({ length: Math.max(...move(all).map(c => c.y)) + 1 }, (_, y) =>
    Array.from({ length: width }, (_, x) => (kept.has(key({ x, y })) ? "#" : ".")).join(""));
  const { design } = ship;
  return {
    ...ship,
    design: { ...design, grid,
      ...(design.reserved && { reserved: move(stays(design.reserved)) }),
      ...(design.sealed && { sealed: move(sealed) }),
      ...(design.deck && { deck: { ...design.deck, x: design.deck.x + dx * design.deck.pitch, y: design.deck.y + dy * design.deck.pitch } }),
    },
    installed: move(ship.installed),
  };
}

/** Adds cells anywhere around the grid. Callers check that they are legal. */
export function addDeckCells(ship: Ship, extra: Cell[]): Ship {
  const all = [...cellsOf(ship.design.grid), ...extra];
  const shift = { x: -Math.min(0, ...extra.map(c => c.x)), y: -Math.min(0, ...extra.map(c => c.y)) };
  const columns = Math.max(...ship.design.grid.map(row => row.length), ...extra.map(c => c.x + 1)) + shift.x;
  const rows = Math.max(ship.design.grid.length, ...extra.map(c => c.y + 1)) + shift.y;
  const cells = new Set(all.map(cell => key({ x: cell.x + shift.x, y: cell.y + shift.y })));
  const grid = Array.from({ length: rows }, (_, row) =>
    Array.from({ length: columns }, (_, column) => (cells.has(key({ x: column, y: row })) ? "#" : ".")).join(""),
  );
  return {
    ...ship,
    design: { ...ship.design, grid,
      ...(ship.design.reserved && { reserved: ship.design.reserved.map(r => ({ ...r, x: r.x + shift.x, y: r.y + shift.y })) }),
      ...(ship.design.sealed && { sealed: ship.design.sealed.map(c => ({ ...c, x: c.x + shift.x, y: c.y + shift.y })) }),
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
