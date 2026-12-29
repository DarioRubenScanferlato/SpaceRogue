import { describe, expect, it } from "vitest";
import { betaRun as config } from "../content/run";
import { ore, scrap } from "../content/tradeGoods";
import { applyAction, battleReport, createRun, manifests, type BattleStage, type RunState } from "./run";
import { createBattle, stepBattle, volleyCost } from "./battle";
import { addItem } from "./port";
import { recycleNow } from "./salvage";
import { buildShip, type Ship } from "./ship";

function equip(...ids: string[]): Ship {
  const { reactors, cargoBays } = config.startingModules;
  const stock = [...reactors, ...cargoBays, ...config.port.modules];
  const modules = ["fission-core", "cargo-pod", "slug-cannon"].map(id => stock.find(m => m.id === id)!);
  const ship = buildShip({ name: "Test", id: "test", maxHull: 20, grid: Array(4).fill("########"), description: "" }, modules);
  return ids.reduce((s, id) => addItem(s, config.port.items.find(i => i.id === id)!), ship);
}

function journey(ship: Ship): RunState {
  return {
    ...createRun(config, 17), currentNodeId: "start", stage: { name: "travel", ship },
    credits: 30, fuel: 20, ammo: 0, goods: [],
    map: {
      start: { id: "start", layer: 0, kind: "start", connections: [{ to: "a", fuelCost: 1 }] },
      a: { id: "a", layer: 1, kind: "shop", shopSeed: 5, connections: [{ to: "b", fuelCost: 1 }] },
      b: { id: "b", layer: 2, kind: "shop", shopSeed: 77, connections: [{ to: "c", fuelCost: 1 }] },
      c: { id: "c", layer: 3, kind: "shop", shopSeed: 11, connections: [] },
    },
  };
}

function won(...ids: string[]): RunState & { stage: BattleStage } {
  const ship = equip(...ids);
  const state = journey(ship);
  const battle = createBattle(ship, config.enemies[0], 11, state);
  battle.enemy.rewards = { credits: 6, fuel: 0 };
  battle.outcome = "won";
  return { ...state, stage: { name: "battle", ship, battle } };
}

const travel = (state: RunState, to: string) => applyAction(config, state, { type: "travel", to });
const leave = (state: RunState) => applyAction(config, state, { type: "undock" });

describe("economy mods", () => {
  it("only charges for repairs if the pilot can pay before collecting rewards", () => {
    const run = won("nanite-paste");
    expect(battleReport(run).credits).toBe(6);
    run.stage.battle.hull--;
    run.credits = 2;
    expect(battleReport(run).repair).toBeUndefined();
    run.credits = 3;
    expect(battleReport(run)).toMatchObject({ repair: 1, credits: 3 });
    expect(applyAction(config, run, { type: "leaveBattle" })).toMatchObject({ credits: 6, stage: { ship: { hull: 20 } } });
    run.stage.battle.hull -= 4;
    expect(battleReport(run).repair).toBe(2);
    run.stage.battle.outcome = "draw";
    expect(battleReport(run)).toMatchObject({ credits: 0 });
  });

  it("counts Overheat even if repaired, skips bosses and never pays for a draw", () => {
    const run = won("salvage-bond");
    expect(battleReport(run).credits).toBe(11);
    const step = stepBattle({ ...run.stage.battle, outcome: undefined, heat: 1, heatWait: 1 }).state;
    expect(step.damageTaken).toBe(1);
    run.stage.battle.damageTaken = step.damageTaken;
    expect(battleReport(run).credits).toBe(8);
    run.map.start!.kind = "boss";
    expect(battleReport(run).credits).toBe(6);
    run.map.start!.kind = "battle";
    run.stage.battle.outcome = "draw";
    expect(battleReport(run).credits).toBe(0);
  });

  it("a free fourth volley can fire at zero ammo after a previous fight", () => {
    const run = won("spare-breech");
    run.stage.battle.breech!.volleys = 3;
    const after = applyAction(config, run, { type: "leaveBattle" });
    const battle = createBattle(run.stage.ship, config.enemies[0], 1, after);
    const gun = battle.weapons[0]!;
    gun.charge = gun.cooldownSteps;
    expect(volleyCost(battle, { ammoPerShot: 2 })).toBe(1);
    expect(volleyCost(battle, gun)).toBe(0);
    const next = stepBattle(battle).state;
    expect(next.breech?.volleys).toBe(4);
    expect(next.ammo).toBe(0);
    expect(volleyCost(next, gun)).toBe(1);
    expect(battle.breech?.volleys).toBe(3);
  });

  it("previews two reachable shops exactly, without changing rolls on later visits", () => {
    const run = journey(equip("manifest-reader"));
    const preview = manifests(config.port, run);
    expect([...preview.keys()]).toEqual(["a", "b"]);
    const first = travel(run, "a");
    const second = travel(leave(applyAction(config, first, { type: "reroll" })), "b");
    expect(first.stage).toMatchObject({ shop: preview.get("a") });
    expect(second.stage).toMatchObject({ shop: preview.get("b") });
    expect(manifests(config.port, journey(equip())).size).toBe(0);
  });

  it("counts the arrival jump, resets after each shop and pays every clean departure", () => {
    const run = journey(equip("clean-hands-rebate", "fuel-rebate-chit"));
    const a = travel({ ...run, jumpsSinceShop: 2 }, "a");
    expect(a.credits).toBe(36);
    expect(leave(a).credits).toBe(45);
    expect(leave(travel(leave(a), "b")).credits).toBe(56);
    expect(leave({ ...a, currentNodeId: "start" }).credits).toBe(36);
    const bought = applyAction(config, a, { type: "buySupplies", resource: "fuel", amount: 1 });
    expect(leave(bought).credits).toBe(bought.credits);
    const sold = applyAction(config, { ...a, goods: [{ good: scrap, units: 1 }] }, { type: "sellGood", id: scrap.id, units: 1 });
    expect(leave(sold).credits).toBe(sold.credits);
  });

  it("carries partial damage, merges scrap with clamps and loses overflow", () => {
    const run = won("recycler", "salvage-clamps");
    run.stage.battle.damageTaken = 4;
    const after = applyAction(config, run, { type: "leaveBattle" });
    expect(after.recycleDamage).toBe(4);
    expect(after.goods).toEqual([{ good: scrap, units: 1 }]);
    run.recycleDamage = after.recycleDamage;
    run.stage.battle.damageTaken = 1;
    expect(battleReport(run).goods).toEqual([{ good: scrap, units: 2 }]);
    expect(battleReport(run, ["scrap"]).goods).toEqual([]);
    run.stage.battle.fuel = 45;
    expect(battleReport(run).goods).toEqual([]);
    expect(applyAction(config, run, { type: "leaveBattle" }).recycleDamage).toBe(0);
    expect(recycleNow(run.stage.ship, after, 1).goods).toEqual([{ good: scrap, units: 2 }]);
  });

  it("adds two units to loot without modifying the enemy or paying on a draw", () => {
    const run = won("salvage-clamps");
    run.stage.battle.enemy.rewards.goods = [{ good: ore, units: 2 }];
    for (let i = 0; i < 2; i++) expect(battleReport(run).goods).toEqual([{ good: ore, units: 4 }]);
    run.stage.battle.outcome = "draw";
    expect(battleReport(run).goods).toEqual([]);
  });
});
