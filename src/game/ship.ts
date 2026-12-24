/** Rows of a grid or module shape, top to bottom. `#` is a cell, `.` is empty. */
export type Shape = readonly string[];

export interface Cell {
  x: number;
  y: number;
}

export interface Reactor {
  type: "reactor";
  id: string;
  name: string;
  shape: Shape;
  energyPerSecond: number;
  /** Stored energy stops growing here, and the reactor stops burning fuel. */
  energyCap: number;
  /** Energy at the start of every battle. */
  startingEnergy: number;
  /** The reactor burns 1 fuel every this many seconds of combat while it produces energy. */
  secondsPerFuel: number;
}

export interface Weapon {
  type: "weapon";
  id: string;
  name: string;
  shape: Shape;
  damage: number;
  cooldownSeconds: number;
  energyPerShot: number;
}

export interface CargoBay {
  type: "cargoBay";
  id: string;
  name: string;
  shape: Shape;
  capacity: number;
}

export type Module = Reactor | Weapon | CargoBay;
export type ModuleType = Module["type"];

export interface ShipDesign {
  id: string;
  name: string;
  description: string;
  maxHull: number;
  grid: Shape;
}

export interface InstalledModule {
  module: Module;
  /** Grid position of the top-left corner of the module's shape. */
  x: number;
  y: number;
}

export interface Ship {
  design: ShipDesign;
  hull: number;
  modules: InstalledModule[];
}

export function cellsOf(shape: Shape): Cell[] {
  return shape.flatMap((row, y) => [...row].flatMap((char, x) => (char === "#" ? [{ x, y }] : [])));
}

/** Grid cells the installed module covers. */
export function coveredCells({ module, x, y }: InstalledModule): Cell[] {
  return cellsOf(module.shape).map((cell) => ({ x: cell.x + x, y: cell.y + y }));
}

export function cargoCapacity(ship: Ship): number {
  return ship.modules.reduce(
    (total, { module }) => total + (module.type === "cargoBay" ? module.capacity : 0),
    0,
  );
}

/**
 * Places the modules on the grid without overlaps, trying every position in reading order.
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
        const cells = coveredCells({ module, x, y }).map(key);
        if (!cells.every((cell) => free.has(cell))) continue;
        cells.forEach((cell) => free.delete(cell));
        const rest = place(index + 1);
        if (rest) return [{ module, x, y }, ...rest];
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
    throw new Error(`${modules.map((module) => module.name).join(", ")} don't fit in the ${design.name}`);
  }
  return { design, hull: design.maxHull, modules: installed };
}

function key({ x, y }: Cell): string {
  return `${x},${y}`;
}
