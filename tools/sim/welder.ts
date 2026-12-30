/** T285. Whole runs on the same maps, answering the Moonlighting welder three ways. */
import { upgradeEvent } from "../../src/content/events";
import { betaRun } from "../../src/content/run";
import { whyNot } from "../../src/game/event";
import { lanes } from "../../src/game/map";
import { applyAction, type RunConfig, type RunState } from "../../src/game/run";
import { campaign } from "./campaign";

/** The bot only holds the torch with hull to spare. */
const spare = 12;

const answers = {
  "Walk past": [2],
  "Pay when able": [0, 2],
  "Pay, or else hold the torch": [0, 1, 2],
};

/** Every event node is the welder: an upper bound on what it can do. */
function onlyWelders(config: RunConfig): RunConfig {
  return { ...config, events: [upgradeEvent],
    ...(config.laterActs && { laterActs: config.laterActs.map(act => ({ ...act, events: [upgradeEvent] as const })) }) };
}

export function welderReport(seeds = 300) {
  const lines = [`Moonlighting welder. Seeds 1–${seeds}, three ships each, cautious power. The torch needs over ${spare} hull.`];
  for (const [title, config] of [["In the game", betaRun], ["Every event is the welder", onlyWelders(betaRun)]] as const) {
    lines.push("", title, "", "| Answer | Runs | Met it | Upgrades a run | Wins | Jumps |", "| --- | --- | --- | --- | --- | --- |");
    for (const [name, order] of Object.entries(answers)) {
      let runs = 0, met = 0, taken = 0, wins = 0, jumps = 0;
      for (let seed = 1; seed <= seeds; seed++) {
        for (let pick = 0; pick < 3; pick++) {
          let meetings = 0;
          const answer = (state: RunState) => {
            const { stage } = state;
            if (stage.name !== "event" || stage.eventId !== upgradeEvent.id) return;
            meetings++;
            const index = order.find(i => !whyNot(state, stage.ship, upgradeEvent.choices[i]!, stage.terms) &&
              (i !== 1 || stage.ship.hull > spare))!;
            // The rules are pure, so the outcome of the roll can be read before the bot takes it.
            const after = applyAction(config, state, { type: "choose", index });
            if (after.stage.name === "event" && (after.stage.ship.perks?.length ?? 0) > (stage.ship.perks?.length ?? 0)) taken++;
            return index;
          };
          const result = campaign(seed, pick, "Cautious", lanes[(seed + pick) % 3]!, undefined, config,
            undefined, undefined, undefined, false, undefined, answer);
          runs++;
          jumps += result.jumps;
          if (result.end === "win") wins++;
          if (meetings) met++;
        }
      }
      lines.push(`| ${name} | ${runs} | ${(100 * met / runs).toFixed(0)}% | ${(taken / runs).toFixed(2)} | ` +
        `${(100 * wins / runs).toFixed(1)}% | ${(jumps / runs).toFixed(1)} |`);
    }
  }
  return lines.join("\n");
}
