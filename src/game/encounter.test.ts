import { describe, expect, it } from "vitest";
import { enemies } from "../content/enemies";
import { defaultRun } from "../content/run";
import { ore } from "../content/tradeGoods";
import { advanceBattle, applyAction, battleReport, createRun, isOutOfFuel, scannedNodes, type RunState } from "./run";
import { portModules } from "../content/modules";
import { buildShip, cargoCapacity, upgradedModule, type Module } from "./ship";

const { reactors, weapons, cargoBays } = defaultRun.startingModules;
const design = { id: "test", name: "Test", description: "", maxHull: 20, grid: ["#####", "#####", "#####"] };

/** A run one jump short of a battle, with a Fission core, a Pulse laser and a Cargo pod of 45. */
function beforeBattle(overrides: Partial<RunState> = {}, hull = 20): RunState {
  const modules: Module[] = [reactors[0], weapons[0], cargoBays[0]];
  return {
    ...createRun(defaultRun, 1),
    currentNodeId: "a",
    stage: { name: "travel", ship: { ...buildShip(design, modules), hull } },
    map: {
      a: { id: "a", kind: "start", layer: 0, connections: [{ to: "b", fuelCost: 2 }] },
      b: { id: "b", kind: "battle", encounter: "scrap-skiff", layer: 1, connections: [{ to: "c", fuelCost: 3 }] },
      c: { id: "c", kind: "boss", layer: 2, connections: [] },
    },
    ...overrides,
  };
}

/** Always the Scrap skiff, so the numbers below don't change as enemies are added. */
const config = { ...defaultRun, enemies: [enemies[0]] as const };
const arrive = (state: RunState) => applyAction(config, state, { type: "travel", to: "b" });
const fight = (state: RunState) => advanceBattle(state, 1000).state;
const leave = (state: RunState) => applyAction(defaultRun, state, { type: "leaveBattle" });
const battleOf = (state: RunState) => {
  if (state.stage.name !== "battle") throw new Error("expected a battle");
  return state.stage.battle;
};

describe("battle nodes", () => {
  it("start a battle with the run's fuel, and hold the ship there", () => {
    const state = arrive(beforeBattle());
    expect(battleOf(state)).toMatchObject({ fuel: defaultRun.startingFuel - 2, hull: 20 });
    expect(() => applyAction(defaultRun, state, { type: "travel", to: "c" })).toThrow();
    expect(() => leave(state)).toThrow("isn't over");
  });

  it("give the same battle for the same seed", () => {
    expect(fight(arrive(beforeBattle()))).toEqual(fight(arrive(beforeBattle())));
  });

  it("pay out a win and keep the damage and the fuel burnt", () => {
    const fought = fight(arrive(beforeBattle()));
    const battle = battleOf(fought);
    expect(battle.outcome).toBe("won");
    const after = leave(fought);
    expect(after).toMatchObject({ credits: 48, fuel: battle.fuel + 3, stage: { name: "travel" } });
    expect(after.stage.name === "travel" && after.stage.ship.hull).toBe(battle.hull);
    expect(battle.hull).toBeLessThan(20);
  });

  it("lose reward fuel that doesn't fit", () => {
    const fought = fight(arrive(beforeBattle({ fuel: 47 })));
    const battle = battleOf(fought);
    const after = leave({ ...fought, stage: { ...fought.stage, battle: { ...battle, fuel: 44 } } as RunState["stage"] });
    expect(after.fuel).toBe(45);
    expect(after.stage.name === "travel" && cargoCapacity(after.stage.ship)).toBe(45);
  });

  it("pay 4 more credits and 2 more fuel with a Salvage arm", () => {
    const arm = defaultRun.port.modules.find((module) => module.id === "salvage-arm")!;
    const ship = buildShip(design, [reactors[0], weapons[0], cargoBays[0], arm]);
    const fought = fight(arrive(beforeBattle({ stage: { name: "travel", ship } })));
    expect(battleReport(fought)).toMatchObject({ credits: 12, fuel: 5 });
  });

  it("report what a win cost and paid", () => {
    const start = arrive(beforeBattle());
    expect(() => battleReport(start)).toThrow("isn't over");
    const fought = fight(start);
    const battle = battleOf(fought);
    expect(battleReport(fought)).toEqual({
      hullLost: 20 - battle.hull,
      fuelBurnt: defaultRun.startingFuel - 2 - battle.fuel,
      ammoUsed: 0,
      credits: 8,
      bounty: 0,
      fuel: 3,
      fuelLeftBehind: 0,
      ammo: 0,
      ammoLeftBehind: 0,
      goods: [],
      goodsLeftBehind: [],
      offered: [{ what: "fuel", name: "fuel", units: 3 }],
    });
  });

  it("load reward ammo and trade goods into the room there is, and lose the rest", () => {
    const fought = fight(arrive(beforeBattle()));
    const paying = (fuel: number) => {
      const battle = battleOf(fought);
      const rewards = { credits: 0, fuel: 0, ammo: 4, goods: [{ good: ore, units: 6 }] };
      return { ...fought, stage: { ...fought.stage, battle: { ...battle, fuel, enemy: { ...battle.enemy, rewards } } } as RunState["stage"] };
    };
    // The pod holds 45.
    expect(battleReport(paying(35))).toMatchObject({ ammo: 4, ammoLeftBehind: 0, goods: [{ good: ore, units: 6 }] });
    expect(battleReport(paying(39))).toMatchObject({ ammo: 4, goods: [{ good: ore, units: 2 }], goodsLeftBehind: [{ good: ore, units: 4 }] });
    expect(battleReport(paying(45))).toMatchObject({ ammo: 0, ammoLeftBehind: 4, goods: [] });
    const after = leave(paying(39));
    expect(after).toMatchObject({ fuel: 39, ammo: 4, goods: [{ good: ore, units: 2 }] });
  });

  it("pay a bounty on the enemy it names, once", () => {
    const bounty = { enemyId: "scrap-skiff", name: "Scrap skiff", credits: 50 };
    const fought = fight(arrive(beforeBattle({ bounty, credits: 10 })));
    expect(battleReport(fought)).toMatchObject({ credits: 58, bounty: 50 });
    const after = leave(fought);
    expect(after.credits).toBe(68);
    expect(after.bounty).toBeUndefined();
    const other = fight(arrive(beforeBattle({ bounty: { ...bounty, enemyId: "cinder-moth" } })));
    expect(battleReport(other)).toMatchObject({ credits: 8, bounty: 0 });
    expect(leave(other).bounty).toMatchObject({ enemyId: "cinder-moth" });
  });

  it("report the reward fuel left behind, with room for none or some of it", () => {
    const fought = fight(arrive(beforeBattle({ fuel: 47 })));
    const withFuel = (fuel: number) =>
      battleReport({ ...fought, stage: { ...fought.stage, battle: { ...battleOf(fought), fuel } } as RunState["stage"] });
    expect(withFuel(45)).toMatchObject({ fuel: 0, fuelLeftBehind: 3 });
    expect(withFuel(44)).toMatchObject({ fuel: 1, fuelLeftBehind: 2 });
    expect(withFuel(42)).toMatchObject({ fuel: 3, fuelLeftBehind: 0 });
  });

  it("report a loss as all the hull there was, and no rewards", () => {
    const lost = fight(arrive(beforeBattle({}, 2)));
    expect(battleReport(lost)).toMatchObject({ hullLost: 2, credits: 0, fuel: 0, fuelLeftBehind: 0 });
  });

  it("end the run when the hull is gone", () => {
    const lost = fight(arrive(beforeBattle({}, 2)));
    expect(battleOf(lost).outcome).toBe("lost");
    expect(() => leave(lost)).toThrow("run is over");
  });

  it("check for fuel only after the battle and its reward", () => {
    // 2 fuel to get here and 2 burnt leave none, until the reward adds 3.
    const after = leave(fight(arrive(beforeBattle({ fuel: 4 }))));
    expect(after.fuel).toBe(3);
    expect(isOutOfFuel(after)).toBe(false);
    expect(isOutOfFuel({ ...after, fuel: 2 })).toBe(true);
  });
});

describe("what waits at a node", () => {
  it("is chosen with the map, the same for the same seed", () => {
    const { map } = createRun(defaultRun, 3);
    for (const node of Object.values(map)) {
      const pool = node.kind === "battle" ? defaultRun.enemies : node.kind === "event" ? defaultRun.events : [];
      if (pool.length === 0) expect(node.encounter).toBeUndefined();
      else expect(pool.map(({ id }) => id)).toContain(node.encounter);
    }
    expect(createRun(defaultRun, 3).map).toEqual(map);
  });

  it("is what the ship meets on arrival", () => {
    const run = beforeBattle();
    run.map.b!.encounter = "static-wisp";
    const arrived = applyAction(defaultRun, run, { type: "travel", to: "b" });
    expect(arrived.stage.name === "battle" && arrived.stage.battle.enemy.id).toBe("static-wisp");
  });

  it("is seen 2 steps ahead with a Sensor mast, and not at all without one", () => {
    const node = (id: string, to: string[]) =>
      [id, { id, kind: "battle" as const, encounter: "scrap-skiff", layer: 0, connections: to.map((next) => ({ to: next, fuelCost: 1 })) }] as const;
    const map = Object.fromEntries([node("a", ["b"]), node("b", ["c"]), node("c", ["d"]), node("d", [])]);
    const ship = (...ids: string[]) => buildShip(design, [reactors[0], ...ids.map((id) => portModules.find((m) => m.id === id)!)]);
    const seen = (...ids: string[]) => [...scannedNodes({ ...beforeBattle(), map, stage: { name: "travel", ship: ship(...ids) } })];
    expect(seen("sensor-mast")).toEqual(["b", "c"]);
    expect(seen()).toEqual([]);
  });
});

describe("upgrades of modules that do a job", () => {
  it("improve something", () => {
    for (const id of ["targeting-array", "damage-control", "repair-gantry", "ammo-fabricator"]) {
      const module = portModules.find((candidate) => candidate.id === id)!;
      expect(upgradedModule(module), id).not.toEqual(module);
    }
  });
});

describe("fights along the act", () => {
  const ratingOf = (id: string | undefined) => enemies.find((enemy) => enemy.id === id)!.challenge;
  const runs = Array.from({ length: 200 }, (_, seed) => createRun(defaultRun, seed));
  const battles = runs.flatMap((run) => Object.values(run.map).filter((node) => node.kind === "battle"));

  it("has act 1 enemies rated 1 to 3", () => {
    expect(new Set(enemies.map((enemy) => enemy.challenge))).toEqual(new Set([1, 2, 3]));
    expect(defaultRun.fightRatings).toHaveLength(defaultRun.map.encounterLayers);
  });

  it("draws each enemy from the rating its place on the map calls for", () => {
    for (const node of battles) {
      expect(ratingOf(node.encounter), node.id).toBe(node.elite ? 3 : node.layer <= 5 ? 1 : 2);
    }
  });

  it("scatters three or four visible elites after the first third with a route around them (D34)", () => {
    const counts = new Set<number>();
    for (const [seed, run] of runs.entries()) {
      const nodes = Object.values(run.map);
      const elites = nodes.filter(node => node.elite);
      counts.add(elites.length);
      expect(new Set(elites.map(node => node.layer)).size).toBe(elites.length);
      expect(elites.every(node => node.kind === "battle" && node.layer >= 5 && node.layer <= 11)).toBe(true);
      const reachable = new Set([run.currentNodeId]);
      for (const node of nodes.sort((a, b) => a.layer - b.layer)) {
        if (reachable.has(node.id) && !node.elite) {
          for (const edge of node.connections) reachable.add(edge.to);
        }
      }
      expect(reachable.has(nodes.find(node => node.kind === "boss")!.id)).toBe(true);
      expect(createRun(defaultRun, seed).map).toEqual(run.map);
    }
    expect(counts).toEqual(new Set([3, 4]));
  });

  it("still meets every enemy, over enough runs", () => {
    expect(new Set(battles.map((node) => node.encounter)).size).toBe(enemies.length);
  });
});
