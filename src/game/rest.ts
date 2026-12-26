import { changeGoods } from "./port";
import { Rejected } from "./rejected";
import { Rng } from "./rng";
import type { RunConfig, RunState } from "./run";
import { ammoSize, cargoRoom, maxHull, type Ship, type TradeGood } from "./ship";

/** Something exploring can turn up, `min` to `max` of it. A higher weight comes up more often. */
export type Find = { weight: number; min: number; max: number } & (
  | { kind: "credits" | "fuel" | "ammo" }
  | { kind: "goods"; good: TradeGood }
);

export interface RestConfig {
  /** The share of maximum hull that resting repairs, rounded down. */
  repairShare: number;
  finds: readonly [Find, ...Find[]];
}

/** What the player did at a rest stop, and what came of it. */
export type Rested =
  | { kind: "rest"; repaired: number }
  | { kind: "explore"; found: "credits" | "fuel" | "ammo" | TradeGood; amount: number; leftBehind: number };

/** Modules can be rearranged here too. Resting and exploring are one or the other, once. */
export interface RestStage {
  name: "rest";
  ship: Ship;
  rested?: Rested;
}

export type RestAction = { type: "rest" } | { type: "explore" };

export function applyRestAction(state: RunState, config: RunConfig, action: RestAction): RunState {
  const { stage } = state;
  if (stage.name !== "rest") throw new Rejected("You aren't at a rest stop");
  if (stage.rested) throw new Rejected(`You have already ${stage.rested.kind === "rest" ? "rested" : "explored"} here`);
  return action.type === "rest" ? repair(state, stage, config.rest) : explore(state, stage, config.rest);
}

function repair(state: RunState, stage: RestStage, config: RestConfig): RunState {
  const { ship } = stage;
  const missing = maxHull(ship) - ship.hull;
  if (missing <= 0) throw new Rejected("Your hull needs no repair");
  const repaired = Math.min(missing, Math.floor(maxHull(ship) * config.repairShare));
  return {
    ...state,
    stage: { ...stage, ship: { ...ship, hull: ship.hull + repaired }, rested: { kind: "rest", repaired } },
  };
}

function explore(state: RunState, stage: RestStage, config: RestConfig): RunState {
  const rng = new Rng(state.rngState);
  const find = pickByWeight(config.finds, rng);
  const amount = rng.int(find.min, find.max);
  const { ship } = stage;
  const found = find.kind === "goods" ? find.good : find.kind;
  // Cargo that doesn't fit stays where it was.
  const size = find.kind === "goods" ? find.good.size : find.kind === "ammo" ? ammoSize(ship) : find.kind === "fuel" ? 1 : 0;
  const room = cargoRoom(ship, state, found === "fuel" || found === "ammo" ? found : "other");
  const taken = size === 0 ? amount : Math.min(amount, Math.floor(room / size));
  const after: RunState = {
    ...state,
    rngState: rng.state,
    stage: { ...stage, rested: { kind: "explore", found, amount: taken, leftBehind: amount - taken } },
  };
  if (find.kind === "goods") return { ...after, goods: changeGoods(after, find.good, taken) };
  return { ...after, [find.kind]: after[find.kind] + taken };
}

function pickByWeight(finds: RestConfig["finds"], rng: Rng): Find {
  let roll = rng.next() * finds.reduce((total, find) => total + find.weight, 0);
  for (const find of finds) {
    roll -= find.weight;
    if (roll < 0) return find;
  }
  return finds[0];
}
