/** How a simulated player answers the events that ask for cells or a pair of guns (T296). */
import { weldPairs } from "../../src/game/deckEvents";
import type { EventChoice, EventStage } from "../../src/game/event";
import { fusablePairs } from "../../src/game/fuse";
import type { RunAction, RunConfig, RunState } from "../../src/game/run";
import type { Ship } from "../../src/game/ship";

/** The first two cells that will do, when the event is waiting for them. */
export function deckAction(state: RunState, config: RunConfig, { ship, result }: EventStage): RunAction | undefined {
  if (!result?.weld) return undefined;
  const cells = weldPairs(ship, state, result.weld, result.offer, config.port.maxUpgrades)[0]!;
  return { type: "weld", cells };
}

export function chooseAction(ship: Ship, choices: readonly EventChoice[], index: number): RunAction {
  const fusing = choices[index]!.outcomes.some(o => o.effects.some(e => e.kind === "fuse"));
  const [first, second] = fusing ? fusablePairs(ship)[0]! : [];
  return { type: "choose", index, ...(first && { pair: [first.uid, second!.uid] as const }) };
}
