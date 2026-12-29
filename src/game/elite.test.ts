import { describe, expect, it } from "vitest";
import { enemies } from "../content/enemies";
import { portModules } from "../content/modules";
import { port } from "../content/port";
import { defaultRun } from "../content/run";
import { createBattle, stepBattle, stepSeconds, type BattleState, type Enemy } from "./battle";
import { advanceBattle, applyAction, battleReport, createRun, type RunConfig, type RunState } from "./run";
import { buildShip, cargoCapacity, cellsOf, coveredCells, hasRoomFor, type Module } from "./ship";

const { reactors, weapons, cargoBays } = defaultRun.startingModules;
const design = { id: "test", name: "Test", description: "", maxHull: 20, grid: ["#####", "#####", "#####"] };
const ship = () => buildShip(design, [reactors[0], weapons[0], cargoBays[0]] as Module[]);

const byId = (id: string): Enemy => {
  const enemy = enemies.find((candidate) => candidate.id === id);
  if (!enemy) throw new Error(`No enemy ${id}`);
  return enemy;
};
const frigate = () => byId("wooden-frigate");
const carrier = () => byId("pyre-carrier");

const fightOf = (enemy: Enemy) => createBattle(ship(), enemy, 1, { fuel: 40, ammo: 0 });
function run(state: BattleState, seconds: number) {
  let current = state;
  for (let i = 0; i < Math.round(seconds / stepSeconds); i++) current = stepBattle(current).state;
  return current;
}

describe("a flammable enemy", () => {
  const burning = (enemy: Enemy) => {
    const state = fightOf({ ...enemy, weapons: [] });
    state.enemy.heat = 1;
    state.enemy.heatWait = 1;
    return stepBattle(state).state.enemy.hull;
  };

  it("takes double damage from overheat", () => {
    expect(burning(frigate())).toBe(frigate().hull - 2);
    expect(burning(carrier())).toBe(carrier().hull - 1);
  });
});

describe("an elite below half hull", () => {
  const catapult = (state: BattleState) => state.enemy.weapons.find(({ name }) => name === "Splinter catapult")!;
  const at = (hull: number) => {
    const state = fightOf(frigate());
    state.enemy.hull = hull;
    return stepBattle(state).state;
  };

  it("does nothing new at exactly half", () => {
    expect(catapult(at(18))).toMatchObject({ cooldownSeconds: 6, cooldownSteps: 60 });
    expect(at(18).enemy.turned).toBeUndefined();
  });

  it("speeds up the frigate's catapult one hull further down", () => {
    expect(catapult(at(17))).toMatchObject({ cooldownSeconds: 4, cooldownSteps: 40 });
    expect(at(17).enemy.turned).toBe(true);
  });

  it("makes the carrier's launcher fire two firebombs a volley", () => {
    const state = fightOf(carrier());
    state.enemy.hull = 14;
    // No shield on this ship, so both firebombs set it burning: 2 stacks each.
    const after = run(state, 10);
    expect(after.enemy.weapons[0]).toMatchObject({ shots: 2 });
    expect(after.heat).toBe(4);
  });

  it("leaves the content as it was", () => {
    at(17);
    expect(frigate().weapons.find(({ name }) => name === "Splinter catapult")?.cooldownSeconds).toBe(6);
  });
});

describe("what an elite leaves behind", () => {
  /** A run one jump short of an elite with 1 hull left. */
  function beside(enemy: Enemy, config: RunConfig = defaultRun, hull = 20): { state: RunState; config: RunConfig } {
    const weak = { ...config, enemies: [{ ...enemy, hull: 1, shields: undefined }] as const };
    const state: RunState = {
      ...createRun(defaultRun, 1),
      // Little enough fuel that there is room for what a win brings.
      fuel: 10,
      currentNodeId: "a",
      stage: { name: "travel", ship: { ...ship(), hull } },
      map: {
        a: { id: "a", kind: "start", layer: 0, connections: [{ to: "b", fuelCost: 2 }] },
        b: { id: "b", kind: "battle", encounter: enemy.id, layer: 1, connections: [{ to: "c", fuelCost: 1 }] },
        c: { id: "c", kind: "boss", layer: 2, connections: [] },
      },
    };
    return { state: applyAction(weak, state, { type: "travel", to: "b" }), config: weak };
  }
  const won = (enemy: Enemy, config?: RunConfig, hull?: number) => {
    const arrived = beside(enemy, config, hull);
    const state = advanceBattle(arrived.state, 1000).state;
    if (state.stage.name !== "battle" || state.stage.battle.outcome !== "won") throw new Error("expected a win");
    return { state, stage: state.stage, config: arrived.config };
  };
  const leave = (from: { state: RunState; config: RunConfig }, take?: number) =>
    applyAction(from.config, from.state, { type: "leaveBattle", take });
  const travelling = (state: RunState) => {
    if (state.stage.name !== "travel") throw new Error("expected to be travelling");
    return state.stage.ship;
  };

  it("rolls three distinct beta choices and preserves the guaranteed payout on skip", () => {
    const config = { ...defaultRun, fightChoices: true };
    for (const enemy of [byId("scrap-skiff"), frigate(), carrier()]) {
      const fight = won(enemy, config, 14);
      const prizes = fight.stage.offer!;
      expect(prizes).toEqual(won(enemy, config, 14).stage.offer);
      expect(new Set(prizes.map(p => p.kind)).size).toBe(3);
      expect(prizes).toHaveLength(3);
      const skipped = leave(fight);
      expect(skipped.credits).toBe(fight.state.credits + enemy.rewards.credits);
      expect(prizes[2]).toEqual({ kind: "credits", amount: 3 + enemy.challenge * 2 });
      expect(leave(fight, 2).credits).toBe(skipped.credits + 3 + enemy.challenge * 2);
      expect(() => leave(fight, 3)).toThrow();
      expect(() => applyAction(config, skipped, { type: "leaveBattle", take: 0 })).toThrow();
      if (enemy === frigate()) expect(travelling(leave(fight, 0)).stowed).toHaveLength(1);
      if (enemy === carrier()) expect(travelling(leave(fight, 0)).items).toHaveLength(1);
    }
  });

  it("caps repairs and checks space after the guaranteed supplies before loading a full crate", () => {
    const fight = won(byId("scrap-skiff"), { ...defaultRun, fightChoices: true }, 19);
    const choose = (kind: "ammo" | "fuel" | "repair", fuel: number) => ({
      ...fight, state: { ...fight.state, stage: { ...fight.stage, battle: { ...fight.stage.battle, fuel },
        offer: [{ kind, amount: 4 }] } },
    });
    expect(travelling(leave(choose("repair", 10), 0)).hull).toBe(20);
    for (const kind of ["ammo", "fuel"] as const) {
      const exact = cargoCapacity(fight.stage.ship) - battleReport(fight.state).fuel - 4;
      const room = choose(kind, exact);
      expect(leave(room, 0)[kind]).toBe(leave(room)[kind] + 4);
      const full = choose(kind, exact + 1);
      expect(battleReport(full.state).offer?.[0]?.reason).toContain("cargo room");
      expect(() => leave(full, 0)).toThrow();
      expect(() => applyAction(full.config, full.state, { type: "leaveBattle", take: 0, leave: ["fuel"] })).not.toThrow();
    }
  });

  it("packs a module when every grid cell is occupied", () => {
    const fight = won(frigate(), { ...defaultRun, fightChoices: true });
    const ship = fight.stage.ship;
    const occupied = ship.installed.flatMap(coveredCells);
    const grid = ship.design.grid.map((row, y) => [...row].map((_, x) =>
      occupied.some(c => c.x === x && c.y === y) ? "#" : ".").join(""));
    const full = { ...ship, design: { ...ship.design, grid } };
    const prize = fight.stage.offer![0]!;
    if (prize.kind !== "module") throw Error();
    expect(hasRoomFor(full, prize.module)).toBe(false);
    const state = { ...fight.state, stage: { ...fight.stage, ship: full } };
    expect(travelling(leave({ ...fight, state }, 0)).stowed[0]?.module).toEqual(prize.module);
  });

  it("is two different modules from the frigate, the same for the same seed", () => {
    const offer = won(frigate()).stage.offer!;
    expect(offer.map((prize) => prize.kind)).toEqual(["module", "module"]);
    const ids = offer.map((prize) => (prize.kind === "module" ? prize.module.id : ""));
    expect(new Set(ids).size).toBe(2);
    expect(won(frigate()).stage.offer).toEqual(offer);
  });

  it("is one item from the carrier, and nothing from a lesser enemy", () => {
    expect(won(carrier()).stage.offer?.map((prize) => prize.kind)).toEqual(["item"]);
    expect(won(byId("scrap-skiff")).stage.offer).toBeUndefined();
  });

  it("can be turned down", () => {
    const after = travelling(leave(won(frigate())));
    expect(after.stowed).toEqual([]);
    expect(after.items).toEqual([]);
  });

  it("puts a taken module aside, to be placed at the next stop", () => {
    const fight = won(frigate());
    const prize = fight.stage.offer![1]!;
    const after = travelling(leave(fight, 1));
    expect(after.stowed.map((owned) => owned.module)).toEqual([prize.kind === "module" && prize.module]);
    expect(after.installed).toHaveLength(3);
  });

  it("needs cargo room for a module: exactly enough will do, one short won't", () => {
    const fight = won(frigate());
    const prize = fight.stage.offer![0]!;
    if (prize.kind !== "module") throw new Error("expected a module");
    const needed = cellsOf(prize.module.shape).length * 3;
    const exact = cargoCapacity(fight.stage.ship) - frigate().rewards.fuel - needed;
    const holding = (fuel: number) => ({
      ...fight,
      state: { ...fight.state, stage: { ...fight.stage, battle: { ...fight.stage.battle, fuel } } },
    });
    expect(travelling(leave(holding(exact), 0)).stowed).toHaveLength(1);
    expect(() => leave(holding(exact + 1), 0)).toThrow("cargo room");
    expect(battleReport(holding(exact + 1).state).offer?.[0]?.reason).toContain("cargo room");
  });

  it("refuses an item the ship couldn't carry or survive", () => {
    const only = (id: string): RunConfig => ({
      ...defaultRun,
      port: { ...port, items: port.items.filter((item) => item.id === id) },
    });
    const netting = won(carrier(), only("cargo-netting"), 3);
    expect(() => leave(netting, 0)).toThrow("hull");
    expect(travelling(leave(won(carrier(), only("cargo-netting"), 4), 0)).hull).toBe(1);

    const ribs = won(carrier(), only("reinforced-ribs"));
    const full = {
      ...ribs,
      state: {
        ...ribs.state,
        stage: { ...ribs.stage, battle: { ...ribs.stage.battle, fuel: cargoCapacity(ribs.stage.ship) } },
      },
    };
    expect(() => leave(full, 0)).toThrow("cargo room");
    expect(travelling(leave(ribs, 0)).hull).toBe(25);
  });

  it("isn't there to take after a draw, or if it was never offered", () => {
    expect(() => leave(won(frigate()), 2)).toThrow();
    expect(() => leave(won(byId("scrap-skiff")), 0)).toThrow();
  });

  it("is drawn from what the shops sell", () => {
    for (const prize of won(frigate()).stage.offer!) {
      expect(portModules).toContain(prize.kind === "module" && prize.module);
    }
  });
});
