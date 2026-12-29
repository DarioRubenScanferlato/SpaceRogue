import { createHash } from "node:crypto";
import { readdir, readFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import type { Usage } from "./shared/cost";

async function files(directory: string) {
  try {
    const names = await readdir(directory, { recursive: true });
    return names.filter(name => name.endsWith(".jsonl")).map(name => join(directory, name));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw error;
  }
}

function* entries(text: string) {
  for (const line of text.split("\n")) {
    if (!line.includes('"usage"') && !line.includes('"token_count"') &&
        !line.includes('"turn_context"') && !line.includes('"session_meta"')) continue;
    try {
      yield JSON.parse(line);
    } catch {
      // A session still being written can end with an incomplete line.
    }
  }
}

/** Keep raw thread identifiers out of the committed ledger. */
export function sessionTag(id: string): string {
  return createHash("sha256").update(id).digest("hex").slice(0, 16);
}

export function claudeUsage(logs: string[]): Usage[] {
  const replies = new Map<string, Usage>();
  for (const log of logs) {
    for (const entry of entries(log)) {
      const { usage, model, id } = entry?.message ?? {};
      if (!usage || model === "<synthetic>") continue;
      const writes = usage.cache_creation;
      // Claude repeats a reply for each block. Keep its final accounting.
      replies.set(`${id} ${entry.requestId}`, {
        at: entry.timestamp, model,
        ...(entry.sessionId && { session: sessionTag(entry.sessionId) }),
        input: usage.input_tokens ?? 0,
        output: usage.output_tokens ?? 0,
        cacheRead: usage.cache_read_input_tokens ?? 0,
        cacheWrite5m: writes ? (writes.ephemeral_5m_input_tokens ?? 0) : (usage.cache_creation_input_tokens ?? 0),
        cacheWrite1h: writes?.ephemeral_1h_input_tokens ?? 0,
      });
    }
  }
  return [...replies.values()];
}

interface Totals {
  input_tokens: number;
  cached_input_tokens?: number;
  output_tokens: number;
  cache_write_input_tokens?: number;
}

/** Use deltas within a single session. Cached and reasoning tokens are subsets of input and output. */
export function codexUsage(log: string, root: string): Usage[] {
  let session = "";
  let cwd = "";
  let model = "";
  let previous: Totals = { input_tokens: 0, output_tokens: 0 };
  const result: Usage[] = [];
  for (const entry of entries(log)) {
    const p = entry?.payload;
    if (!p) continue;
    if (entry.type === "session_meta") {
      const id = p.id ?? p.session_id;
      session = id ? sessionTag(id) : "";
      cwd = p.cwd ?? "";
    } else if (entry.type === "turn_context") {
      cwd = p.cwd ?? cwd;
      model = p.model ?? "";
    } else if (entry.type === "event_msg" && p.type === "token_count") {
      const total: Totals | undefined = p.info?.total_token_usage;
      if (!session || !total) continue;
      const input = total.input_tokens - previous.input_tokens;
      const output = total.output_tokens - previous.output_tokens;
      const cacheRead = (total.cached_input_tokens ?? 0) - (previous.cached_input_tokens ?? 0);
      const writes = (total.cache_write_input_tokens ?? 0) - (previous.cache_write_input_tokens ?? 0);
      previous = total;
      if (!cwd || resolve(cwd) !== resolve(root) || (!input && !output && !writes)) continue;
      const valid = [input - cacheRead, output, cacheRead].every(n => Number.isSafeInteger(n) && n >= 0);
      // A cache write needs its retention duration. No duration is recorded in these logs.
      result.push({
        at: entry.timestamp, session, model: !valid || writes ? "unknown Codex accounting" : model || "unknown Codex model",
        input: input - cacheRead, output, cacheRead, cacheWrite5m: 0, cacheWrite1h: 0,
      });
    }
  }
  return result;
}

export async function readUsage(root: string, home: string): Promise<Usage[]> {
  const project = root.replace(/[^a-zA-Z0-9]/g, "-");
  const claude = await files(join(home, ".claude", "projects", project));
  const result = claudeUsage(await Promise.all(claude.map(path => readFile(path, "utf8"))));
  const directory = join(home, ".codex", "sessions");
  for (const path of await files(directory)) {
    const text = await readFile(path, "utf8");
    if (text.includes(root)) result.push(...codexUsage(text, root));
  }
  return result;
}
