import { describe, expect, it } from "vitest";
import { betaRun } from "../content/run";
import { applyBattleAction, createBattle, energyFlow, maxAllocation, type Enemy } from "./battle";
import { applyAction, createRun, openingPower, type RunState } from "./run";
import { buildShip, type Module } from "./ship";

const { reactors: [reactor], cargoBays: [bay], weapons: [gun] } = betaRun.startingModules;
const hull = { id: "bench", name: "Bench", description: "", maxHull: 30, grid: ["######", "######", "######"] };
const enemy = betaRun.enemies[0]!;
const ship = (...extra: Module[]) => buildShip(hull, [reactor!, bay!, ...extra]);
const fight = (modules: ReturnType<typeof ship>, power?: Record<number, number>) =>
  createBattle(modules, enemy as Enemy, 5, { fuel: 30, ammo: 0, power }, true);

describe("kept power settings (T253)", () => {
  const two = ship(gun!, gun!);
  const [first, second] = fight(two).weapons.map(w => w.uid) as [number, number];
  const given = (state: ReturnType<typeof fight>) => state.weapons.map(w => w.allocation);

  it("opens the next fight on the settings, zero and part included", () => {
    expect(given(fight(two, { [first]: 0, [second]: 0.5 }))).toEqual([0, 0.5]);
  });

  it("serves a set module first and leaves the rest to the others", () => {
    const state = fight(two, { [second]: maxAllocation(fight(two).weapons[1]!) });
    const spare = state.reactors[0]!.energyPerSecond - given(state)[1]!;
    expect(given(state)[0]).toBeLessThanOrEqual(spare);
  });

  it("cuts a setting to what the module and reactor can take", () => {
    const state = fight(two, { [first]: 99, [second]: 99 });
    expect(given(state)[0]).toBeLessThanOrEqual(maxAllocation(state.weapons[0]!));
    expect(given(state).reduce((a, b) => a + b)).toBeLessThanOrEqual(state.reactors[0]!.energyPerSecond);
  });

  it("uses the opening rules when nothing is set and ignores modules that are gone", () => {
    expect(fight(two, {})).toEqual(fight(two));
    expect(fight(two, { 999: 0 })).toEqual(fight(two));
  });

  it("is not changed by what happens in a fight", () => {
    const state = fight(two, { [first]: 1 });
    const next = applyBattleAction(state, { type: "allocate", uid: first, energyPerSecond: 0 });
    expect(given(next)[0]).toBe(0);
    expect(given(fight(two, { [first]: 1 }))[0]).toBe(1);
  });

  it("records only the player's own settings on the run, and a new run has none", () => {
    const run = createRun(betaRun, 5);
    expect(run.power).toBeUndefined();
    const battle = fight(two);
    const fighting: RunState = { ...run, stage: { name: "battle", ship: two, battle } };
    const set = applyAction(betaRun, fighting, { type: "allocate", uid: first, energyPerSecond: 0 });
    expect(set.power).toEqual({ [first]: 0 });
    const again = applyAction(betaRun, set, { type: "allocate", uid: second, energyPerSecond: 0.5 });
    expect(again.power).toEqual({ [first]: 0, [second]: 0.5 });
  });
});

describe("planning power between fights (T252)", () => {
  const shield = betaRun.port.modules.find(m => m.id === "deflector-screen")!;
  const travel = (aboard = ship(gun, shield)): RunState => ({
    ...createRun(betaRun, 1), stage: { name: "travel", ship: aboard },
  });
  const plan = (run: RunState) => openingPower(betaRun, run);
  const set = (run: RunState, uid: number, energyPerSecond: number) =>
    applyAction(betaRun, run, { type: "planPower", uid, energyPerSecond });
  const net = (run: RunState) => {
    const preview = plan(run);
    return preview.reactors.map(r => energyFlow(preview, r).net);
  };

  it("goes from balanced to surplus to shortfall without moving the other slider or spending charge", () => {
    const run = travel();
    const before = plan(run);
    const screen = before.shields[0]!.uid;
    expect(net(run)).toEqual([0]);
    const lowered = set(run, screen, 0);
    expect(net(lowered)).toEqual([0.5]);
    const raised = set(lowered, screen, 1);
    expect(net(raised)).toEqual([-0.5]);
    expect(raised.rngState).toBe(run.rngState);
    expect(plan(run)).toEqual(before);
    const preview = plan(raised);
    expect(preview.weapons[0]!.allocation).toBe(2.5);
    const to = run.map[run.currentNodeId]!.connections.find(edge => run.map[edge.to]!.kind === "battle")!.to;
    const { stage } = applyAction(betaRun, raised, { type: "travel", to });
    if (stage.name !== "battle") throw Error("Expected battle");
    expect(stage.battle.step).toBe(0);
    expect(stage.battle.weapons).toEqual(preview.weapons);
    expect(stage.battle.shields).toEqual(preview.shields);
    expect(stage.battle.reactors).toEqual(preview.reactors);
    expect(() => set({ ...raised, stage }, screen, 0)).toThrow("Cannot plan");
  });

  it("checks reserve, step, module and reactor limits, including a charge from an event", () => {
    const dry = ship(gun, shield);
    const core = dry.installed.find(m => m.module.type === "reactor")!;
    core.module = { ...reactor, startingEnergy: 0 };
    const run = travel(dry);
    const uid = plan(run).shields[0]!.uid;
    for (const invalid of [-0.5, 0.25, 1, 1.5, Infinity, NaN]) expect(() => set(run, uid, invalid)).toThrow();
    expect(() => set(run, core.uid, 0)).toThrow();
    expect(net(set({ ...run, charged: true }, uid, 1))).toEqual([-0.5]);
    const saved = set({ ...run, charged: true }, uid, 1).power;
    expect(net({ ...run, power: saved })).toEqual([0]);
  });

  it("keeps reactors separate and refreshes the breakdown after packing a module", () => {
    const deck = ship(gun, shield, reactor);
    const [first, second] = deck.installed.filter(m => m.module.type === "reactor");
    const weapon = deck.installed.find(m => m.module.type === "weapon")!;
    const screen = deck.installed.find(m => m.module.type === "shield")!;
    weapon.reactorUid = first!.uid;
    screen.reactorUid = second!.uid;
    const run = set(travel(deck), screen.uid, 0.5);
    expect(net(run)).toEqual([0.5, 2.5]);
    const packed = { ...deck, installed: deck.installed.filter(m => m !== screen), stowed: [screen] };
    const after = { ...run, stage: { name: "travel" as const, ship: packed } };
    expect(net(after)).toEqual([0.5, 3]);
    expect(() => set(after, screen.uid, 1)).toThrow();
  });
});
