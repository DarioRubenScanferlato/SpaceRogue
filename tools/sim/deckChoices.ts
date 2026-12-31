/** How a simulated player answers the events that ask for cells or a pair of guns (T296). */
import { weldPairs } from "../../src/game/deckEvents";
import type { EventChoice, EventStage } from "../../src/game/event";
import { fusablePairs } from "../../src/game/fuse";
import type { RunAction, RunConfig, RunState } from "../../src/game/run";
import { moduleOnShip, type Ship } from "../../src/game/ship";

/** The first two cells that will do, when the event is waiting for them. */
export function deckAction(state: RunState, config: RunConfig, { ship, result }: EventStage): RunAction | undefined {
  if (!result?.weld) return undefined;
  const cells = weldPairs(ship, state, result.weld, result.offer, config.port.maxUpgrades)[0]!;
  return { type: "weld", cells };
}

/** Pays for a borrowed module as soon as a shop and the credits are there. */
export function keepAction(state: RunState): RunAction | undefined {
  if (state.stage.name !== "port") return undefined;
  const lent = state.stage.ship.installed.find((m) => m.loan !== undefined && m.loan <= state.credits);
  return lent && { type: "keepLoan", uid: lent.uid };
}

export function chooseAction(ship: Ship, choices: readonly EventChoice[], index: number, guns: readonly number[] = []): RunAction {
  // A vow or a graft goes to the gun that does the most a second.
  const perSecond = (uid: number) => {
    const gun = moduleOnShip(ship, [...ship.installed, ...ship.stowed].find((m) => m.uid === uid)!);
    return gun.type === "weapon" ? gun.damage * gun.shots / gun.cooldownSeconds : 0;
  };
  const arming = choices[index]!.outcomes.some(o => o.effects.some(e => e.kind === "vow" || e.kind === "graft"));
  const uid = arming ? [...guns].sort((a, b) => perSecond(b) - perSecond(a))[0] : undefined;
  const fusing = choices[index]!.outcomes.some(o => o.effects.some(e => e.kind === "fuse"));
  const [first, second] = fusing ? fusablePairs(ship)[0]! : [];
  return { type: "choose", index, ...(uid !== undefined && { uid }), ...(first && { pair: [first.uid, second!.uid] as const }) };
}
