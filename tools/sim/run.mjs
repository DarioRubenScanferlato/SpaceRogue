// Prints the battle report. Vite loads the game's TypeScript.
import { createServer } from "vite";

const server = await createServer({ configFile: false, server: { middlewareMode: true, hmr: false }, appType: "custom", logLevel: "error" });
try {
  const { report } = await server.ssrLoadModule("/tools/sim/report.ts");
  const { runReport, routeReport } = await server.ssrLoadModule("/tools/sim/runs.ts");
  if (process.argv.includes("--fleets")) {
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
  } else if (process.argv.includes("--routes")) console.log(routeReport());
  else {
    if (!process.argv.includes("--runs")) console.log(report());
    console.log(runReport());
  }
} finally {
  await server.close();
}
