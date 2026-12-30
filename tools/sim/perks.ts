/** Station rewards on matched starts (T262): the modules against the upgrades that can now take their
 * place. Act 1 is the same in every arm, so any difference comes from what the station gave. */
import { betaRun } from "../../src/content/run";
import { lanes } from "../../src/game/map";
import { campaign, type Attempt } from "./campaign";

const seeds = 500;
const modules = betaRun.port.stationModules.map(m => m.id);
const perks = (betaRun.port.perks ?? []).map(p => p.id);
const pairs = (ids: readonly string[]) => ids.flatMap((a, i) => ids.slice(i + 1).map(b => [a, b] as const));
const pct = (n: number, total: number) => total ? (100 * n / total).toFixed(1) + "%" : "—";

function arm(rewards: readonly string[]): Attempt[] {
  const runs: Attempt[] = [];
  for (let seed = 1001; seed < 1001 + seeds; seed++) {
    for (let pick = 0; pick < 3; pick++) {
      for (const policy of ["Cautious", "Aggressive"] as const) {
        runs.push(campaign(seed, pick, policy, lanes[(seed + pick) % 3]!, undefined, betaRun, undefined,
          undefined, undefined, false, rewards));
      }
    }
  }
  return runs;
}

export function perkReport(): string {
  const lines = ["## Station rewards on matched starts", "",
    `${seeds * 6} starts per row. The first id is taken before Act 2, the second before Act 3.`, "",
    "| Kind | Rewards | Cleared Act 2 | of arrivals | Wins | of Act 3 arrivals | Win rate |",
    "| --- | --- | ---: | ---: | ---: | ---: | ---: |"];
  const row = (kind: string, rewards: readonly string[]) => {
    const runs = arm(rewards);
    const second = runs.filter(r => r.entries.length >= 2), third = runs.filter(r => r.entries.length === 3);
    const wins = runs.filter(r => r.end === "win").length;
    lines.push(`| ${kind} | ${rewards.join(" + ") || "nothing"} | ${third.length} | ${pct(third.length, second.length)} | ${wins} | ${pct(wins, third.length)} | ${pct(wins, runs.length)} |`);
  };
  row("Skip", []);
  for (const id of modules) row("One module", [id]);
  for (const id of perks) row("One upgrade", [id]);
  for (const pair of pairs(modules)) row("Two modules", pair);
  for (const pair of pairs(perks)) row("Two upgrades", pair);
  return lines.join("\n");
}
