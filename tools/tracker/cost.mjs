// Fills in docs/tracker/costs.md from the Claude Code and Codex logs on this machine.
import { readFile, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";

const root = fileURLToPath(new URL("../../", import.meta.url)).replace(/\/$/, "");
const server = await createServer({ configFile: false, server: { middlewareMode: true, hmr: false }, appType: "custom", logLevel: "error" });
async function run() {
  const { readUsage, sessionTag } = await server.ssrLoadModule("/tools/tracker/usage.ts");
  if (process.argv[2] === "--session") {
    const id = process.argv[3] || process.env.CLAUDE_CODE_SESSION_ID || process.env.CODEX_THREAD_ID;
    if (!id) throw new Error("Provide your current session ID after --session.");
    console.log(sessionTag(id));
    return;
  }
  const replies = await readUsage(root, homedir());
  const { costsPath, fillCosts, parseCosts, sumCosts, hasPrice } = await server.ssrLoadModule("/tools/tracker/shared/cost.ts");
  const path = join(root, costsPath);
  const missing = new Set(replies.filter(usage => !hasPrice(usage)).map(usage => usage.model));
  if (missing.size) console.warn("No estimate for rows containing:", [...missing].join(", "));
  const text = fillCosts(await readFile(path, "utf8"), replies);
  await writeFile(path, text);
  const total = sumCosts(parseCosts(text).map((stretch) => stretch.cost));
  console.log(
    replies.length === 0
      ? "No project logs found. The table is unchanged."
      : `${costsPath}: about $${(total?.usd ?? 0).toFixed(2)} in all.`,
  );
}

try {
  await run();
} finally {
  await server.close();
}
