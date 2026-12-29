import { expect, it } from "vitest";
import { betaRun } from "../../src/content/run";
import { campaign, sample, type Attempt } from "./campaign";
import { compare, seedMargin } from "./campaignReport";

it.each([
  [5, 2, "dealer"],
  [3, 0, "blockade"],
  [1, 0, "smugglers"],
] as const)("finishes all three acts on seed %i with pick %i via %s", (seed, pick, lane) => {
  const result = campaign(seed, pick, "Cautious", lane);
  expect(result).toMatchObject({ end: "win", jumps: 48 });
  expect(result.entries.map(e => e.exit)).toEqual([lane, lane, lane]);
  if (lane === "smugglers") expect(result.entries.every(e => e.paid)).toBe(true);
});

it("distinguishes a fatal station fight from a clear and from running out of fuel", () => {
  expect(campaign(4, 1, "Cautious", "blockade")).toMatchObject({ end: "hull", jumps: 16 });
  expect(campaign(18, 0, "Cautious", "smugglers")).toMatchObject({ end: "fuel", jumps: 11 });
});

it("replays both routes for each ship and applies the same mod to every offer", () => {
  const control = sample(1001, 1, null);
  expect(control).toHaveLength(6);
  expect(sample(1001, 1, null)).toEqual(control);
  const ribs = betaRun.port.items.find(m => m.id === "reinforced-ribs")!;
  sample(1001, 1, ribs).forEach((r, i) => {
    const entry = r.entries[0]!;
    expect(entry.hull).toBe(control[i]!.entries[0]!.hull + 5);
    expect(entry.max).toBe(entry.hull);
    expect(r.policy).toBe(control[i]!.policy);
  });
});

it("counts changed wins in both directions and divides lift by all starts", () => {
  const win: Attempt = { policy: "Cautious", entries: [], end: "win", jumps: 48 };
  const loss: Attempt = { ...win, end: "hull", jumps: 8 };
  expect(compare([win, loss, loss, loss], [loss, win, win, loss])).toEqual({
    gained: 2, lost: 1, lift: 25, jumps: 10, won: 2,
  });
  expect(() => compare([win], [])).toThrow("Incomplete comparison");
});

it("keeps all six attempts together when measuring variation across seeds", () => {
  const lost: Attempt = { policy: "Cautious", entries: [], end: "hull", jumps: 1 };
  const won: Attempt = { ...lost, end: "win", jumps: 48 };
  const control = Array<Attempt>(12).fill(lost);
  expect(seedMargin(control, [...control.slice(0, 6), ...Array<Attempt>(6).fill(won)], 50)).toBeCloseTo(98);
  expect(seedMargin(control, control, 0)).toBe(0);
});

it("records each rest choice once and can force exploration without changing the beta default", () => {
  const results: string[] = [];
  const normal = sample(1, 2, undefined, betaRun, { healBelow: 1, record: r => results.push(r.kind) });
  expect(normal).toEqual(sample(1, 2));
  const repairs = normal.flatMap(r => r.entries).reduce((n, e) => n + e.rests, 0);
  expect(repairs).toBeGreaterThan(0);
  expect(results.filter(k => k === "rest")).toHaveLength(repairs);
  const finds: string[] = [];
  sample(1, 2, undefined, betaRun, { healBelow: 0, record: r => finds.push(r.kind) });
  expect(finds.length).toBeGreaterThan(0);
  expect(new Set(finds)).toEqual(new Set(["explore"]));
});
