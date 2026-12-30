import { expect, it } from "vitest";
import { betaRun, defaultRun } from "../../src/content/run";
import { routeReport, simulate } from "./runs";

it("can run out of fuel at the first port", () => {
  const port = { ...defaultRun.port, bonus: { ...defaultRun.port.bonus, fuel: 0 } };
  const result = simulate(1, 0, "No shopping", { ...defaultRun, startingFuel: 0, port });
  expect(result).toMatchObject({ end: "fuel", fuel: 0, boss: undefined });
});

it("counts a destroyed ship at the boss separately from victory", () => {
  const map = { ...defaultRun.map, encounterKinds: ["rest"] as const };
  const boss = { ...defaultRun.boss, hull: 1, shields: undefined, overdrive: undefined, weapons: [] };
  const win = simulate(1, 0, "No shopping", { ...defaultRun, map, boss });
  expect(win.end).toBe("won");
  expect(win.boss?.hull).toBeGreaterThan(0);
  const weapons = [{ name: "Test", damage: 999, cooldownSeconds: 1, shots: 1 }];
  const loss = simulate(1, 0, "No shopping", { ...defaultRun, map, boss: { ...boss, weapons } });
  expect(loss.end).toBe("hull");
  expect(loss.boss).toEqual(win.boss);
});

it("repeats the same shops, route and battles for a seed", () => {
  const run = () => simulate(44, 2, "Avoid battles");
  expect(run()).toEqual(run());
});

it("pairs every starting offer under both route choices", () => {
  const report = routeReport(2);
  expect(report).toContain("| All | avoid | 6 |");
  expect(report).toContain("| All | seek | 6 |");
  expect(routeReport(2)).toEqual(report);
});

it("pairs the first upgrade and a second gun for every starter", async () => {
  const { upgradeReport } = await import("./upgrades");
  const report = upgradeReport(1);
  expect(upgradeReport(1)).toEqual(report);
  for (const weapon of defaultRun.startingModules.weapons) {
    expect(report).toContain(`| ${weapon.name} | Upgrade |`);
    expect(report).toContain(`| ${weapon.name} | Slug cannon |`);
  }
});

it("compares all offers under three reward rules without changing live prices", async () => {
  const { rewardReport } = await import("./runs");
  const price = defaultRun.port.prices.upgrade;
  const report = rewardReport(2);
  for (const route of ["seek", "avoid"]) {
    for (const rule of ["Current", "Repair 2", "Half-price upgrade"]) {
      expect(report).toContain(`| All | ${route} | ${rule} | 6 |`);
      expect(report).toContain(`| 21–24 cells | ${route} | ${rule} | 2 |`);
    }
  }
  expect(defaultRun.port.prices.upgrade).toBe(price);
  const map = { ...defaultRun.map, encounterKinds: ["rest"] as const };
  for (const rule of ["Repair 2", "Half-price upgrade"] as const) {
    expect(simulate(1, 0, "Avoid battles", { ...defaultRun, map }, false, rule).rewardsUsed).toEqual(0);
  }
});

it("measures generated loadouts at current prices and distinguishes powered jets", async () => {
  const { moduleReport } = await import("./moduleStudy");
  const report = moduleReport(2);
  expect(report).toEqual(moduleReport(2));
  expect(report).toContain(`First upgrade ¢${defaultRun.port.prices.upgrade}`);
  for (const label of ["Starter gun", "Reactor with screen", "Deflector screen", "Vector jets", "Vector jets powered"]) {
    expect(report).toContain(`| ${label} | Needle laser`);
    expect(report).toContain(`| ${label} | Slug cannon`);
  }
});

it("reports a repeatable opening where defensive timing changes survival", async () => {
  const { openingReport } = await import("./openings");
  const report = openingReport(5);
  expect(report).toEqual(openingReport(5));
  expect(report).toContain("| None | base | 15 | 60 | 0.00 |");
  expect(report).toContain("continuous jets lost");
  expect(report).toContain("Timed jets won");
});

it("compares both timed defences with fixed settings on the same starts", async () => {
  const { timingReport } = await import("./timing");
  // All original controls plus one generated opponent for each Plasma and mod combination.
  const opponents = [betaRun.enemies[0]];
  const report = timingReport(1, opponents);
  expect(report).toEqual(timingReport(1, opponents));
  for (const name of ["Deflector screen", "Vector jets"]) {
    const row = report.split("\n").find(line => line.includes(name))!;
    const [, , fights, fixed, before, after, best] = row.split("|").map(Number);
    expect(fights).toBeGreaterThan(0);
    expect(fixed).toBeGreaterThanOrEqual(0);
    expect(after).toBeLessThan(before!);
    expect(best).toBeLessThanOrEqual(Math.min(after!, fixed!));
    expect(report).toContain(`| ${name} + Plasma + mods | 4 |`);
  }
});
