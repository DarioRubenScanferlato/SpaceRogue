/** T200. A leader with a support ship against the same leader alone, on matched starters. */
import { betaRun } from "../../src/content/run";
import { createBattle, stepBattle, stepSeconds } from "../../src/game/battle";
import { createRun } from "../../src/game/run";
import { supportFleet, type SupportRole } from "../../src/game/support";
import { generateEnemy } from "../../src/game/variants";

export function supportReport(seeds = 120) {
  const rows = new Map<string, { count: number; wins: number; lost: number; unfinished: number }>();
  for (let seed = 1; seed <= seeds; seed++) {
    const run = createRun(betaRun, seed);
    if (run.stage.name !== "pickShip") throw Error("No starter fleet");
    for (const [act, config] of [betaRun, ...betaRun.laterActs!].entries()) {
      for (const base of config.enemies) {
        if (!config.fightRatings.includes(base.challenge)) continue;
        const lead = generateEnemy(base, seed);
        if (!lead.frame) continue;
        for (const kind of ["alone", "repair", "jammer"] as const) {
          // Guns left on the leader, or all turned on the support ship first.
          for (const first of kind === "alone" ? ["leader"] : ["leader", "support"]) {
            const [enemy, ...escorts] = kind === "alone" ? [lead] : supportFleet(lead, kind as SupportRole);
            const key = `Act ${act + 1} • ${kind}${kind === "alone" ? "" : `, ${first} first`}`;
            const row = rows.get(key) ?? { count: 0, wins: 0, lost: 0, unfinished: 0 };
            for (const ship of run.stage.offers) {
              let battle = createBattle(ship, enemy!, seed, run, betaRun.spreadWeaponPower, escorts);
              if (first === "support") battle = { ...battle, weapons: battle.weapons.map(gun => ({ ...gun, enemyIndex: 1 })) };
              while (!battle.outcome && battle.step < 600 / stepSeconds) battle = stepBattle(battle).state;
              row.count++;
              if (!battle.outcome) row.unfinished++;
              if (battle.outcome === "won") row.wins++;
              row.lost += ship.hull - Math.max(0, battle.hull);
            }
            rows.set(key, row);
          }
        }
      }
    }
  }
  return ["Matched starters and leaders, default power, 600s limit. All enemy kinds of an act pooled.",
    ...Array.from(rows).sort(([a], [b]) => a.localeCompare(b)).map(([key, r]) =>
      `${key}: ${r.count} fights, ${(100 * r.wins / r.count).toFixed(1)}% wins, ${(r.lost / r.count).toFixed(2)} hull lost, ${r.unfinished} unfinished`),
  ].join("\n");
}
