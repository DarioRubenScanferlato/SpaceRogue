import { betaRun } from "../../src/content/run";
import { createBattle, stepBattle, stepSeconds } from "../../src/game/battle";
import { createRun } from "../../src/game/run";
import { generateEnemy } from "../../src/game/variants";

/** Paired stress test on the same starts. These are not ratings for later act entrants. */
export function fleetReport() {
  const rows = new Map<string, { count: number; wins: number; lost: number; unfinished: number }>();
  for (let seed = 1; seed <= 30; seed++) {
    const run = createRun(betaRun, seed);
    if (run.stage.name !== "pickShip") throw Error("No starter fleet");
    for (const [act, config] of [betaRun, ...betaRun.laterActs!].entries()) {
      for (const base of config.enemies) {
        if (!config.fightRatings.includes(base.challenge) && config.eliteRating !== base.challenge) continue;
        const variant = generateEnemy(base, seed);
        if (!variant.frame) continue;
        for (const enemy of [base, variant]) {
          const key = `Act ${act + 1} • rating ${base.challenge} • ${enemy.frame ? "generated" : "original"}`;
          const row = rows.get(key) ?? { count: 0, wins: 0, lost: 0, unfinished: 0 };
          for (const ship of run.stage.offers) {
            let b = createBattle(ship, enemy, seed, run, betaRun.spreadWeaponPower);
            while (!b.outcome && b.step < 600 / stepSeconds) b = stepBattle(b).state;
            row.count++;
            if (!b.outcome) row.unfinished++;
            if (b.outcome === "won") row.wins++;
            row.lost += ship.hull - Math.max(0, b.hull);
          }
          rows.set(key, row);
        }
      }
    }
  }
  return ["90 unupgraded beta starts, default power, 600s limit. Player results by current rating.",
    ...Array.from(rows, ([key, r]) =>
      `${key}: ${r.count} fights, ${(100 * r.wins / r.count).toFixed(1)}% wins, ${(r.lost / r.count).toFixed(2)} hull lost, ${r.unfinished} unfinished`),
  ].join("\n");
}
