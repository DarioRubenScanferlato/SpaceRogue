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

  it("adds half of a shield's points each time, rounded up", () => {
    const capacity = (id: string) =>
      [0, 1, 2].map((level) => {
        const shield = upgraded(portShields, id, level);
        return shield.type === "shield" ? shield.capacity : 0;
      });
    expect(capacity("deflector-screen")).toEqual([2, 3, 4]);
    expect(capacity("ablative-shell")).toEqual([6, 9, 12]);
    expect(capacity("heavy-screen")).toEqual([5, 8, 11]);
    expect(capacity("pip-screen")).toEqual([1, 2, 3]);
  });

  it("adds half of an emergency bubble's points", () => {
    expect(upgraded(portShields, "emergency-bubble", 1)).toMatchObject({ emergency: { points: 8 } });
    const bubble = upgraded(portShields, "emergency-bubble", 2);
    expect(bubble.type === "shield" && bubble.emergency?.points).toBe(11);
  });

  it("adds half of the thrusters' evasion each time", () => {
    const evasion = (id: string) =>
      [0, 1, 2].map((level) => {
        const drive = upgraded(portThrusters, id, level);
        return drive.type === "thrusters" ? drive.evasion : 0;
      });
    expect(evasion("vector-jets")).toEqual([0.25, 0.375, 0.5]);
    expect(evasion("drift-fins")).toEqual([0.1, 0.15, 0.2]);
    expect(upgraded(portThrusters, "micro-jets", 1)).toMatchObject({ perSmallModule: { evasion: 0.12, max: 0.36 } });
    expect(upgraded(portThrusters, "micro-jets", 2)).toMatchObject({ evasion: 0.16, perSmallModule: { max: 0.48 } });
  });
});
