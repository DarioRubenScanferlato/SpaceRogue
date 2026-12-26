import { startingShips } from "../content/ships";
import { describe, expect, it } from "vitest";
import { escapeBurner } from "../content/modules/thrusters";
import { betaRun, defaultRun } from "../content/run";
import { createBattle } from "./battle";
import { advanceBattle, applyAction, createRun, escapeSecondsLeft, type RunState } from "./run";
import { buildShip } from "./ship";

function encounter(): RunState {
  const ship = buildShip(startingShips[0], [betaRun.startingModules.reactors[0], escapeBurner]);
  const enemy = { ...betaRun.enemies[0], weapons: [{ name: "Shot", shots: 1, damage: 2, cooldownSeconds: 4 }] };
  const battle = createBattle(ship, enemy, 15, { fuel: 20, ammo: 3 });
  return { ...createRun(betaRun, 2), currentNodeId: "1-0", fuel: 20, ammo: 3,
    bounty: { enemyId: enemy.id, name: enemy.name, credits: 50 }, stage: { name: "battle", ship, battle } };
}

describe("Escape burner", () => {
  it("only appears in beta and charges only for powered steps", () => {
    expect(defaultRun.port.modules).not.toContain(escapeBurner);
    expect(betaRun.port.modules).toContain(escapeBurner);
    const start = encounter();
    if (start.stage.name !== "battle") throw new Error();
    const uid = start.stage.battle.devices[0]!.uid;
    const off = applyAction(betaRun, start, { type: "allocate", uid, energyPerSecond: 0 });
    const waiting = advanceBattle(off, 20).state;
    expect(escapeSecondsLeft(waiting)).toBe(15);
    const on = applyAction(betaRun, waiting, { type: "allocate", uid, energyPerSecond: 2 });
    const almost = advanceBattle(on, 149).state;
    expect(() => applyAction(betaRun, almost, { type: "escape" })).toThrow(/charging/);
    const ready = advanceBattle(almost).state;
    expect(escapeSecondsLeft(ready)).toBe(0);
    expect(escapeSecondsLeft(applyAction(betaRun, ready, { type: "allocate", uid, energyPerSecond: 0 }))).toBe(0);
  });

  it("keeps damage and supply costs without paying rewards or claiming the bounty", () => {
    const ready = advanceBattle(encounter(), 150).state;
    if (ready.stage.name !== "battle") throw new Error();
    const { battle, ship } = ready.stage;
    expect(battle.hull).toBeLessThan(ship.hull);
    expect(battle.fuel).toBeLessThan(ready.fuel);
    const left = applyAction(betaRun, ready, { type: "escape" });
    expect(left.stage).toEqual({ name: "travel", ship: { ...ship, hull: battle.hull } });
    expect(left.credits).toBe(ready.credits);
    expect(left.fuel).toBe(battle.fuel);
    expect(left.ammo).toBe(battle.ammo);
    expect(left.bounty).toEqual(ready.bounty);
    expect(() => applyAction(betaRun, left, { type: "leaveBattle" })).toThrow();
  });

  it("cannot skip the boss or escape after destruction", () => {
    const ready = advanceBattle(encounter(), 150).state;
    const boss = Object.values(ready.map).find(n => n.kind === "boss")!;
    expect(() => applyAction(betaRun, { ...ready, currentNodeId: boss.id }, { type: "escape" })).toThrow();
    if (ready.stage.name !== "battle") throw new Error();
    ready.stage.battle.outcome = "lost";
    expect(() => applyAction(betaRun, ready, { type: "escape" })).toThrow();
  });
});
