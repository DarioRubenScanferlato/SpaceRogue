import { expect, it } from "vitest";
import { betaWeapons, portWeapons } from "../content/modules/weapons";
import { weaponMetrics } from "./weaponReadout";

it("keeps hits, volley cost and charge time distinct without colour", () => {
  for (const w of [...portWeapons, ...betaWeapons]) {
    const metrics = weaponMetrics(w);
    // An Echo barrel has no damage of its own to read out.
    if (w.echo) {
      expect(metrics.slice(0, 2).map((m) => m.label)).toEqual(["Repeats", "Last volley"]);
      continue;
    }
    expect(metrics[0].label).toBe(`${w.release === "damage" ? "≤" : ""}${w.damage} / hit`);
    expect(metrics[1].label).toMatch(new RegExp(`^${w.release === "shots" ? "≤" : ""}${w.shots} shots?$`));
    expect(metrics[2].label).toBe(w.release ? `Full in ${w.cooldownSeconds}s` : `${w.cooldownSeconds}s cycle`);
    expect(metrics[3].label).toBe(w.ammoPerShot ? `${w.ammoPerShot} ammo` : `${w.energyPerShot} energy`);
    if (w.slow) expect(metrics[4]?.label).toContain(`Slow ${w.slow.seconds}s`);
    if (w.brownout) expect(metrics[4]?.label).toContain(`Brownout −${w.brownout.reduction}/s`);
    if (w.overheat) expect(metrics[4]?.label).toContain(`+${w.overheat} Overheat`);
  }
});
