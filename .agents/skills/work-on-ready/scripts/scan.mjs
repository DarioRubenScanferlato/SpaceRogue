import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { readTracker, readyBuilds } from "../../../../tools/tracker/shared/task.ts";
import { deletionRequests, deletionsPath } from "../../../../tools/tracker/shared/deletions.ts";

const git = (...args) => execFileSync("git", args, { encoding: "utf8" }).trim();
const owner = git("worktree", "list", "--porcelain").split("\n")[0].slice("worktree ".length);
process.chdir(owner);
const state = join(git("rev-parse", "--git-common-dir"), "work-on-ready.json");
const paths = ["AGENTS.md", ...readdirSync("docs", { recursive: true })
  .filter(p => p.endsWith(".md") && p !== "tracker/costs.md").sort().map(p => "docs/" + p)];
const files = paths.map(path => ({ path, text: readFileSync(path, "utf8") }));
const tracker = readTracker(files);
if (tracker.problems.length) throw Error(tracker.problems.join("\n"));
const hashes = Object.fromEntries(files.map(({ path, text }) =>
  [path, createHash("sha256").update(text).digest("hex")]));
const data = JSON.stringify(hashes);
const token = createHash("sha256").update(data).digest("hex").slice(0, 16);
if (process.argv[2] === "--ack") {
  if (process.argv[3] !== token) throw Error("Files changed. Scan again before acknowledging.");
  const tmp = state + "." + process.pid;
  writeFileSync(tmp, data);
  renameSync(tmp, state);
  console.log("Review checkpoint saved.");
} else {
  console.log("Owner folder", owner, "UTC", new Date().toISOString());
  if (existsSync(state)) {
    const old = JSON.parse(readFileSync(state, "utf8"));
    for (const path of new Set([...Object.keys(old), ...paths])) {
      if (hashes[path] !== old[path]) console.log(hashes[path] ? "Changed" : "Deleted", path);
    }
  } else console.log("First scan. Review existing owner feedback and recent document history.");
  const requests = deletionRequests(files.find(file => file.path === deletionsPath)?.text ?? "");
  for (const [path, version] of requests) {
    const state = !hashes[path] ? "file missing" : hashes[path].startsWith(version) ? "requested" : "changed, on hold";
    console.log("Page deletion", state, path);
  }
  console.log("Ready builds");
  for (const task of readyBuilds(tracker.tasks)) {
    console.log(task.id, task.version || "-", `[${task.priority}]`, task.title, task.path);
  }
  console.log("Review token", token);
}
