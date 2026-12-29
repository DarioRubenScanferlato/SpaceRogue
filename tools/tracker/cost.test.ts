import { describe, expect, it } from "vitest";
import { costByTask, fillCosts, parseCosts, priceOf, sumCosts, type Usage } from "./shared/cost";
import { costStats } from "./shared/stats";
import { readTracker, type Task } from "./shared/task";

const usage = (at: string, more: Partial<Usage> = {}): Usage => ({
  at, model: "claude-sonnet-5-6", input: 0, output: 0, cacheRead: 0, cacheWrite5m: 0, cacheWrite1h: 0, ...more,
});

const table = `| From | To | Tasks | Tokens | USD |
| --- | --- | --- | --- | --- |
| 2026-01-01T10:00:00Z | 2026-01-01T11:00:00Z | T01 T02 | | |
| 2026-01-01T11:00:00Z | 2026-01-01T12:00:00Z | - | 5 | 0.5000 |
| 2026-01-01T12:00:00Z |  | T02 | | |`;

describe("costs", () => {
  it("prices each kind of token", () => {
    const million = 1_000_000;
    const all = usage("", { input: million, output: million, cacheRead: million, cacheWrite5m: million, cacheWrite1h: million });
    expect(priceOf(all)).toBeCloseTo(2 + 10 + 0.1 + 2.5 + 4);
  });

  it("charges Haiku more for a long prompt", () => {
    const haiku = (cacheRead: number) => usage("", { model: "claude-haiku-5-5", cacheRead });
    expect(priceOf(haiku(100_000))).toBeCloseTo(0.001, 9);
    expect(priceOf(haiku(100_001))).toBeCloseTo(0.005, 7);
  });

  it("refuses a model it has no price for", () => {
    expect(() => priceOf(usage("", { model: "claude-next" }))).toThrow("No price");
  });

  it("puts a reply in the stretch it starts in, and keeps figures the logs don't cover", () => {
    const filled = fillCosts(table, [
      usage("2026-01-01T10:00:00Z", { output: 1000 }),
      usage("2026-01-01T12:00:00Z", { output: 200 }),
      usage("2026-01-01T09:59:59Z", { output: 7 }),
    ]);
    expect(parseCosts(filled).map((stretch) => stretch.cost)).toEqual([
      { tokens: 1000, usd: 0.01 },
      { tokens: 5, usd: 0.5 },
      { tokens: 200, usd: 0.002 },
    ]);
    expect(filled.split("\n")[4]).toContain("|  | T02 |");
  });

  it("splits a shared stretch evenly and leaves unworked tasks out", () => {
    const costs = costByTask(parseCosts(fillCosts(table, [usage("2026-01-01T10:30:00Z", { output: 1000 }), usage("2026-01-01T12:30:00Z", { output: 100 })])));
    expect(costs.get("T01")).toEqual({ tokens: 500, usd: 0.005 });
    expect(costs.get("T02")?.tokens).toBe(600);
    expect(costs.get("T03")).toBeUndefined();
    expect(sumCosts([costs.get("T01"), costs.get("T03")])?.tokens).toBe(500);
    expect(sumCosts([costs.get("T03")])).toBeUndefined();
  });

  it("reports a task id that doesn't exist", () => {
    const file = { path: "docs/tracker/costs.md", text: table, version: "", readOnly: false };
    expect(readTracker([file]).problems).toContain('docs/tracker/costs.md: unknown task "T01"');
  });
});

describe("models and statistics", () => {
  const usages = [
    usage("2026-01-01T10:00:00Z", { output: 1000 }),
    usage("2026-01-01T10:30:00Z", { model: "gpt-6.3-astra", output: 1000 }),
  ];
  const task = (id: string, epic: string) => ({ id, epic, kind: "build", version: "beta" }) as Task;

  it("records each model's share and keeps it without the logs", () => {
    const filled = fillCosts(table, usages);
    expect(parseCosts(filled)[0]!.models).toEqual({
      "claude-sonnet-5-6": { tokens: 1000, usd: 0.01 },
      "gpt-6.3-astra": { tokens: 1000, usd: 0.04 },
    });
    expect(fillCosts(filled, usages)).toBe(filled);
    expect(fillCosts(filled, [])).toBe(filled);
  });

  it("adds up to the total by epic, model and provider", () => {
    // The row already priced has no Models column, so its model is unknown.
    const stats = costStats(parseCosts(fillCosts(table, usages)), [task("T01", "E1"), task("T02", "E2")]);
    expect(stats.total.usd).toBeCloseTo(0.55);
    expect(stats.unpriced).toBe(1);
    for (const breakdown of [stats.byEpic, stats.byModel, stats.byProvider]) {
      expect(sumCosts(breakdown)!.usd).toBeCloseTo(stats.total.usd);
    }
    expect(stats.byEpic.map(({ key }) => key)).toEqual(["-", "E1", "E2"]);
    expect(stats.byModel.map(({ key }) => key)).toEqual(["Unknown model", "gpt-6.3-astra", "claude-sonnet-5-6"]);
    expect(stats.byProvider.map(({ key }) => key)).toEqual(["Unknown model", "OpenAI", "Anthropic"]);
  });

  it("ranks tasks and finds the middle one", () => {
    const rows = parseCosts(`| 2026-01-01T10:00:00Z | 2026-01-01T11:00:00Z | T02 | 1 | 1.0000 |
| 2026-01-01T11:00:00Z | 2026-01-01T12:00:00Z | T10 | 1 | 5.0000 |
| 2026-01-01T12:00:00Z | 2026-01-01T13:00:00Z | T01 | 1 | 3.0000 |`);
    const stats = costStats(rows, []);
    expect(stats.topTasks.map(({ key }) => key)).toEqual(["T10", "T01", "T02"]);
    expect(stats.average).toBe(3);
    expect(stats.median).toBe(3);
    expect(costStats([], []).total).toEqual({ tokens: 0, usd: 0 });
  });
});
