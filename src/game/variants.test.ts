import { describe, expect, it } from "vitest";
import { enemies } from "../content/enemies";
import { buildEnemy, encounterEnemy } from "./variants";

const skiff = enemies[0];
const builds = skiff.builds!;

describe("enemy builds", () => {
  it("gives the same encounter the same build, and other encounters all of them", () => {
    expect(encounterEnemy(skiff, "seed 4 node 2")).toEqual(encounterEnemy(skiff, "seed 4 node 2"));
    const seen = Array.from({ length: 60 }, (_, i) => encounterEnemy(skiff, `seed ${i}`).build);
    expect(new Set(seen)).toEqual(new Set(builds.map((build) => build.id)));
  });

  it("leaves an enemy without builds as it is", () => {
    expect(encounterEnemy(enemies[1]!, "anywhere")).toBe(enemies[1]);
  });

  it("makes every build usable: it can shoot and be hit, with a gun on its drawing", () => {
    for (const act of [1, 1.25, 1.5]) {
      for (const build of builds) {
        const made = buildEnemy({ ...skiff, hull: Math.ceil(skiff.hull * act) }, build);
        expect(made.hull).toBeGreaterThan(0);
        expect(made.drawing.some((row) => row.includes("W"))).toBe(true);
        for (const gun of made.weapons) {
          expect(gun.damage).toBeGreaterThanOrEqual(1);
          expect(gun.shots).toBeGreaterThanOrEqual(1);
          expect(gun.cooldownSeconds).toBeGreaterThan(0);
        }
      }
    }
  });

  it("keeps the damage per second the same across builds", () => {
    const perSecond = builds.map((build) => buildEnemy(skiff, build).weapons
      .reduce((total, gun) => total + gun.damage * gun.shots / gun.cooldownSeconds, 0));
    for (const value of perSecond) expect(value).toBeCloseTo(perSecond[0]!);
  });
});
