import { startingShips } from "../content/ships";
import { describe, expect, it } from "vitest";
import { defaultRun } from "../content/run";
import { advanceBattle, applyAction, createRun, type RunState } from "./run";
import { buildShip } from "./ship";

const { reactors, weapons, cargoBays } = defaultRun.startingModules;

function finalJump(hull: number, fuel = 20) {
  const ship = buildShip(startingShips[0], [reactors[0], weapons[0], cargoBays[0]]);
  const state: RunState = {
    ...createRun(defaultRun, 5), currentNodeId: "last", fuel,
    stage: { name: "travel", ship: { ...ship, hull } },
    map: {
      last: { id: "last", kind: "rest", layer: 11, connections: [{ to: "end", fuelCost: 1 }] },
      end: { id: "end", kind: "boss", layer: 12, connections: [] },
    },
  };
  return applyAction(defaultRun, state, { type: "travel", to: "end" });
}

function battle(run: RunState) {
  if (run.stage.name !== "battle") throw Error("Expected the boss battle");
  return run.stage.battle;
}

describe("the last jump", () => {
  it("uses the last fuel unit to reach the boss, never a random elite", () => {
    expect(() => finalJump(20, 0)).toThrow("fuel");
    const start = finalJump(20, 1);
    expect(battle(start).fuel).toBe(0);
    expect(battle(start).enemy.id).toBe("dreadnought");
    expect(Object.values(start.map).filter(n => n.kind === "battle")).toHaveLength(0);
    expect(defaultRun.enemies).not.toContain(defaultRun.boss);
  });

  it("changes batteries once at half hull, drops shields and heats both ships", () => {
    const start = finalJump(30);
    const enemy = battle(start).enemy;
    enemy.hull = enemy.maxHull / 2;
    const phase = advanceBattle(start).state;
    expect(battle(phase).enemy).toMatchObject({ turned: true, shieldPoints: 0 });
    expect(battle(phase).enemy.shields).toBeUndefined();
    expect(battle(phase).enemy.weapons[0]?.charge).toBe(0);
    const next = battle(advanceBattle(phase, 50).state);
    expect([next.heat, next.enemy.heat]).toEqual([2, 1]);
    expect(enemy.turned).toBeUndefined();
    expect(defaultRun.boss.shields).toBeDefined();
  });

  it.each([[1, "lost"], [30, "won"]] as const)("ends a run starting the fight with %i hull", (hull, outcome) => {
    const end = advanceBattle(finalJump(hull), 1000).state;
    expect(battle(end).outcome).toBe(outcome);
    expect(() => applyAction(defaultRun, end, { type: "leaveBattle" })).toThrow("run is over");
    expect(() => applyAction(defaultRun, end, { type: "dump", what: "fuel", units: 1 })).toThrow("run is over");
    expect(advanceBattle(end, 20).events).toEqual([]);
  });
});
