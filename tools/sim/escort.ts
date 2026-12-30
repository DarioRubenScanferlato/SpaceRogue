/** T201. The same Act 1 fights with and without a rescued ship alongside. */
import { betaRun } from "../../src/content/run";
import { createBattle, stepBattle, stepSeconds } from "../../src/game/battle";
import { newAlly, newEscort } from "../../src/game/ally";
import { createRun } from "../../src/game/run";

export function escortReport(seeds = 120) {
  const rows = new Map<string, { count: number; wins: number; lost: number }>();
  for (let seed = 1; seed <= seeds; seed++) {
    const run = createRun(betaRun, seed);
    if (run.stage.name !== "pickShip") throw Error("No starter fleet");
    for (const enemy of [...betaRun.enemies.filter(e => betaRun.fightRatings.includes(e.challenge)), betaRun.boss]) {
      for (const escort of [false, true]) {
        const key = `${enemy === betaRun.boss ? "Act 1 boss" : "Act 1 ordinary"}, ${escort ? "with escort" : "alone"}`;
        const row = rows.get(key) ?? { count: 0, wins: 0, lost: 0 };
        for (const ship of run.stage.offers) {
          let battle = createBattle(ship, enemy, seed, run, betaRun.spreadWeaponPower);
          if (escort) battle = { ...battle, ally: newAlly(newEscort(seed)) };
          while (!battle.outcome && battle.step < 600 / stepSeconds) battle = stepBattle(battle).state;
          row.count++;
          if (battle.outcome === "won") row.wins++;
          row.lost += ship.hull - Math.max(0, battle.hull);
        }
        rows.set(key, row);
      }
    }
  }
  return ["Matched starting ships and enemies, default power, 600s limit.",
    ...Array.from(rows).sort(([a], [b]) => a.localeCompare(b)).map(([key, r]) =>
      `${key}: ${r.count} fights, ${(100 * r.wins / r.count).toFixed(1)}% wins, ${(r.lost / r.count).toFixed(2)} hull lost`),
  ].join("\n");
}
