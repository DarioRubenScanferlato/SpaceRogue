import { expect, it } from "vitest";
import { advanceBattle, applyAction, currentNode, fightTotals } from "../game/run";
import { runConfig } from "./runConfig";
import { scenario } from "./scenarios";

it("leaves ordinary launches and unknown scenarios alone", () => {
  expect(scenario(null)).toBeUndefined();
  expect(scenario("unknown")).toBeUndefined();
});

it("opens the same inter-act reward as winning the shortcut battle", () => {
  const boss = scenario("boss")!;
  expect(currentNode(boss).lane).toBe("blockade");
  expect(boss.stage).toMatchObject({ name: "battle", battle: { step: 0 } });
  const won = advanceBattle(boss, 6000).state;
  expect(won.stage).toMatchObject({ battle: { outcome: "won" } });
  const reward = scenario("reward")!;
  expect(reward).toEqual(applyAction(runConfig, won, { type: "leaveBattle" }));
  expect(reward).toMatchObject({ act: 2, stage: { name: "bonus" } });
});

it("can decline the stronger act reward without losing the port or accepting a bonus", () => {
  const reward = scenario("reward")!;
  if (reward.stage.name !== "bonus") throw Error();
  expect(reward.stage.bonuses).toHaveLength(3);
  const skipped = applyAction(runConfig, reward, { type: "skipActReward" });
  expect(skipped).toMatchObject({ credits: reward.credits, stage: {
    name: "port", shop: reward.stage.shop, ship: reward.stage.ship, freeUpgrades: 0, freeCells: 0,
  } });
  expect(() => applyAction(runConfig, { ...reward, act: 1 }, { type: "skipActReward" })).toThrow();
});

it("counts a final fight once before and after the reward and ignores overkill", () => {
  const fresh = scenario("boss")!;
  expect(fightTotals(fresh)).toEqual({ won: 0, damage: 0 });
  const won = advanceBattle(fresh, 6000).state;
  if (won.stage.name !== "battle") throw Error();
  expect(fightTotals(won)).toEqual({ won: 1, damage: won.stage.battle.enemy.maxHull });
  expect(fightTotals(scenario("reward")!)).toEqual(fightTotals(won));
  expect(fightTotals(scenario("boss")!)).toEqual({ won: 0, damage: 0 });
});
