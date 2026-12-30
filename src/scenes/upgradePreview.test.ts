import { expect, it } from "vitest";
import { betaRun } from "../content/run";
import { baseModule, canUpgrade } from "../game/ship";
import { statChange, upgradePreview } from "./stats";

it("shows shorter cooldowns and each rank's changed values before buying", () => {
  const { reactors, weapons, cargoBays } = betaRun.startingModules;
  for (const module of [...reactors, ...weapons, ...cargoBays, ...betaRun.port.modules]) {
    if (!canUpgrade(module)) continue;
    const rank = (upgrades: number) => baseModule({ module, uid: 1, upgrades });
    for (const level of [0, 1]) {
      const current = rank(level), next = rank(level + 1);
      const preview = upgradePreview(current, next);
      expect(preview, next.name).not.toBe("");
      if (current.type === "weapon" && next.type === "weapon" && current.cooldownSeconds !== next.cooldownSeconds) {
        expect(preview).toContain(`Cooldown  ${current.cooldownSeconds} s → ${next.cooldownSeconds} s`);
      }
    }
  }
});

it("marks both ends of a cooldown reduction and a damage increase", () => {
  expect(statChange(8, 7.5)).toEqual({ base: 7.5, difference: 0.5, arrow: "↓" });
  expect(statChange(8, 9)).toEqual({ base: 8, difference: 1, arrow: "↑" });
  expect(statChange(8)).toEqual({ base: 8, difference: 0, arrow: "" });
});
