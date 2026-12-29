import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, it } from "vitest";
import { claudeUsage, codexUsage, readUsage } from "./usage";
import { fillCosts, priceOf, parseCosts } from "./shared/cost";

const timestamp = "2026-12-25T13:00:01Z";
const row = "| 2026-12-25T13:00:00Z | 2026-12-25T13:01:00Z | T01 |  |  |";
const meta = { type: "session_meta", payload: { id: "session", cwd: "/project" } };
const turn = (model: string, cwd = "/project") => ({ type: "turn_context", payload: { model, cwd } });
const tally = (input: number, cache: number, output: number, writes = 0) => ({
  type: "event_msg", timestamp, payload: { type: "token_count", info: { total_token_usage: {
    input_tokens: input, cached_input_tokens: cache, cache_write_input_tokens: writes,
    output_tokens: output, reasoning_output_tokens: 2, total_tokens: input + output,
  } } },
});
const log = (...events: unknown[]) => events.map(e => JSON.stringify(e)).join("\n");
const model = "gpt-6.3-astra";
const claude = log({
  timestamp, requestId: "request",
  message: { id: "reply", model: "claude-sonnet-5-6", usage: { input_tokens: 100, output_tokens: 10,
    cache_read_input_tokens: 200, cache_creation: { ephemeral_5m_input_tokens: 30, ephemeral_1h_input_tokens: 20 } } },
});

it("uses the last Claude block once, including both cache-write durations", () => {
  const rows = claudeUsage([claude, claude]);
  expect(rows).toHaveLength(1);
  expect(priceOf(rows[0]!)).toBeCloseTo((200 + 100 + 20 + 75 + 80) / 1e6, 10);
});

it("counts Codex cumulative deltas for this project and handles repeated reports and model changes", () => {
  const rows = codexUsage(log(meta, turn(model), tally(100, 70, 5), tally(100, 70, 5),
    turn(model, "/other"), tally(400, 200, 30), turn("new-model"), tally(500, 300, 41)), "/project");
  expect(rows).toHaveLength(2);
  expect(rows[0]).toMatchObject({ model, input: 30, cacheRead: 70, output: 5 });
  expect(rows[1]).toMatchObject({ model: "new-model", input: 0, cacheRead: 100, output: 11 });
  expect(codexUsage(log(meta, turn(model), tally(80, 10, 4)), "/unrelated")).toEqual([]);
});

it("uses the entire prompt including cache reads for long-context pricing", () => {
  const price = (n: number) => priceOf(codexUsage(log(meta, turn(model), tally(n, 200000, 10)), "/project")[0]!);
  expect(price(272000)).toBeCloseTo((72000 * 8 + 200000 * 0.4 + 400) / 1e6, 9);
  expect(price(272001)).toBeCloseTo((72001 * 16 + 200000 * 0.8 + 600) / 1e6, 9);
});

it("combines supported providers, but does not quote a partial cost for unknown rates or retention", () => {
  const mixed = [...claudeUsage([claude]), ...codexUsage(log(meta, turn(model), tally(10000, 8000, 1000)), "/project")];
  const filled = fillCosts(row, mixed);
  expect(parseCosts(filled)[0]?.cost).toEqual({ tokens: 11360, usd: 0.0597 });
  for (const unsupported of [log(meta, turn("other"), tally(80, 20, 2)), log(meta, turn(model), tally(80, 20, 2, 1))]) {
    expect(fillCosts(filled, [...mixed, ...codexUsage(unsupported, "/project")])).toBe(row);
  }
});

it("leaves existing estimates intact when the local logs are missing", async () => {
  const home = await mkdtemp(join(tmpdir(), "tracker-test-"));
  try {
    const saved = fillCosts(row, claudeUsage([claude]));
    expect(fillCosts(saved, await readUsage("/project", home))).toBe(saved);
  } finally {
    await rm(home, { recursive: true });
  }
});

it("attributes concurrent Claude and Codex replies to the correct task exactly once", () => {
  const first = codexUsage(log(meta, turn(model), tally(1000, 100, 25)), "/project")[0]!;
  const second = claudeUsage([log({ ...JSON.parse(claude), sessionId: "second" })])[0]!;
  expect(first.session).toBeTruthy();
  expect(second.session).toBeTruthy();
  expect(first.session).not.toBe(second.session);
  const overlap = [
    row + `  | ${first.session} |`,
    row.replace("T01", "T02").replace("13:00:00", "12:59:59") + `  | ${second.session} |`,
    row.replace("T01", "T03").replace("|  |  |", "| 77 | 1.2300 |  | absent |"),
  ].join("\n");
  const filled = fillCosts(overlap, [first, second]);
  const rows = parseCosts(filled);
  expect(rows.map(r => r.cost?.tokens)).toEqual([1025, 360, 77]);
  expect(rows[0]!.cost!.usd + rows[1]!.cost!.usd).toBeCloseTo(priceOf(first) + priceOf(second), 3);
  expect(fillCosts(filled, [first, second])).toBe(filled);
  expect(fillCosts(filled, [second])).toBe(filled);
  expect(parseCosts(fillCosts(filled, [{ ...first, model: "unpriced" }, second]))[0]).toMatchObject({ session: first.session });
});

it("resolves overlapping legacy intervals once and prefers a tagged match even if it starts earlier", () => {
  const reply = { ...claudeUsage([claude])[0]!, session: "one" };
  const later = row.replace("13:00:00", "13:00:01").replace("T01", "T02");
  const counts = (table: string) => parseCosts(fillCosts(table, [reply])).map(s => s.cost?.tokens);
  expect(counts(row + "\n" + later)).toEqual([undefined, 360]);
  expect(counts(row + "  | one |\n" + later)).toEqual([360, undefined]);
  expect(counts(row + "  | one |\n" + later + "  | one |")).toEqual([undefined, 360]);
});
