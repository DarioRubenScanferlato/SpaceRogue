import { betaRun } from "../../src/content/run";
import { createBattle, stepBattle, stepSeconds } from "../../src/game/battle";
import { createRun } from "../../src/game/run";
import { canSplit, generateEnemy, splitFleet } from "../../src/game/variants";

export function formationReport() {
  const rows = new Map<string, { count: number; wins: number; lost: number; unfinished: number }>();
  for (let seed = 1; seed <= 120; seed++) {
    const run = createRun(betaRun, seed);
    if (run.stage.name !== "pickShip") throw Error("No starter fleet");
    for (const [act, config] of [betaRun, ...betaRun.laterActs!].entries()) {
      for (const base of config.enemies) {
        if (!config.fightRatings.includes(base.challenge)) continue;
        const lead = generateEnemy(base, seed);
        if (!canSplit(lead)) continue;
        for (const n of [1, 2, 3] as const) {
          const [enemy, ...escorts] = n === 1 ? [lead] as const : splitFleet(lead, n);
          const key = `Act ${act + 1} • rating ${base.challenge} • ${base.name} ×${n}`;
          const row = rows.get(key) ?? { count: 0, wins: 0, lost: 0, unfinished: 0 };
          for (const ship of run.stage.offers) {
            let b = createBattle(ship, enemy, seed, run, betaRun.spreadWeaponPower, escorts);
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
  return ["Matched starters and chassis, seeds 1–120. Default power, focus in order, 600s limit.",
    ...Array.from(rows, ([key, r]) =>
      `${key}: ${r.count} fights, ${(100 * r.wins / r.count).toFixed(1)}% wins, ${(r.lost / r.count).toFixed(2)} hull lost, ${r.unfinished} unfinished`),
  ].join("\n");
}
