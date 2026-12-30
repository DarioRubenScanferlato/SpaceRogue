import { describe, expect, it } from "vitest";
import { enemies } from "../content/enemies";
import { portModules } from "../content/modules";
import { defaultRun } from "../content/run";
import { ore } from "../content/tradeGoods";
import type { Enemy } from "./battle";
import { advanceBattle, applyAction, battleReport, createRun, type RunConfig, type RunState } from "./run";
import { buildShip, cargoCapacity, cargoUsed, cellsOf, type Module } from "./ship";

const { reactors, weapons, cargoBays } = defaultRun.startingModules;
const design = { id: "test", name: "Test", description: "", maxHull: 20, grid: ["#####", "#####", "#####"] };
/** A Cargo pod of 45. */
const ship = () => buildShip(design, [reactors[0], weapons[0], cargoBays[0]] as Module[]);

/** A skiff with 1 hull that pays fuel and ore. */
const skiff: Enemy = { ...enemies[0], hull: 1, rewards: { credits: 8, fuel: 3, goods: [{ good: ore, units: 4 }] } };

/** A run that has just won its fight, with `fuel` in the hold as the fight ended. */
function won(fuel: number, enemy: Enemy = skiff): { state: RunState; config: RunConfig } {
  const config = { ...defaultRun, enemies: [enemy] as const };
  const before: RunState = {
    ...createRun(defaultRun, 1),
    fuel: fuel + 2,
    currentNodeId: "a",
    stage: { name: "travel", ship: ship() },
    map: {
      a: { id: "a", kind: "start", layer: 0, connections: [{ to: "b", fuelCost: 2 }] },
      b: { id: "b", kind: "battle", encounter: enemy.id, layer: 1, connections: [{ to: "c", fuelCost: 1 }] },
      c: { id: "c", kind: "boss", layer: 2, connections: [] },
    },
  };
  const state = advanceBattle(applyAction(config, before, { type: "travel", to: "b" }), 1000).state;
  if (state.stage.name !== "battle" || state.stage.battle.outcome !== "won") throw new Error("expected a win");
  // Whatever the reactor burnt, the hold has exactly `fuel`, and none of it counts as burnt.
  const battle = { ...state.stage.battle, fuel };
  return { state: { ...state, fuel, stage: { ...state.stage, battle } }, config };
}

const dump = (state: RunState, what: string, units: number) => applyAction(defaultRun, state, { type: "dump", what, units });

describe("throwing cargo away after a win", () => {
  it("removes an item only after winning and applies the hull change once", () => {
    const { state, config } = won(10);
    if (state.stage.name !== "battle") throw Error();
    const item = config.port.items.find(i => i.id === "reinforced-ribs")!;
    const stage = { ...state.stage, ship: { ...state.stage.ship, items: [{ uid: 9, item }] } };
    const drop = { type: "dumpItem", uid: 9 } as const;
    const battle = { ...stage.battle, hull: 6 };
    const remove = (b: typeof battle) => applyAction(config, { ...state, stage: { ...stage, battle: b } }, drop);
    expect(() => remove({ ...battle, outcome: undefined })).toThrow("after a win");
    expect(() => remove({ ...battle, hull: 5 })).toThrow("hull would not survive");
    const after = remove(battle);
    expect(after.credits).toBe(state.credits);
    expect(after.stage).toMatchObject({ ship: { items: [] }, battle: { hull: 1 } });
    expect(applyAction(config, after, { type: "leaveBattle" }).stage).toMatchObject({ ship: { hull: 1 } });
  });

  it("makes room for a reward, without counting as fuel burnt", () => {
    // 45 of 45: there is no room for the reward.
    const { state } = won(45);
    expect(battleReport(state)).toMatchObject({ fuel: 0, fuelLeftBehind: 3 });
    const after = dump(state, "fuel", 5);
    expect(battleReport(after)).toMatchObject({ fuel: 3, fuelLeftBehind: 0, fuelBurnt: 0 });
  });

  it("isn't possible while the fight goes on", () => {
    const { state } = won(10);
    if (state.stage.name !== "battle") throw new Error("expected a battle");
    const running: RunState = {
      ...state,
      stage: { ...state.stage, battle: { ...state.stage.battle, outcome: undefined } },
    };
    expect(() => dump(running, "fuel", 1)).toThrow("after a win");
  });

  it("won't throw away what you don't have", () => {
    expect(() => dump(won(10).state, "fuel", 11)).toThrow("only have 10");
    expect(() => dump(won(10).state, "ore", 1)).toThrow();
  });
});

describe("leaving a reward behind", () => {
  it("leaves room for another one", () => {
    // Room for the ore or the fuel, not both.
    const { state, config } = won(45 - 4 * ore.size);
    expect(battleReport(state)).toMatchObject({ fuel: 3, goodsLeftBehind: [expect.anything()] });
    const report = battleReport(state, ["fuel"]);
    expect(report).toMatchObject({ fuel: 0, fuelLeftBehind: 0, goods: [{ units: 4 }], goodsLeftBehind: [] });
    expect(report.offered.map(({ what, units }) => [what, units])).toEqual([["fuel", 3], ["ore", 4]]);

    const after = applyAction(config, state, { type: "leaveBattle", leave: ["fuel"] });
    expect(after.fuel).toBe(45 - 4 * ore.size);
    expect(after.goods).toEqual([{ good: ore, units: 4 }]);
  });

  it("is what makes a module fit, one unit short or exactly enough", () => {
    const module = portModules.find((candidate) => candidate.id === "deflector-screen")!;
    const needed = cellsOf(module.shape).length * 3;
    const offering: Enemy = { ...skiff, rewards: { credits: 0, fuel: 3, offer: { kind: "module", choices: 1 } } };
    const withOnly = (fuel: number) => {
      const { state, config } = won(fuel, offering);
      if (state.stage.name !== "battle") throw new Error("expected a battle");
      return { config, state: { ...state, stage: { ...state.stage, offer: [{ kind: "module" as const, module }] } } };
    };
    const tight = withOnly(45 - needed);
    expect(() => applyAction(tight.config, tight.state, { type: "leaveBattle", take: 0 })).toThrow("cargo room");
    const after = applyAction(tight.config, tight.state, { type: "leaveBattle", take: 0, leave: ["fuel"] });
    if (after.stage.name !== "travel") throw new Error("expected to be travelling");
    expect(cargoUsed(after.stage.ship, after)).toBe(cargoCapacity(after.stage.ship));

    const short = withOnly(45 - needed + 1);
    expect(() => applyAction(short.config, short.state, { type: "leaveBattle", take: 0, leave: ["fuel"] })).toThrow(
      "cargo room",
    );
  });
});

it("reserves shared space for a mod after supplies, or allows declining the prize", () => {
  const { config, state } = won(45);
  if (state.stage.name !== "battle") throw Error();
  const prize = { kind: "item", item: config.port.items.find(i => i.id === "overclocked-coils")! } as const;
  const full = { ...state, stage: { ...state.stage, offer: [prize] } };
  const leave = ["fuel", "ore"];
  expect(battleReport(full).offer?.[0]?.reason).toMatch(/cargo/);
  expect(() => applyAction(config, full, { type: "leaveBattle", take: 0, leave })).toThrow(/cargo/);
  expect(applyAction(config, full, { type: "leaveBattle" }).stage).toMatchObject({ ship: { items: [] } });
  const freed = dump(full, "fuel", 1);
  expect(battleReport(freed).offer?.[0]?.reason).toMatch(/cargo/);
  expect(battleReport(freed, leave).offer?.[0]?.reason).toBeUndefined();
  const taken = applyAction(config, freed, { type: "leaveBattle", take: 0, leave });
  expect(taken.stage).toMatchObject({ ship: { items: [{ item: prize.item }] } });
});

it("uses the remaining battle fuel when discarding a capacity mod after victory", () => {
  const { config, state } = won(46);
  if (state.stage.name !== "battle") throw Error();
  const item = config.port.items.find(i => i.id === "cargo-netting")!;
  const ship = { ...state.stage.ship, items: [{ uid: 9, item }] };
  const full = { ...state, stage: { ...state.stage, ship } };
  const drop = { type: "dumpItem", uid: 9 } as const;
  expect(() => applyAction(config, full, drop)).toThrow(/cargo/i);
  const after = applyAction(config, dump(full, "fuel", 1), drop);
  expect(after.stage).toMatchObject({ ship: { items: [] }, battle: { fuel: 45 } });
});

it("upgrades the owned module when the prize is a copy of it, whatever the hold carries", () => {
  const { state, config } = won(5);
  if (state.stage.name !== "battle") throw new Error("expected a battle");
  const owned = state.stage.ship.installed.find(({ module }) => module.type === "weapon")!;
  const offered = { ...state, stage: { ...state.stage, offer: [{ kind: "module" as const, module: owned.module }] } };
  const after = applyAction(config, offered, { type: "leaveBattle", take: 0 });
  if (after.stage.name !== "travel") throw new Error("expected the map");
  expect(after.stage.ship.installed.find(({ uid }) => uid === owned.uid)?.upgrades).toBe(1);
  expect(after.stage.ship.stowed).toEqual([]);
});
