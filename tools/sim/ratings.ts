import { betaRun } from "../../src/content/run";
import { createBattle, stepBattle, stepSeconds } from "../../src/game/battle";
import { generateEnemy } from "../../src/game/variants";
import { lanes } from "../../src/game/map";
import { campaign } from "./campaign";

/** D37. Replay every ordinary candidate against the same actual departures from each act port. */
export function ratingReport(count = 30) {
  const pools = [betaRun, ...betaRun.laterActs!].map(config =>
    config.enemies.filter(e => e.challenge < config.eliteRating!).map(base =>
      ({ base, fights: 0, losses: 0, hull: 0, unfinished: 0 })));
  for (let seed = 1; seed <= count; seed++) for (let pick = 0; pick < 3; pick++) {
    for (const policy of ["Cautious", "Aggressive"] as const) {
      campaign(seed, pick, policy, lanes[(seed + pick) % lanes.length]!, undefined, betaRun, undefined, run => {
        if (run.stage.name !== "travel") throw Error("Expected departure");
        const ship = run.stage.ship;
        for (const row of pools[(run.act ?? 1) - 1]!) {
          const enemy = generateEnemy(row.base, run.rngState);
          let fight = createBattle(ship, enemy, run.rngState, run, betaRun.spreadWeaponPower);
          while (!fight.outcome && fight.step < 600 / stepSeconds) fight = stepBattle(fight).state;
          row.fights++;
          if (fight.outcome === "lost") row.losses++;
          if (!fight.outcome || fight.outcome === "draw") row.unfinished++;
          row.hull += ship.hull - Math.max(0, fight.hull);
        }
      });
    }
  }
  const lines = [`Seeds 1–${count}, both route policies, all offers. Default power, 600s cap.`,
    "Act | Template | Departures | Enemy wins | Mean hull lost | Draw or cap"];
  pools.forEach((pool, act) => {
    for (const r of pool.sort((a, b) => a.losses - b.losses || a.hull - b.hull)) {
      lines.push([act + 1, r.base.name, r.fights, r.losses, r.fights ? (r.hull / r.fights).toFixed(2) : "—", r.unfinished].join(" | "));
    }
  });
  return lines.join("\n");
}
