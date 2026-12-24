import { describe, expect, it } from "vitest";
import { cellsOf, fitModules } from "../game/ship";
import { defaultRun } from "./run";

const { startingShips, startingModules, startingFuel } = defaultRun;

describe("starting content", () => {
  it("fits every combination of starting modules in every starting ship", () => {
    for (const design of startingShips) {
      for (const reactor of startingModules.reactors) {
        for (const weapon of startingModules.weapons) {
          for (const cargoBay of startingModules.cargoBays) {
            const placed = fitModules(design.grid, [reactor, weapon, cargoBay]);
            expect(placed, `${design.name}: ${reactor.name}, ${weapon.name}, ${cargoBay.name}`).toBeDefined();
          }
        }
      }
    }
  });

  it("gives every starting cargo bay room for the starting fuel", () => {
    for (const cargoBay of startingModules.cargoBays) {
      expect(cargoBay.capacity, cargoBay.name).toBeGreaterThanOrEqual(startingFuel);
    }
  });

  it("gives a starting cargo bay with more cells more capacity", () => {
    const capacities = [...startingModules.cargoBays]
      .sort((a, b) => cellsOf(a.shape).length - cellsOf(b.shape).length)
      .map(({ capacity }) => capacity);
    expect(capacities).toEqual([...capacities].sort((a, b) => a - b));
  });

  it("uses unique ids", () => {
    const { reactors, weapons, cargoBays } = startingModules;
    const ids = [...startingShips, ...reactors, ...weapons, ...cargoBays].map(({ id }) => id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});
