import { betaRun } from "../../src/content/run";
import { lanes } from "../../src/game/map";
import { sample, type Attempt } from "./campaign";

const wins = (runs: Attempt[]) => runs.filter(r => r.end === "win").length;
const mean = <T>(rows: T[], read: (row: T) => number) => rows.reduce((s, r) => s + read(r), 0) / rows.length;
const pct = (n: number, total: number) => total ? (100 * n / total).toFixed(1) + "%" : "—";
const delta = (n: number) => (n > 0 ? "+" : "") + n.toFixed(2);

export function compare(control: Attempt[], runs: Attempt[]) {
  if (control.length !== runs.length || !runs.length) throw Error("Incomplete comparison");
  const gained = runs.filter((r, i) => r.end === "win" && control[i]!.end !== "win").length;
  const lost = runs.filter((r, i) => r.end !== "win" && control[i]!.end === "win").length;
  const jumps = mean(runs, r => r.jumps) - mean(control, r => r.jumps);
  return { gained, lost, jumps, lift: 100 * (gained - lost) / control.length, won: wins(runs) };
}

const seeds = 500;
export function campaignReport(base = sample(1, seeds), control = sample(1001, seeds, null),
  trials = betaRun.port.items.map(item => sample(1001, seeds, item))) {
  const lines = [
    "## Survival by route preference", "",
    "| Preference | Starts | Act 2 | Act 3 | Wins | Win rate | Hull losses | Stranded | Draw / cap | Mean jumps |",
    "| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |",
  ];
  for (const policy of ["Cautious", "Aggressive", "All"]) {
    const rows = base.filter(r => policy === "All" || r.policy === policy);
    const count = (end: Attempt["end"]) => rows.filter(r => r.end === end).length;
    lines.push(`| ${policy} | ${rows.length} | ${rows.filter(r => r.entries.length >= 2).length} | ${rows.filter(r => r.entries.length === 3).length} | ${wins(rows)} | ${pct(wins(rows), rows.length)} | ${count("hull")} | ${count("fuel")} | ${count("draw")} | ${mean(rows, r => r.jumps).toFixed(1)} |`);
  }
  lines.push("", "## Where runs end", "",
    "Entry resources are averages before the port bonus. Hull percentage averages each ship’s fraction of maximum hull. Fights and healing stops include partial acts. Reaching the station includes losing there. Clear rate uses everyone who entered that act.", "",
    "| Act | Entered | Hull | Hull % | Fuel | Credits | Fights | Heals | Station | Cleared | Clear rate |",
    "| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |");
  for (let i = 0; i < 3; i++) {
    const entries = base.flatMap(r => r.entries[i] ?? []);
    const avg = (key: "hull" | "fuel" | "credits" | "fights" | "rests") => mean(entries, e => e[key]).toFixed(1);
    const cleared = base.filter(r => r.entries.length > i + 1 || r.end === "win").length;
    lines.push(`| ${i+1} | ${entries.length} | ${avg("hull")} | ${pct(mean(entries, e => e.hull / e.max), 1)} | ${avg("fuel")} | ${avg("credits")} | ${avg("fights")} | ${avg("rests")} | ${entries.filter(e => e.exit).length} | ${cleared} | ${pct(cleared, entries.length)} |`);
  }
  lines.push("", "### Act 2 by arrival condition", "",
    "Starting jump nine means the ship survived the first half and had fuel to continue. Differences also reflect build quality and routing.", "",
    "| Entry hull | Ships | Started jump nine | Share | Reached Act 3 | Share |",
    "| --- | ---: | ---: | ---: | ---: | ---: |");
  for (const hurt of [true, false]) {
    const rows = base.filter(({ entries: [, e] }) => e && (2 * e.hull <= e.max) === hurt);
    const mid = rows.filter(r => r.jumps > 24).length;
    const passed = rows.filter(r => r.entries.length === 3).length;
    lines.push(`| ${hurt ? "Half or less" : "Above half"} | ${rows.length} | ${mid} | ${pct(mid, rows.length)} | ${passed} | ${pct(passed, rows.length)} |`);
  }
  lines.push("", "### Station outcomes", "", "Counts pool all acts. Paying includes handing over weapons. These are visits by survivors, so a high success rate alone does not establish the safest route.", "",
    "| Station | Arrivals | Paid | Fought | Won fights | Failed to pass |",
    "| --- | ---: | ---: | ---: | ---: | ---: |");
  for (const lane of lanes) {
    const visits = base.flatMap(r => r.entries.filter(e => e.exit === lane));
    const paid = visits.filter(e => e.paid).length;
    const failed = base.filter(r => r.end !== "win" && r.entries.at(-1)?.exit === lane).length;
    lines.push(`| ${lane} | ${visits.length} | ${paid} | ${visits.length - paid} | ${visits.length - paid - failed} | ${failed} |`);
  }
  lines.push("", "## Ship mod rankings", "",
    `No-mod control won ${wins(control)} of ${control.length} (${pct(wins(control), control.length)}) and averaged ${mean(control, r => r.jumps).toFixed(2)} jumps. Each mod uses the same ${control.length} starts. Gained and lost count victories that flipped relative to control. Lift is the difference in win rate in percentage points. Ties use change in mean jumps, including the final jump on a loss. Price is shown for context and was never charged.`, "",
    "| Mod | Price | Wins | Win rate | Lift (pp) | Gained | Lost | Δ jumps |",
    "| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |");
  const ranking = betaRun.port.items.map((item, i) => ({ item, ...compare(control, trials[i]!) }));
  ranking.sort((a,b) => b.lift - a.lift || b.jumps - a.jumps);
  for (const { item, won, lift, gained, lost, jumps } of ranking) {
    lines.push(`| ${item.name} | ${item.price} | ${won} | ${pct(won, control.length)} | ${delta(lift)} | ${gained} | ${lost} | ${delta(jumps)} |`);
  }
  lines.push("", "### Do the leaders depend on routing?", "",
    "Wins per 1,500 attempts for each preference. The approximate 95% interval describes overall lift relative to control. For each of 500 seeds, average the six paired differences in victory (1 or 0) and convert to percentage points. Take the mean plus or minus 1.96 sample standard errors across seeds. This accounts for shared starts within seeds, but cannot capture pilot bias or correct for selecting the leaders.", "",
    "| Starting equipment | Cautious wins | Aggressive wins | Overall lift interval (pp) |",
    "| --- | ---: | ---: | ---: |");
  const split = (rows: Attempt[]) => ["Cautious", "Aggressive"].map(p => wins(rows.filter(r => r.policy === p))).join(" | ");
  lines.push(`| No mod | ${split(control)} | — |`);
  for (const { item, lift } of ranking.slice(0, 3)) {
    const rows = trials[betaRun.port.items.indexOf(item)]!;
    const margin = seedMargin(control, rows, lift);
    lines.push(`| ${item.name} | ${split(rows)} | ${delta(lift - margin)} to ${delta(lift + margin)} |`);
  }
  return lines.join("\n");
}

// The six starts on a seed share maps and offers. Keep them together for uncertainty estimates.
export function seedMargin(control: Attempt[], runs: Attempt[], lift: number) {
  const count = control.length / 6;
  if (!Number.isInteger(count) || count < 2 || control.length !== runs.length) throw Error("Need complete seed groups");
  let squares = 0;
  for (let i = 0; i < control.length; i += 6) {
    const change = wins(runs.slice(i, i + 6)) - wins(control.slice(i, i + 6));
    squares += (100 * change / 6 - lift) ** 2;
  }
  return 1.96 * Math.sqrt(squares / (count - 1) / count);
}

/** Entry to the next act proves a clear. Only a victory clears the last one. */
export function actReport(rows: Attempt[]) {
  const lines = ["Beta with fight choices · all station routes", "Act | Entered | Cleared | Clear rate | Mean entry hull"];
  for (let i = 0; i < 3; i++) {
    const entries = rows.flatMap(r => r.entries[i] ?? []);
    const cleared = i === 2 ? wins(rows) : rows.filter(r => r.entries[i + 1]).length;
    const hull = entries.length ? mean(entries, e => e.hull).toFixed(1) : "—";
    lines.push([i + 1, entries.length, cleared, pct(cleared, entries.length), hull].join(" | "));
  }
  return lines.join("\n");
}

export function rewardComparison(count = 50) {
  const lines = [`Beta fight rewards · seeds 1–${count}, all ships and both route preferences`,
    "Policy | Wins | Act 2 arrivals | Mean entry hull | Fuel | Credits"];
  for (const fightChoices of [false, true]) {
    const rows = sample(1, count, undefined, { ...betaRun, fightChoices });
    const arrivals = rows.flatMap(r => r.entries[1] ?? []);
    const avg = (key: "hull" | "fuel" | "credits") => arrivals.length ? mean(arrivals, e => e[key]).toFixed(1) : "—";
    lines.push([fightChoices ? "Choose" : "Skip", pct(wins(rows), rows.length), arrivals.length, avg("hull"), avg("fuel"), avg("credits")].join(" | "));
    if (fightChoices) lines.push("", actReport(rows));
  }
  return lines.join("\n");
}

/** Change one policy at a time, keeping the original offers, pilots and seeds. */
export function recoveryReport() {
  const lines = [
    "| Rules | Act 2 | Arrival hull | Act 2 jump 9 | Act 3 | Wins | Win rate | Stranded |",
    "| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |",
  ];
  const noShop = { ...betaRun.port, prices: { ...betaRun.port.prices, repair: undefined } };
  const noTransition = { ...betaRun, transitionRepair: 0 };
  const rewards = { ...noTransition, port: noShop };
  for (const [label, config] of [
    ["Original baseline", { ...rewards, fightChoices: false }],
    ["Fight choices", rewards],
    ["Choices and shops", noTransition],
    ["Choices, shops and transitions", betaRun],
  ] as const) {
    const rows = sample(1, seeds, undefined, config);
    const arrivals = rows.flatMap(r => r.entries[1] ?? []);
    const hull = pct(mean(arrivals, e => e.hull / e.max), 1);
    const middle = rows.filter(r => r.jumps > 24).length;
    const third = rows.filter(r => r.entries.length === 3).length;
    const fuel = rows.filter(r => r.end === "fuel").length;
    lines.push(`| ${label} | ${arrivals.length} | ${hull} | ${middle} | ${third} | ${wins(rows)} | ${pct(wins(rows), rows.length)} | ${fuel} |`);
  }
  return lines.join("\n");
}
