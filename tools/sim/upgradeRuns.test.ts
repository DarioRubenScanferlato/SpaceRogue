import { expect, it } from "vitest";
import { trial } from "./upgradeRuns";

it("repeats a run exactly, and pays for the named level only", () => {
  const save = { upgrade: null, early: false };
  const saved = trial(9000, 0, save);
  expect(trial(9000, 0, save)).toEqual(saved);
  expect(saved.paid).toBe(0);
  const buy = { upgrade: { type: "weapon", level: 1 }, early: true } as const;
  const bought = [9000, 9001, 9002, 9003].map(seed => trial(seed, 0, buy));
  expect(Math.max(...bought.map(run => run.paid))).toBe(1);
});
