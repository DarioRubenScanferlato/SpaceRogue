import { expect, it } from "vitest";
import { betaRun } from "../content/run";
import { lanes, type Lane } from "./map";
import { applyAction, createRun, currentNode, type RunState } from "./run";
import { addModule } from "./port";

it("replays three reachable stations with forks inside each lane", () => {
  for (let seed = 0; seed < 100; seed++) {
    const { map, currentNodeId } = createRun(betaRun, seed);
    expect(createRun(betaRun, seed).map).toEqual(map);
    const reached = new Set([currentNodeId]);
    const forks = new Set<Lane>();
    for (const id of reached) {
      const node = map[id]!;
      if (node.lane && node.connections.length > 1) forks.add(node.lane);
      for (const edge of node.connections) {
        reached.add(edge.to);
        if (node.lane && map[edge.to]!.lane !== node.lane) throw Error("Crossed lanes");
      }
    }
    expect(forks).toEqual(new Set(lanes));
    expect(reached.size).toBe(Object.keys(map).length);
    expect(Object.values(map).filter(n => !n.connections.length).map(n => n.lane)).toEqual(lanes);
  }
});

function arrive(lane: Lane, act = 1, credits = 40, extra = 0) {
  const run = createRun(betaRun, 2);
  if (run.stage.name !== "pickShip") throw Error();
  let ship = run.stage.offers[0]!;
  for (let i = 0; i < extra; i++) ship = addModule(ship, betaRun.startingModules.weapons[0]);
  const start = Object.values(run.map).find(n => n.layer === 11 && n.lane === lane)!;
  return applyAction(betaRun, {
    ...run, act, credits, currentNodeId: start.id, stage: { name: "travel", ship },
  }, { type: "travel", to: start.connections[0]!.to });
}

const pay = (state: RunState, weapons?: number[]) => applyAction(betaRun, state, { type: "payStation", weapons });

it("takes the exact toll once, advances both early acts and wins the final act", () => {
  expect(() => pay(arrive("smugglers", 1, 39))).toThrow("You need 1 more credit");
  for (const act of [1, 2, 3]) {
    const before = arrive("smugglers", act);
    const after = pay(before);
    expect(after.credits).toBe(0);
    expect(after.fuel).toBe(before.fuel);
    expect(after.stage.name).toBe(act === 3 ? "victory" : "bonus");
    expect(after.act).toBe(Math.min(3, act + 1));
    expect(() => pay(after)).toThrow();
  }
});

it("requires two distinct spare guns and preserves the installed gun", () => {
  const state = arrive("dealer", 1, 0, 2);
  if (state.stage.name !== "station") throw Error();
  const { ship } = state.stage;
  const [a, b] = ship.stowed.map(m => m.uid);
  const gun = ship.installed.find(m => m.module.type === "weapon")!;
  expect(() => pay(state, [a!, a!])).toThrow();
  expect(() => pay(state, [a!, -1])).toThrow();
  expect(() => pay(state, [a!, gun.uid])).toThrow(/installed/);
  expect(pay(state, [a!, b!]).stage).toMatchObject({ name: "bonus", ship: { installed: ship.installed, stowed: [] } });
  expect(() => pay(arrive("dealer", 1, 40, 1))).toThrow(/spare/);
  const fitted = { ...ship, installed: [...ship.installed, { ...gun, uid: a! }], stowed: [ship.stowed[1]!] };
  const last = pay({ ...state, act: 3, stage: { ...state.stage, ship: fitted } }, [a!, b!]);
  expect(last.stage).toMatchObject({ name: "victory", ship: { installed: ship.installed, stowed: [] } });
});

it("allows a fight without payment and never advances on loss, draw or repeat", () => {
  for (const lane of lanes) {
    const arrival = arrive(lane, 1, 0);
    const run = lane === "blockade" ? arrival : applyAction(betaRun, arrival, { type: "fightStation" });
    if (run.stage.name !== "battle") throw Error();
    expect(currentNode(run).lane).toBe(lane);
    expect(() => pay(run)).toThrow();
    const stage = run.stage;
    const finish = (outcome: "lost" | "draw" | "won", act = 1) => applyAction(betaRun,
      { ...run, act, stage: { ...stage, battle: { ...stage.battle, outcome } } }, { type: "leaveBattle" });
    expect(() => finish("lost")).toThrow();
    expect(() => finish("draw")).toThrow();
    expect(() => finish("won", 3)).toThrow(/over/);
    const next = finish("won");
    expect(next.act).toBe(2);
    expect(() => applyAction(betaRun, next, { type: "leaveBattle" })).toThrow();
  }
});
