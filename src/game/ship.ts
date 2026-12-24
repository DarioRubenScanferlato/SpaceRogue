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
  /** Fuel gathered after every jump, if there is cargo space. */
  | { kind: "fuelPerJump"; amount: number }
  | { kind: "energyCap"; amount: number }
  | { kind: "startingEnergy"; amount: number }
  /** Multiplies the seconds a reactor runs on 1 fuel. */
  | { kind: "fuelBurn"; secondsFactor: number }
  | { kind: "energyWeapons"; cooldownFactor: number; energyPerShot: number }
  | { kind: "kineticWeapons"; damage: number; ammoSize: number };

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

/** Extra behaviour of a weapon. Combat isn't built, so these only describe the weapon. */
export type WeaponTrait =
  | { kind: "extraShotAtFullEnergy" }
  | { kind: "bonusBelowHalfHull"; damage: number }
  | { kind: "ramp"; step: number; max: number };

export interface Weapon extends ModuleBase {
  type: "weapon";
  damage: number;
  shots: number;
  cooldownSeconds: number;
  /** Energy per volley. */
  energyPerShot: number;
  /** Ammo per volley. */
  ammoPerShot: number;
  trait?: WeaponTrait;
}

export interface CargoBay extends ModuleBase {
  type: "cargoBay";
  capacity: number;
  effects?: readonly Effect[];
}

export interface Thrusters extends ModuleBase {
  type: "thrusters";
  effects: readonly Effect[];
}

export interface Utility extends ModuleBase {
  type: "utility";
  effects: readonly Effect[];
}

export type Module = Reactor | Weapon | CargoBay | Thrusters | Utility;
export type ModuleType = Module["type"];

export interface Item {
  id: string;
  name: string;
  price: number;
  effects: readonly Effect[];
}

export interface ShipDesign {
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
  upgraded: boolean;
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
  nextUid: number;
}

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

/** True when every cell is on the grid and no other module uses it. */
export function canPlace(ship: Ship, uid: number, module: Module, x: number, y: number, rotation: Rotation): boolean {
  const grid = new Set(cellsOf(ship.design.grid).map(key));
  const taken = new Set(ship.installed.filter((other) => other.uid !== uid).flatMap(coveredCells).map(key));
  return cellsAt(module, x, y, rotation).every((cell) => grid.has(key(cell)) && !taken.has(key(cell)));
}

/** True when the module fits in the free cells somewhere, in any rotation. */
export function hasRoomFor(ship: Ship, module: Module): boolean {
  const rows = ship.design.grid.length;
  const columns = Math.max(...ship.design.grid.map((row) => row.length));
  for (const rotation of [0, 1, 2, 3] as const) {
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < columns; x++) {
        if (canPlace(ship, -1, module, x, y, rotation)) return true;
      }
    }
  }
  return false;
}

/** What an upgrade does to each kind of module. */
export function upgradedModule(module: Module): Module {
  switch (module.type) {
    case "reactor":
      return { ...module, energyPerSecond: module.energyPerSecond + 1, energyCap: module.energyCap + 2 };
    case "weapon":
      return { ...module, damage: module.damage + 1 };
    case "cargoBay":
      return { ...module, capacity: module.capacity + 15 };
    case "thrusters":
    case "utility":
      return { ...module, effects: module.effects.map(strongerEffect) };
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
    default:
      return effect;
  }
}

/** The module as it is, with its upgrade but without the rest of the ship. */
export function baseModule({ module, upgraded }: OwnedModule): Module {
  return upgraded ? upgradedModule(module) : module;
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
      if (effect.kind === "energyCap") module = { ...module, energyCap: module.energyCap + effect.amount };
      if (effect.kind === "startingEnergy") {
        // An effect can't push the store below empty.
        module = { ...module, startingEnergy: Math.max(0, module.startingEnergy + effect.amount) };
      }
      if (effect.kind === "fuelBurn") {
        module = { ...module, secondsPerFuel: round(module.secondsPerFuel * effect.secondsFactor) };
      }
    } else if (module.type === "weapon") {
      if (effect.kind === "energyWeapons" && module.ammoPerShot === 0) {
        module = {
          ...module,
          cooldownSeconds: round(module.cooldownSeconds * effect.cooldownFactor),
          energyPerShot: module.energyPerShot + effect.energyPerShot,
        };
      }
      if (effect.kind === "kineticWeapons" && module.ammoPerShot > 0) {
        module = { ...module, damage: module.damage + effect.damage };
      }
    }
  }
  return module;
}

export function maxHull(ship: Ship): number {
  return effectsOf(ship).reduce(
    (total, effect) => total + (effect.kind === "maxHull" ? effect.amount : 0),
    ship.design.maxHull,
  );
}

export function cargoCapacity(ship: Ship): number {
  const bays = ship.installed.reduce((total, owned) => {
    const module = baseModule(owned);
    return total + (module.type === "cargoBay" ? module.capacity : 0);
  }, 0);
  return effectsOf(ship).reduce((total, effect) => total + (effect.kind === "cargo" ? effect.amount : 0), bays);
}

/** Cargo space one unit of ammo takes. */
export function ammoSize(ship: Ship): number {
  return effectsOf(ship).reduce((size, effect) => size + (effect.kind === "kineticWeapons" ? effect.ammoSize : 0), 1);
}

/** Cargo space in use. One unit of fuel takes one unit of space. */
export function cargoUsed(ship: Ship, fuel: number, ammo: number): number {
  return fuel + ammo * ammoSize(ship);
}

export function jumpCost(ship: Ship, baseCost: number): number {
  const change = effectsOf(ship).reduce((sum, effect) => sum + (effect.kind === "jumpCost" ? effect.amount : 0), 0);
  return Math.max(1, baseCost + change);
}

export function fuelPerJump(ship: Ship): number {
  return effectsOf(ship).reduce((sum, effect) => sum + (effect.kind === "fuelPerJump" ? effect.amount : 0), 0);
}

/**
 * Places the modules on the grid without overlaps, unturned, trying every position in reading order.
 * Returns undefined if they can't all fit.
 */
export function fitModules(grid: Shape, modules: readonly Module[]): InstalledModule[] | undefined {
  const free = new Set(cellsOf(grid).map(key));
  const width = Math.max(...grid.map((row) => row.length));

  function place(index: number): InstalledModule[] | undefined {
    const module = modules[index];
    if (!module) return [];
    for (let y = 0; y < grid.length; y++) {
      for (let x = 0; x < width; x++) {
        const cells = cellsAt(module, x, y).map(key);
        if (!cells.every((cell) => free.has(cell))) continue;
        cells.forEach((cell) => free.delete(cell));
        const rest = place(index + 1);
        if (rest) return [{ uid: index + 1, module, upgraded: false, x, y, rotation: 0 }, ...rest];
        cells.forEach((cell) => free.add(cell));
      }
    }
    return undefined;
  }

  return place(0);
}

export function buildShip(design: ShipDesign, modules: readonly Module[]): Ship {
  const installed = fitModules(design.grid, modules);
  if (!installed) {
    throw new Rejected(`${modules.map((module) => module.name).join(", ")} don't fit in the ${design.name}`);
  }
  return { design, hull: design.maxHull, installed, stowed: [], items: [], buffs: [], nextUid: modules.length + 1 };
}

function key({ x, y }: Cell): string {
  return `${x},${y}`;
}

function round(value: number): number {
  return Math.round(value * 100) / 100;
}
