import { describe, expect, it } from "vitest";
import { baseModule, buildShip, cargoCapacity, coveredCells, fitModules, type Module, type Shape } from "./ship";
import { portShields } from "../content/modules/shields";
import { portThrusters } from "../content/modules/thrusters";

function cargoBay(shape: Shape, capacity = 10): Module {
  return { type: "cargoBay", id: shape.join("/"), name: `Bay ${shape.join("/")}`, price: 16, shape, capacity };
}

const square = cargoBay(["##", "##"]);
const bar = cargoBay(["###"]);

describe("fitModules", () => {
  it("fills the grid exactly when the modules cover every cell", () => {
    const placed = fitModules(["###", "###"], [bar, bar]);
    expect(placed?.flatMap(coveredCells)).toHaveLength(6);
  });

  it("returns undefined when the grid is one cell too small", () => {
    expect(fitModules(["###", "##."], [bar, bar])).toBeUndefined();
  });

  it("never places modules on empty cells of the grid or on each other", () => {
    const grid = [".##.", "####", ".##."];
    const placed = fitModules(grid, [square, cargoBay(["#"]), cargoBay(["##"])]);
    expect(placed).toBeDefined();
    const cells = placed?.flatMap(coveredCells).map(({ x, y }) => `${x},${y}`) ?? [];
    expect(new Set(cells).size).toBe(7);
    for (const cell of cells) {
      const [x = -1, y = -1] = cell.split(",").map(Number);
      expect(grid[y]?.[x]).toBe("#");
    }
  });

  it("moves an earlier module when that makes room for a later one", () => {
    // The pair fits at the top left, but then the column has no room left.
    const placed = fitModules(["###", "#.."], [cargoBay(["##"]), cargoBay(["#", "#"])]);
    expect(placed?.map(({ x, y }) => ({ x, y }))).toEqual([
      { x: 1, y: 0 },
      { x: 0, y: 0 },
    ]);
  });
});

describe("buildShip", () => {
  const design = { id: "test", name: "Test", description: "", maxHull: 20, grid: ["####"] };

  it("starts at full hull", () => {
    expect(buildShip(design, [cargoBay(["##"])]).hull).toBe(20);
  });

  it("rejects modules that don't fit", () => {
    expect(() => buildShip(design, [bar, bar])).toThrow("don't fit in the Test");
  });

  it("adds up the capacity of every cargo bay", () => {
    const ship = buildShip(design, [cargoBay(["#"], 15), cargoBay(["#"], 25)]);
    expect(cargoCapacity(ship)).toBe(40);
  });
});

describe("upgrading a shield or thrusters", () => {
  const upgraded = (modules: readonly Module[], id: string, upgrades: number) =>
    baseModule({ uid: 1, module: modules.find((module) => module.id === id)!, upgrades });

  it("develops capacity and recovery independently", () => {
    const capacity = (id: string) =>
      [0, 1, 2].map((level) => {
        const shield = upgraded(portShields, id, level);
        return shield.type === "shield" ? shield.capacity : 0;
      });
    expect(capacity("deflector-screen")).toEqual([2, 3, 4]);
    expect(capacity("ablative-shell")).toEqual([4, 6, 10]);
    expect(capacity("heavy-screen")).toEqual([5, 8, 11]);
    expect(capacity("pip-screen")).toEqual([1, 1, 1]);
  });

  it("gives the emergency bubble cheaper protection", () => {
    expect(upgraded(portShields, "emergency-bubble", 1)).toMatchObject({ emergency: { points: 7, energy: 4 } });
    const bubble = upgraded(portShields, "emergency-bubble", 2);
    expect(bubble.type === "shield" && bubble.emergency?.points).toBe(12);
  });

  it("tunes passive and powered jets separately", () => {
    const evasion = (id: string) =>
      [0, 1, 2].map((level) => {
        const drive = upgraded(portThrusters, id, level);
        return drive.type === "thrusters" ? drive.evasion : 0;
      });
    expect(evasion("vector-jets")).toEqual([0.25, 0.36, 0.48]);
    expect(evasion("drift-fins")).toEqual([0.1, 0.2, 0.28]);
    expect(upgraded(portThrusters, "micro-jets", 1)).toMatchObject({ perSmallModule: { evasion: 0.12, max: 0.36 } });
    expect(upgraded(portThrusters, "micro-jets", 2)).toMatchObject({ evasion: 0.16, perSmallModule: { max: 0.48 } });
  });
});

it("retains a recovered screen’s rolled capacity and footprint across refits", () => {
  const module = { ...portShields[0]!, id: "salvaged-screen-patrol", name: "Patrol shield", capacity: 7, restoreSeconds: 5, energyPerPoint: 5 };
  const second = baseModule({ module, uid: 3, upgrades: 2 });
  expect(second).toMatchObject({ name: "Refined Patrol shield", capacity: 11, energyPerPoint: 3, restoreSeconds: 3, shape: module.shape });
});
