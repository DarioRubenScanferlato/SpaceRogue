import { betaRun } from "../../src/content/run";
import { sample, type Attempt } from "./campaign";
import { compare } from "./campaignReport";

export function restReport(seeds = 500) {
  const lines = [
    "| Repair % | Heal below % | Wins | Gained | Lost | Stranded | Rests | Hull | Explores | Credits | Fuel | Ammo | Goods | Left |",
    "| ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |",
  ];
  let control: Attempt[] | undefined;
  for (const [repairShare, healBelow] of [[0.3, 1], [0.4, 1], [0.3, 0.8], [0.4, 0.8], [0.3, 0]] as const) {
    const config = { ...betaRun, rest: { ...betaRun.rest, repairShare } };
    const finds = { credits: 0, fuel: 0, ammo: 0, goods: 0 };
    let rests = 0, hull = 0, explores = 0, left = 0;
    const runs = sample(1, seeds, undefined, config, {
      healBelow,
      record(result) {
        if (result.kind === "rest") {
          rests++;
          hull += result.repaired;
        } else {
          explores++;
          finds[typeof result.found === "string" ? result.found : "goods"] += result.amount;
          left += result.leftBehind;
        }
      },
    });
    control ??= runs;
    const { won, gained, lost } = compare(control, runs);
    const stranded = runs.filter(r => r.end === "fuel").length;
    const row = [repairShare * 100, healBelow * 100, won, gained, lost, stranded, rests, hull, explores,
      finds.credits, finds.fuel, finds.ammo, finds.goods, left];
    lines.push("| " + row.join(" | ") + " |");
  }
  return lines.join("\n");
}
