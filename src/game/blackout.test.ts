import { describe, expect, it } from "vitest";
import { bellBuoy, nightShift } from "../content/enemies";
import { betaRun } from "../content/run";
import { blackoutWarning, createBattle, enemyShotSeconds, outputRate, stepBattle, stepSeconds, type BattleState } from "./battle";
import { createRun } from "./run";

function fight(enemy = nightShift): BattleState {
  const { stage } = createRun(betaRun, 1);
  if (stage.name !== "pickShip") throw Error();
  const state = createBattle(stage.offers[0]!, enemy, 1, { fuel: 40, ammo: 0 });
  return { ...state, weapons: [], hull: 500 };
}

function run(state: BattleState, seconds: number) {
  const shots: { at: number; name: string }[] = [];
  for (let i = 0; i < Math.round(seconds / stepSeconds); i++) {
    const next = stepBattle(state);
    state = next.state;
    for (const event of next.events) if (event.type === "shot" && event.by === "enemy") shots.push({ at: state.step, name: event.name });
  }
  return { state, shots };
}

describe("Night Shift", () => {
  const full = (state: BattleState) => state.reactors[0]!.energyPerSecond;

  it("warns, halves both sides for four seconds and fires as the dark ends", () => {
    const early = run(fight(), 6).state;
    expect(blackoutWarning(early.enemy)).toEqual({ in: expect.closeTo(2) });
    expect(outputRate(early.reactors[0]!)).toBe(full(early));
    const dark = run(early, 3).state;
    expect(outputRate(dark.reactors[0]!)).toBe(full(dark) / 2);
    expect(outputRate(dark.enemy.reactor)).toBe(dark.enemy.reactor.energyPerSecond / 2);
    expect(blackoutWarning(dark.enemy)).toHaveProperty("dark");
    const { state, shots } = run(dark, 3.2);
    expect(shots.find((shot) => shot.name === "Floodlight cannon")!.at * stepSeconds).toBeCloseTo(12, 0);
    expect(outputRate(state.reactors[0]!)).toBe(full(state));
  });

  it("starts the dark with the cannon below half hull, and drops its shield", () => {
    const start = fight();
    start.enemy.hull = start.enemy.maxHull / 2;
    const waiting = run(start, 11).state;
    expect(outputRate(waiting.reactors[0]!)).toBe(full(waiting));
    expect(enemyShotSeconds(waiting.enemy, waiting.enemy.weapons[0]!)).toBeLessThanOrEqual(1.1);
    const dark = run(waiting, 1.5).state;
    expect(outputRate(dark.reactors[0]!)).toBe(full(dark) / 2);
    expect(dark.enemy.shieldPoints).toBe(0);
    expect(run(dark, 4).state.enemy.dark).toBeUndefined();
  });

  it("replays exactly from saved data", () => {
    const middle = run(fight(), 9).state;
    expect(run(JSON.parse(JSON.stringify(middle)), 9).state).toEqual(run(middle, 9).state);
  });
});

describe("Bell Buoy", () => {
  it("drops its shield for four seconds after a broadside, then loses it at half hull", () => {
    const { state } = run(fight(bellBuoy), 8.3);
    expect(state.enemy.opening).toBeGreaterThan(0);
    expect(state.enemy.shieldPoints).toBe(0);
    state.enemy.hull = state.enemy.maxHull / 2;
    const jammed = run(state, 1).state;
    expect(jammed.enemy.shields).toBeUndefined();
    expect(jammed.enemy.weapons[0]!.cooldownSeconds).toBe(6);
  });
});

it("gives each later act its own station boss", () => {
  expect(betaRun.laterActs!.map(({ boss }) => boss.id)).toEqual(["bell-buoy", "night-shift"]);
});
