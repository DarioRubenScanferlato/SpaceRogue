import { describe, expect, it } from "vitest";
import { buildShip, cargoCapacity, coveredCells, fitModules, type Module, type Shape } from "./ship";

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
