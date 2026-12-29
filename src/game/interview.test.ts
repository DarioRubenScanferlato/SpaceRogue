import { describe, expect, it } from "vitest";
import { betaRun } from "../content/run";
import { consumables } from "../content/consumables";
import { escapeBurner } from "../content/modules/thrusters";
import { createBattle, powerUp, type Enemy } from "./battle";
import { interviewOptions } from "./interview";
import { applyAction, battleReport, createRun, type BattleStage, type RunState } from "./run";
import { placeModule } from "./port";
import { buildShip, firstPlacement, openCargo } from "./ship";

const item = consumables.find(c => c.id === "exit-interview")!;
const enemy = betaRun.enemies.find(e => e.id === "corsair-cutter")!;
type Fight = RunState & { stage: BattleStage };
function encounter(foe: Enemy = enemy, fuel = 20): Fight {
  const { reactors, cargoBays } = betaRun.startingModules;
  const ship = buildShip({ name: "Test", id: "fixture", maxHull: 20, grid: Array(4).fill("########"), description: "" },
    [reactors[0], cargoBays.find(m => m.id === "cargo-pod")!, escapeBurner]);
  ship.buffs = [{ kind: "licence", credits: 5, hull: 3 }];
  const run = { ...createRun(betaRun, 2), fuel, ammo: 0, credits: 12, consumables: [item], goods: [] };
  return { ...run, stage: { name: "battle", ship, battle: createBattle(ship, foe, 4, run) } };
}
const options = (run: RunState) => interviewOptions(betaRun, run);
function mark(run: RunState, target = options(run)[0]?.module.id): Fight {
  const result = applyAction(betaRun, run, { type: "useConsumable", id: item.id, target });
  if (result.stage.name !== "battle") throw Error();
  return { ...result, stage: result.stage };
}
const leave = (run: RunState) => applyAction(betaRun, run, { type: "leaveBattle" });

describe("Exit Interview", () => {
  it("shows base credits only, spends one copy and keeps the selected module after a replay", () => {
    const run = encounter();
    run.consumables = [item, item];
    run.bounty = { enemyId: enemy.id, name: enemy.name, credits: 11 };
    const [gun, shield] = options(run);
    expect(gun).toMatchObject({ credits: enemy.rewards.credits, size: 6, fits: true });
    expect(shield?.module).toMatchObject({ type: "shield", ...enemy.shields });
    const marked = mark(run, shield!.module.id);
    expect(marked.consumables).toEqual([item]);
    expect(() => mark(marked, gun!.module.id)).toThrow(/already marked/);
    expect(run.stage.marked).toBeUndefined();
    marked.stage.battle.outcome = "won";
    const saved = JSON.parse(JSON.stringify(marked)) as RunState;
    expect(battleReport(saved)).toMatchObject({ credits: 16, recovered: shield!.module });
    const result = leave(saved);
    expect(result.credits).toBe(28);
    expect(result.stage).toMatchObject({ name: "travel", ship: { stowed: [{ module: shield!.module }] } });
    expect(() => leave(result)).toThrow();
  });

  it("uses space freed by the supply, reserves it before optional loot and installs the recovered gun", () => {
    const run = encounter({ ...enemy, rewards: { credits: 14, fuel: 8 } }, 39);
    expect(options(run)[0]).toMatchObject({ room: 6, fits: true });
    const marked = mark(run);
    marked.stage.battle.outcome = "won";
    expect(battleReport(marked)).toMatchObject({ fuel: 0, fuelLeftBehind: 8, credits: 5 });
    const next = leave(marked);
    if (next.stage.name !== "travel") throw Error();
    const { ship } = next.stage;
    expect(openCargo(ship, next)).toEqual({ used: 45, size: 45 });
    const gun = ship.stowed[0]!;
    const placed = placeModule(ship, { uid: gun.uid, ...firstPlacement(ship, gun.module)! });
    expect(powerUp(placed).weapons[0]).toMatchObject({ name: "Twin autogun", damage: 1, shots: 2 });
  });

  it("rejects a missing target, insufficient room and a completed fight without consuming the item", () => {
    const run = encounter(enemy, 40);
    expect(options(run)[0]).toMatchObject({ room: 5, fits: false });
    expect(() => mark(run)).toThrow(/cargo/);
    expect(() => mark(run, "fake")).toThrow(/Select/);
    run.stage.battle.outcome = "won";
    expect(() => mark(run)).toThrow();
    expect(run.consumables).toEqual([item]);
  });

  it("retains the base payout when a full magazine takes the space before victory", () => {
    const run = mark(encounter(enemy, 39));
    run.stage.battle.ammo++;
    run.stage.battle.outcome = "won";
    expect(battleReport(run).recovered).toBeUndefined();
    expect(leave(run).credits).toBe(12 + 5 + enemy.rewards.credits);
  });

  it("pays nothing on escape, defeat or a draw", () => {
    const run = mark(encounter());
    run.stage.battle.devices[0]!.escapeStepsLeft = 0;
    expect(applyAction(betaRun, run, { type: "escape" })).toMatchObject({
      credits: 12, consumables: [], stage: { name: "travel", ship: { stowed: [] } },
    });
    for (const outcome of ["lost", "draw"] as const) {
      run.stage.battle.outcome = outcome;
      expect(battleReport(run).credits).toBe(0);
      expect(battleReport(run).recovered).toBeUndefined();
    }
  });
});
