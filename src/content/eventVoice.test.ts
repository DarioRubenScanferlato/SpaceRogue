import { expect, it } from "vitest";
import type { GameEvent } from "../game/event";
import { betaRun, defaultRun } from "./run";

function rules(event: GameEvent) {
  return {
    id: event.id,
    name: event.name,
    choices: event.choices.map(choice => ({
      ...choice,
      outcomes: choice.outcomes.map(({ weight, effects }) => ({ weight, effects })),
    })),
  };
}

it("rewrites all 24 beta situations without changing actions, odds or effects", () => {
  expect(betaRun.events).toHaveLength(24);
  expect(betaRun.events.map(rules)).toEqual(defaultRun.events.map(rules));
  for (const [i, event] of betaRun.events.entries()) {
    expect(event.situation, event.id).not.toBe(defaultRun.events[i]!.situation);
  }
  for (const act of betaRun.laterActs!) {
    for (const event of act.events) expect(betaRun.events).toContain(event);
  }
});
