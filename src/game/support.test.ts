import { describe, expect, it } from "vitest";
import { betaRun } from "../content/run";
import { createBattle, stepBattle, stepSeconds, type BattleState } from "./battle";
import { createRun } from "./run";
import { supportFleet } from "./support";
import { encounterFleet, generateEnemy } from "./variants";

const run = createRun(betaRun, 3);
if (run.stage.name !== "pickShip") throw Error("No starter fleet");
const ship = run.stage.offers[0]!;
const lead = generateEnemy(betaRun.enemies.find(e => e.id === "scrap-skiff")!, 3);

const fight = (role: "repair" | "jammer") => {
  const [enemy, support] = supportFleet(lead, role);
  return createBattle(ship, enemy, 3, run, betaRun.spreadWeaponPower, [support]);
};
const step = (state: BattleState, seconds: number) => {
  let next = state;
  const events = [];
  for (let i = 0; i < seconds / stepSeconds && !next.outcome; i++) {
    const result = stepBattle(next);
    next = result.state;
    events.push(...result.events);
  }
  return { state: next, events };
};

describe("support ships", () => {
  it("fly with a slimmer leader in the same fleet's colours", () => {
    for (const role of ["repair", "jammer"] as const) {
      const [leader, support] = supportFleet(lead, role);
      expect(leader.hull).toBeLessThan(lead.hull);
      expect(support.hull).toBeLessThan(leader.hull);
      expect(support.frame).toMatchObject({ faction: lead.frame!.faction, support: true });
    }
  });

  it("appear in seeded map fights, and never on the first jump or with elites", () => {
    const base = betaRun.enemies.find(e => e.id === "scrap-skiff")!;
    const found = new Set<string>();
    for (let enemySeed = 1; enemySeed < 200; enemySeed++) {
      for (const enemy of encounterFleet(base, { enemySeed, layer: 5 }).slice(1)) found.add(enemy!.id);
      expect(encounterFleet(base, { enemySeed, layer: 1 })).toHaveLength(1);
      expect(encounterFleet(base, { enemySeed, layer: 5, elite: true })).toHaveLength(1);
    }
    expect(found).toContain("repair-tender");
    expect(found).toContain("jammer-picket");
  });

  it("repair the damaged ally, never themselves, and never past full", () => {
    const start = fight("repair");
    const full = start.enemy.hull;
    start.enemy.hull = full - 1;
    start.escorts![0]!.hull = 1;
    start.weapons = [];
    const { state, events } = step(start, 30);
    expect(state.enemy.hull).toBe(full);
    expect(state.escorts![0]!.hull).toBe(1);
    expect(events.filter(e => e.type === "mend")).toEqual([{ type: "mend", enemyIndex: 0, amount: 1 }]);
  });

  it("cut reactor output with the jammer's pulse", () => {
    const start = fight("jammer");
    start.enemy.weapons = [];
    start.weapons = [];
    const { state } = step(start, 9);
    expect(state.reactors[0]!.brownouts).toBeDefined();
  });

  it("can be destroyed, and the last kill wins", () => {
    for (const role of ["repair", "jammer"] as const) {
      const start = fight(role);
      start.escorts![0]!.hull = 0;
      start.enemy.hull = 1;
      expect(step(start, 120).state.outcome).toBe("won");
    }
  });

  it("don't leave an unarmed stalemate running for ever", () => {
    const start = fight("repair");
    start.enemy.hull = 0;
    start.weapons = [];
    start.devices = [];
    expect(step(start, 60).state.outcome).toBe("draw");
  });

  it("replay the same fight the same way", () => {
    expect(step(fight("repair"), 60)).toEqual(step(fight("repair"), 60));
  });
});
