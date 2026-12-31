// Prints the battle report. Vite loads the game's TypeScript.
import { createServer } from "vite";

const server = await createServer({ configFile: false, server: { middlewareMode: true, hmr: false }, appType: "custom", logLevel: "error" });
try {
  const { report } = await server.ssrLoadModule("/tools/sim/report.ts");
  const { runReport, routeReport } = await server.ssrLoadModule("/tools/sim/runs.ts");
  if (process.argv.includes("--factions")) {
    const { factionReport } = await server.ssrLoadModule("/tools/sim/factions.ts");
    console.log(factionReport());
  } else if (process.argv.includes("--perks")) {
    const { perkReport } = await server.ssrLoadModule("/tools/sim/perks.ts");
    console.log(perkReport());
  } else if (process.argv.includes("--welder")) {
    const { welderReport } = await server.ssrLoadModule("/tools/sim/welder.ts");
    console.log(welderReport());
  } else if (process.argv.includes("--plasma")) {
    const { plasmaReport } = await server.ssrLoadModule("/tools/sim/plasma.ts");
    console.log(plasmaReport());
  } else if (process.argv.includes("--difficulty")) {
    const { difficultyReport } = await server.ssrLoadModule("/tools/sim/difficulty.ts");
    console.log(difficultyReport());
  } else if (process.argv.includes("--upgrade-runs")) {
    const { upgradeRunReport } = await server.ssrLoadModule("/tools/sim/upgradeRuns.ts");
    console.log(upgradeRunReport());
  } else if (process.argv.includes("--escort")) {
    const { escortReport } = await server.ssrLoadModule("/tools/sim/escort.ts");
    console.log(escortReport());
  } else if (process.argv.includes("--support")) {
    const { supportReport } = await server.ssrLoadModule("/tools/sim/support.ts");
    console.log(supportReport());
  } else if (process.argv.includes("--formations")) {
    const { formationReport } = await server.ssrLoadModule("/tools/sim/formations.ts");
    console.log(formationReport());
  } else if (process.argv.includes("--ratings")) {
    const { ratingReport } = await server.ssrLoadModule("/tools/sim/ratings.ts");
    console.log(ratingReport());
  } else if (process.argv.includes("--timing")) {
    const { timingReport } = await server.ssrLoadModule("/tools/sim/timing.ts");
    console.log(timingReport());
  } else if (process.argv.includes("--rests")) {
    const { restReport } = await server.ssrLoadModule("/tools/sim/restReport.ts");
    console.log(restReport());
  } else if (process.argv.includes("--recovery")) {
    const { recoveryReport } = await server.ssrLoadModule("/tools/sim/campaignReport.ts");
    console.log(recoveryReport());
  } else if (process.argv.includes("--campaign")) {
    const { campaignReport } = await server.ssrLoadModule("/tools/sim/campaignReport.ts");
    console.log(campaignReport());
  } else if (process.argv.includes("--shields")) {
    const { shieldReport } = await server.ssrLoadModule("/tools/sim/shields.ts");
    console.log(shieldReport());
  } else if (process.argv.includes("--combat-mods")) {
    const { combatModReport } = await server.ssrLoadModule("/tools/sim/combatMods.ts");
    console.log(combatModReport());
  } else if (process.argv.includes("--fleets")) {
    const { fleetReport } = await server.ssrLoadModule("/tools/sim/fleets.ts");
    console.log(fleetReport());
  } else if (process.argv.includes("--openings")) {
    const { openingReport } = await server.ssrLoadModule("/tools/sim/openings.ts");
    console.log(openingReport());
  } else if (process.argv.includes("--modules")) {
    const { moduleReport } = await server.ssrLoadModule("/tools/sim/moduleStudy.ts");
    console.log(moduleReport());
  } else if (process.argv.includes("--rewards")) {
    const { rewardReport } = await server.ssrLoadModule("/tools/sim/runs.ts");
    console.log(rewardReport());
  } else if (process.argv.includes("--upgrades")) {
    const { upgradeReport } = await server.ssrLoadModule("/tools/sim/upgrades.ts");
    console.log(upgradeReport());
    const { evolutionReport } = await server.ssrLoadModule("/tools/sim/evolutions.ts");
    console.log(evolutionReport());
  } else if (process.argv.includes("--routes")) console.log(routeReport());
  else {
    if (!process.argv.includes("--runs")) {
      console.log(report());
      const { timingReport } = await server.ssrLoadModule("/tools/sim/timing.ts");
      console.log(timingReport());
      const { shieldReport } = await server.ssrLoadModule("/tools/sim/shields.ts");
      console.log(shieldReport());
    }
    console.log(runReport());
    const { rewardComparison } = await server.ssrLoadModule("/tools/sim/campaignReport.ts");
    console.log(rewardComparison());
  }
} finally {
  await server.close();
}
