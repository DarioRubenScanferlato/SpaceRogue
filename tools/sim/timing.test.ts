import { expect, it } from "vitest";
import { plasmaSpark } from "../../src/content/modules/weapons";
import { betaRun } from "../../src/content/run";
import { createBattle, spareRate } from "../../src/game/battle";
import { buildShip } from "../../src/game/ship";
import { compareTiming, fixedOpenings } from "./timing";

function start() {
  const { reactors, cargoBays } = betaRun.startingModules;
  const ship = buildShip({ name: "Test", id: "test", maxHull: 30, description: "", grid: Array(3).fill("######") },
    [reactors[0], cargoBays[0], plasmaSpark, betaRun.port.modules.find(m => m.id === "vector-jets")!]);
  return createBattle(ship, betaRun.enemies.find(e => e.id === "scrap-skiff")!, 1, { fuel: 35, ammo: 0 }, true);
}

it("enumerates all six gun settings by three jet settings and releases capacity before a transfer", () => {
  const battle = start();
  const pairs = () => [...fixedOpenings(battle)].map(({ state }) =>
    [state.weapons[0]!.allocation, state.devices[0]!.allocation]);
  const all = [0, 0.5, 1, 1.5, 2, 2.5].flatMap(g => [0, 0.5, 1].map(d => [g, d]));
  expect(pairs().sort()).toEqual(all.sort());
  battle.reactors[0]!.energy = 0;
  expect(pairs().sort()).toEqual(all.filter(([g, d]) => g! + d! <= 3));
  for (const { state } of fixedOpenings(battle)) expect(spareRate(state, state.reactors[0]!)).toBeGreaterThanOrEqual(0);
  expect(() => compareTiming(battle)).not.toThrow();
});

it("replays from an untouched snapshot and releases Plasma even under fixed allocation", () => {
  const battle = start();
  const copy = structuredClone(battle);
  const result = compareTiming(battle);
  expect(battle).toEqual(copy);
  expect(compareTiming(copy)).toEqual(result);
  for (const score of Object.values(result)) expect(score.releases).toBeGreaterThan(0);
  expect(result.best.hull).toBeGreaterThanOrEqual(Math.max(result.fixed.hull, result.timed.hull));
  expect(result.fixed.sliders).toBeLessThanOrEqual(2);
});
