import { opponents, stepBattle, type BattleEvent, type BattleState } from "./battle";

/** Steps once, then on until every volley that began has sent its last shot (T269). */
export function stepVolleys(state: BattleState): { state: BattleState; events: BattleEvent[] } {
  let { state: current, events } = stepBattle(state);
  const pending = () =>
    !current.outcome && (current.weapons.some((w) => w.volley) || opponents(current).some((e) => e.hull > 0 && e.weapons.some((w) => w.volley)));
  while (pending()) {
    const after = stepBattle(current);
    current = after.state;
    events = [...events, ...after.events];
  }
  return { state: current, events };
}
