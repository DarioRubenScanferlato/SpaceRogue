import { describe, expect, it } from "vitest";
import { betaRun } from "../content/run";
import { allyDraw, newAlly, newEscort } from "./ally";
import { createBattle, stepBattle, type BattleState } from "./battle";
import { applyAction, createRun, type RunState } from "./run";

const config = betaRun;

/** A run that has left the space port and meets the rescue at its next jump. */
function meet(seed = 7): RunState {
  let run = createRun(config, seed);
  if (run.stage.name !== "pickShip") throw new Error("no offers");
  run = applyAction(config, run, { type: "pickShip", designId: run.stage.offers[0]!.design.id });
  run = applyAction(config, run, { type: "takeBonus", index: 0 });
  if (run.stage.name === "port") run = { ...run, stage: { ...run.stage, freeUpgrades: 0, freeCells: 0 } };
  run = applyAction(config, run, { type: "undock" });
  const to = run.map[run.currentNodeId]!.connections[0]!.to;
  const map = { ...run.map, [to]: { ...run.map[to]!, kind: "event" as const, encounter: "under-fire" } };
  return applyAction(config, { ...run, map, fuel: 30 }, { type: "travel", to });
}

const fightBeside = (run: RunState) => applyAction(config, applyAction(config, run, { type: "choose", index: 0 }), { type: "leaveEvent" });

function finish(run: RunState, outcome: "won" | "lost", allyHull: number): RunState {
  if (run.stage.name !== "battle") throw new Error("no battle");
  const { battle } = run.stage;
  return { ...run, stage: { ...run.stage, battle: { ...battle, outcome, ally: { ...battle.ally!, hull: allyHull } } } };
}

function fight(battle: BattleState, limit = 6000): BattleState {
  while (!battle.outcome && battle.step < limit) battle = stepBattle(battle).state;
  return battle;
}

describe("the rescue", () => {
  it("can be declined at no cost", () => {
    const met = meet();
    const run = applyAction(config, applyAction(config, met, { type: "choose", index: 1 }), { type: "leaveEvent" });
    expect(run.stage.name).toBe("travel");
    expect(run.escort).toBeUndefined();
    expect([run.credits, run.fuel]).toEqual([met.credits, met.fuel]);
  });

  it("starts a three-ship fight and keeps the survivor of a win", () => {
    const run = fightBeside(meet());
    if (run.stage.name !== "battle") throw new Error();
    expect(run.stage.battle.ally).toMatchObject({ hull: 6, maxHull: 6 });
    const after = applyAction(config, finish(run, "won", 3), { type: "leaveBattle" });
    expect(after.escort).toEqual(run.stage.rescue);
    expect(after.news).toContain("flies with you");
  });

  it("gets nobody when the other ship dies, and the run ends on a loss", () => {
    const run = fightBeside(meet());
    expect(applyAction(config, finish(run, "won", 0), { type: "leaveBattle" }).escort).toBeUndefined();
    expect(() => applyAction(config, finish(run, "lost", 6), { type: "leaveBattle" })).toThrow();
  });

  it("brings the escort to later fights at full hull, and drops it once it dies", () => {
    const joined = applyAction(config, finish(fightBeside(meet()), "won", 2), { type: "leaveBattle" });
    const to = joined.map[joined.currentNodeId]!.connections[0]!.to;
    const map = { ...joined.map, [to]: { ...joined.map[to]!, kind: "battle" as const, encounter: "scrap-skiff" } };
    const next = applyAction(config, { ...joined, map }, { type: "travel", to });
    if (next.stage.name !== "battle") throw new Error();
    expect(next.stage.battle.ally).toMatchObject({ name: joined.escort!.name, hull: 6 });
    expect(applyAction(config, finish(next, "won", 0), { type: "leaveBattle" }).escort).toBeUndefined();
  });

  it("is not offered a second escort", () => {
    const run = meet();
    expect(() => applyAction(config, { ...run, escort: newEscort(1) }, { type: "choose", index: 0 })).toThrow("already flies with you");
  });

  it("leaves when the next act starts", () => {
    const run = fightBeside(meet());
    const boss = { ...run.map[run.currentNodeId]!, kind: "boss" as const };
    const atBoss = { ...finish(run, "won", 5), map: { ...run.map, [run.currentNodeId]: boss } };
    const next = applyAction(config, atBoss, { type: "leaveBattle" });
    expect(next.act).toBe(2);
    expect(next.escort).toBeUndefined();
    expect(next.news).toContain("heads home");
  });
});

describe("the escort in a fight", () => {
  const enemy = betaRun.enemies.find(e => e.id === "corsair-cutter")!;
  function battle(seed: number, withAlly: boolean): BattleState {
    const run = createRun(config, seed);
    if (run.stage.name !== "pickShip") throw new Error();
    const start = createBattle(run.stage.offers[0]!, enemy, seed, run, true);
    return withAlly ? { ...start, ally: newAlly(newEscort(seed)) } : start;
  }

  it("fights the same way from the same seed", () => {
    expect(fight(battle(3, true))).toEqual(fight(battle(3, true)));
  });

  it("fires on its own and draws some volleys", () => {
    let dealt = 0, taken = 0, volleys = 0;
    for (let seed = 1; seed <= 30; seed++) {
      let state = battle(seed, true);
      while (!state.outcome && state.step < 6000) {
        const step = stepBattle(state);
        state = step.state;
        for (const event of step.events) {
          if (event.type !== "shot") continue;
          if (event.by === "enemy") volleys++;
          if (!event.ally) continue;
          if (event.by === "player") dealt += event.damage;
          else taken++;
        }
      }
    }
    expect(dealt).toBeGreaterThan(0);
    expect(taken / volleys).toBeGreaterThan(allyDraw / 2);
    expect(taken / volleys).toBeLessThan(allyDraw * 1.6);
  });
});
