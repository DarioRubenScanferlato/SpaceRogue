/**
 * Keeps the owner's edits safe from branches. The page only writes while the folder is on
 * development (T287), and every version of the docs is also kept in a private ref that no branch touches.
 */
import { execFile } from "node:child_process";
import { existsSync } from "node:fs";
import { realpath, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";

export const workBranch = "development";
export const historyRef = "refs/tracker/history";

const run = promisify(execFile);
const identity = {
  GIT_AUTHOR_NAME: "tracker",
  GIT_AUTHOR_EMAIL: "tracker@localhost",
  GIT_COMMITTER_NAME: "tracker",
  GIT_COMMITTER_EMAIL: "tracker@localhost",
};

async function git(root: string, args: string[], env: Record<string, string> = {}): Promise<string> {
  const { stdout } = await run("git", ["-C", root, ...args], { env: { ...process.env, ...env } });
  return stdout.trim();
}

/** False for a folder that isn't the top of a git checkout, such as a test's temporary one. */
async function isCheckout(root: string): Promise<boolean> {
  try {
    return (await realpath(await git(root, ["rev-parse", "--show-toplevel"]))) === (await realpath(root));
  } catch {
    return false;
  }
}

/** Why the page must not write here, or undefined when it may. */
export async function lockReason(root: string): Promise<string | undefined> {
  if (!(await isCheckout(root))) return undefined;
  let branch: string;
  try {
    branch = await git(root, ["symbolic-ref", "--short", "HEAD"]);
  } catch {
    branch = "no branch (detached HEAD)";
  }
  if (branch === workBranch) return undefined;
  return `Editing is off: this folder is on ${branch}, not ${workBranch}. Switch it back to ${workBranch} so your changes don't end up on another branch.`;
}

let queue: Promise<unknown> = Promise.resolve();
let count = 0;

/** Records the docs as they are now, if anything changed since the last record. */
export function snapshot(root: string, message: string): Promise<void> {
  const next = queue.then(() => record(root, message));
  queue = next.catch(() => undefined);
  return next;
}

async function record(root: string, message: string): Promise<void> {
  if (!(await isCheckout(root))) return;
  const paths = ["docs", "AGENTS.md"].filter((path) => existsSync(join(root, path)));
  // A throwaway index, so nothing the owner has staged is touched.
  const index = join(tmpdir(), `tracker-index-${process.pid}-${count++}`);
  const env = { ...identity, GIT_INDEX_FILE: index };
  try {
    await git(root, ["add", "--all", "--force", "--", ...paths], env);
    const tree = await git(root, ["write-tree"], env);
    const previous = await git(root, ["rev-parse", "--verify", "--quiet", historyRef]).catch(() => "");
    if (previous && (await git(root, ["rev-parse", `${previous}^{tree}`])) === tree) return;
    const parent = previous ? ["-p", previous] : [];
    const commit = await git(root, ["commit-tree", tree, ...parent, "-m", message], env);
    await git(root, ["update-ref", "--create-reflog", historyRef, commit]);
  } finally {
    await rm(index, { force: true });
  }
}
