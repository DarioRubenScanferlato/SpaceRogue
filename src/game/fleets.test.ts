import { expect, it } from "vitest";
import { betaRun } from "../content/run";
import { createBattle, stepBattle } from "./battle";
import { applyAction, createRun } from "./run";
import { generateEnemy } from "./variants";

const [second, third] = betaRun.laterActs!;
const roster = second!.enemies.filter(e => e.id !== "wooden-frigate");

it("replays the scanned chassis after saving without changing map draws", () => {
  const run = createRun(betaRun, 3);
  const old = createRun({ ...betaRun, map: { ...betaRun.map, proceduralEnemies: false } }, 3);
  expect(run.rngState).toBe(old.rngState);
  for (const { enemySeed, ...node } of Object.values(run.map)) {
    expect(node).toEqual(old.map[node.id]);
    if (node.kind === "battle") expect(enemySeed).toBeTypeOf("number");
  }
  if (run.stage.name !== "pickShip") throw Error();
  const node = run.map["1-2"]!;
  const base = betaRun.enemies.find(e => e.id === node.encounter)!;
  const scan = generateEnemy(base, node.enemySeed!);
  const saved = JSON.parse(JSON.stringify(run));
  saved.stage = { name: "travel", ship: run.stage.offers[0] };
  const fight = applyAction(betaRun, saved, { type: "travel", to: node.id });
  if (fight.stage.name !== "battle") throw Error();
  expect(fight.stage.battle.enemy).toMatchObject({ frame: scan.frame, drawing: scan.drawing, hull: scan.hull });
});

it("varies approved hulls and batteries without changing rewards, scripts or drone eligibility", () => {
  expect(roster).toHaveLength(9);
  for (const base of roster) {
    const original = structuredClone(base);
    const variants = Array.from({ length: 60 }, (_, seed) => generateEnemy(base, seed));
    expect(new Set(variants.map(v => v.frame!.size)).size).toBe(3);
    expect(new Set(variants.map(v => v.drawing.join())).size).toBeGreaterThan(2);
    expect(new Set(variants.map(v => JSON.stringify(v.weapons))).size).toBeGreaterThan(1);
    for (const [seed, v] of variants.entries()) {
      expect(generateEnemy(base, seed)).toEqual(v);
      expect(v.rewards).toEqual(base.rewards);
      expect(v.belowHalf).toEqual(base.belowHalf);
      expect(v.hull).toBeGreaterThan(0);
      expect(v.frame!.output).toBeGreaterThan(0);
      expect(v.drawing.join()).toContain("W");
      for (const gun of v.weapons) {
        expect(gun.damage >= 1 && gun.shots >= 1 && gun.cooldownSeconds > 0).toBe(true);
        if (gun.launch) expect(gun.launch.units).toBe(2);
      }
    }
    expect(base).toEqual(original);
  }
  for (const config of [betaRun, second!, third!]) {
    expect(generateEnemy(config.boss, 9)).toBe(config.boss);
    const elite = config.enemies.find(e => e.id === "wooden-frigate")!;
    expect(generateEnemy(elite, 9)).toBe(elite);
    expect(config.enemies.some(e => e.id === "corsair-support")).toBe(config === second);
  }
});

it("cycles every generated gun at least twice, including the drone", () => {
  const run = createRun(betaRun, 1);
  if (run.stage.name !== "pickShip") throw Error();
  for (const base of roster) for (const seed of [1, 2, 7, 9]) {
    const foe = generateEnemy(base, seed);
    let b = createBattle(run.stage.offers[0]!, foe, seed, run);
    b.weapons = [];
    b.hull = 500;
    const shots: string[] = [];
    for (let i = 0; i < 300; i++) {
      const next = stepBattle(b);
      b = next.state;
      for (const e of next.events) if (e.type === "shot" && e.by === "enemy") shots.push(e.name);
    }
    for (const gun of foe.weapons) expect(shots.filter(n => n === gun.name).length, gun.name).toBeGreaterThanOrEqual(2 * gun.shots);
  }
});
