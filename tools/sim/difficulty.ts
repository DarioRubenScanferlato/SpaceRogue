import { betaRun } from "../../src/content/run";
import type { RunConfig } from "../../src/game/run";
import { sample, type Attempt } from "./campaign";

const pct = (n: number, total: number) => total ? (100 * n / total).toFixed(1) + "%" : "—";
/** The third of the act a jump falls in, or its station. */
const part = (jump: number) => jump > 15 ? "station" : jump > 10 ? "jumps 11–15" : jump > 5 ? "jumps 6–10" : "jumps 1–5";
const parts = ["jumps 1–5", "jumps 6–10", "jumps 11–15", "station"];

/** Deaths by act, stretch and cause over the same seeded starts (T235). */
export function difficulty(runs: Attempt[]) {
  const lines = ["| Act | Entered | Cleared | " + parts.join(" | ") + " | Most common causes |",
    "| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |"];
  for (let act = 1; act <= 3; act++) {
    const entered = runs.filter(r => r.entries.length >= act).length;
    const cleared = runs.filter(r => r.entries.length > act || r.end === "win").length;
    const deaths = runs.flatMap(r => r.death?.act === act ? [r.death] : []);
    const causes = new Map<string, number>();
    for (const d of deaths) causes.set(d.cause, (causes.get(d.cause) ?? 0) + 1);
    const top = [...causes].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 5)
      .map(([cause, n]) => `${cause} ${pct(n, deaths.length)}`).join(", ");
    lines.push(`| ${act} | ${entered} | ${pct(cleared, entered)} | ${parts.map(p => deaths.filter(d => part(d.jump) === p).length).join(" | ")} | ${top} |`);
  }
  const wins = runs.filter(r => r.end === "win").length;
  lines.push("", `Wins ${wins} of ${runs.length} (${pct(wins, runs.length)}).`);
  return lines.join("\n");
}

/** The same config with every elite's hull scaled, in all three acts. */
function softerElites(config: RunConfig, scale: number): RunConfig {
  const soften = <T extends Pick<RunConfig, "enemies" | "eliteRating">>(act: T): T => {
    const [first, ...rest] = act.enemies.map(enemy => enemy.challenge === act.eliteRating
      ? { ...enemy, hull: Math.ceil(enemy.hull * scale) } : enemy);
    return { ...act, enemies: [first!, ...rest] };
  };
  return { ...soften(config), laterActs: config.laterActs!.map(soften) };
}

/** Each variant replays the same starts. Only the first two describe the game as it is. */
export function difficultyReport(seeds = 500) {
  const variants: [string, RunConfig, boolean][] = [
    ["The game now", betaRun, false],
    ["The game now, pilot steers round elites", betaRun, true],
    ["Elite hull at 75%, pilot steers round elites", softerElites(betaRun, 0.75), true],
    ["Fights pay credits and supplies, not a bonus, pilot steers round elites", { ...betaRun, fightChoices: false }, true],
  ];
  return variants.map(([name, config, avoid]) =>
    `### ${name}\n\n${difficulty(sample(1, seeds, undefined, config, undefined, avoid))}`).join("\n\n");
}
