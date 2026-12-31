import { describe, expect, it } from "vitest";
import { defaultRun } from "../content/run";
import { placeModule, swapModules } from "./port";
import { applyAction, createRun, type RunState } from "./run";
import { buildShip, coveredCells, type Module, type Position, type Ship, type Shape } from "./ship";

const { startingModules } = defaultRun;
const gun = startingModules.weapons[0]!;
const reactor = startingModules.reactors[0]!;
const hold = startingModules.cargoBays[0]!;
/** A module of a kind, cut to the shape a case needs. */
const as = <M extends Module>(module: M, shape: Shape): M => ({ ...module, shape });

/** A ship with each module put where the case says, in order, from uid 1. */
function ship(grid: Shape, parts: [Module, Position][], reserved?: Ship["design"]["reserved"]): Ship {
  const empty = buildShip({ id: "test", name: "Test", description: "", maxHull: 20, grid, ...(reserved && { reserved }) }, []);
  return { ...empty, installed: parts.map(([module, spot], i) => ({ uid: i + 1, module, upgrades: 0, ...spot })) };
}
const at = (x: number, y: number, rotation: Position["rotation"] = 0): Position => ({ x, y, rotation });
const cells = (s: Ship, uid: number) =>
  coveredCells(s.installed.find((m) => m.uid === uid)!).map((c) => `${c.x},${c.y}`).sort();

describe("swapping two modules", () => {
  it("exchanges equal shapes and keeps upgrades and reactors", () => {
    const before = ship(["###"], [[as(gun, ["#"]), at(0, 0)], [as(hold, ["#"]), at(2, 0)]]);
    Object.assign(before.installed[0]!, { upgrades: 2, reactorUid: 9 });
    const after = swapModules(before, 1, 2);
    expect(cells(after, 1)).toEqual(["2,0"]);
    expect(cells(after, 2)).toEqual(["0,0"]);
    expect(after.installed.map((m) => m.uid)).toEqual([1, 2]);
    expect(after.installed[0]).toMatchObject({ upgrades: 2, reactorUid: 9 });
  });

  it("uses a free cell beside a smaller module for the larger one", () => {
    const after = swapModules(ship(["####"], [[as(gun, ["#"]), at(0, 0)], [as(hold, ["##"]), at(2, 0)]]), 1, 2);
    expect(cells(after, 2)).toEqual(["0,0", "1,0"]);
    expect(["2,0", "3,0"]).toContain(cells(after, 1)[0]);
  });

  it("changes nothing when that one cell is taken", () => {
    const before = ship(["####"], [[as(gun, ["#"]), at(0, 0)], [as(hold, ["##"]), at(2, 0)], [as(reactor, ["#"]), at(1, 0)]]);
    const same = structuredClone(before);
    expect(() => swapModules(before, 1, 2)).toThrow(`${gun.name} and ${hold.name} can't trade places`);
    expect(before).toEqual(same);
  });

  it("turns a module when that is the only way it fits", () => {
    const after = swapModules(ship(["##.", "..#", "..#"], [[as(gun, ["#"]), at(2, 1)], [as(hold, ["##"]), at(0, 0)]]), 1, 2);
    expect(cells(after, 2)).toEqual(["2,1", "2,2"]);
    expect(cells(after, 1)).toHaveLength(1);
    expect(cells(after, 1)[0]).toMatch(/,0$/);
  });

  it("keeps reserved cells for the module they are for", () => {
    const before = ship(["###"], [[as(gun, ["#"]), at(0, 0)], [as(hold, ["#"]), at(2, 0)]], [{ x: 0, y: 0, type: "weapon" }]);
    expect(() => swapModules(before, 1, 2)).toThrow("W cells only accept weapons.");
    expect(() => swapModules(before, 2, 1)).toThrow("W cells only accept weapons.");
  });

  it("wants two different installed modules", () => {
    const before = ship(["##"], [[as(gun, ["#"]), at(0, 0)]]);
    expect(() => swapModules(before, 1, 1)).toThrow("another module");
    expect(() => swapModules(before, 1, 7)).toThrow("isn't on the grid");
    expect(() => placeModule(before, { uid: 1, ...at(1, 0) })).not.toThrow();
  });
});

describe("swapping as an action", () => {
  const docked = ship(["###"], [[as(reactor, ["#"]), at(0, 0)], [as(hold, ["#"]), at(2, 0)]]);
  const state = (stage: RunState["stage"]): RunState => ({ ...createRun(defaultRun, 1), stage });
  const action = { type: "swapModules", uid: 1, other: 2 } as const;

  it("works at a rest stop", () => {
    const after = applyAction(defaultRun, state({ name: "rest", ship: docked }), action);
    if (after.stage.name !== "rest") throw new Error("Left the rest stop");
    expect(cells(after.stage.ship, 1)).toEqual(["2,0"]);
  });

  it("is refused on the way", () => {
    expect(() => applyAction(defaultRun, state({ name: "travel", ship: docked }), action)).toThrow("You aren't docked");
  });
});
