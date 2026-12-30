import { applyBattleAction, releaseMinimum, stepBattle, volleyOf, type BattleState } from "../../src/game/battle";

/** The simulated pilot lets a Plasma gun go when it is full, or as soon as that finishes the ship it aims at. */
export function releaseReady(battle: BattleState): BattleState {
  for (const gun of battle.weapons) {
    if (!gun.release || gun.releasing || gun.stunLeft || gun.charge < releaseMinimum) continue;
    const { damage, shots } = volleyOf(gun);
    const full = gun.charge >= gun.energyPerShot - 1e-9;
    if (full || (!battle.enemy.shieldPoints && damage * shots >= battle.enemy.hull)) {
      battle = applyBattleAction(battle, { type: "release", uid: gun.uid });
    }
  }
  return battle;
}

/** Fights to the end, or to the step limit. */
export function fightOut(battle: BattleState, limit: number): BattleState {
  const plasma = battle.weapons.some(gun => gun.release);
  while (!battle.outcome && battle.step < limit) battle = stepBattle(plasma ? releaseReady(battle) : battle).state;
  return battle;
}
