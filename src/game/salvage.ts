import type { BattleState } from "./battle";
import type { RunState } from "./run";
import { cargoRoom, effectsOf, maxHull, type Ship } from "./ship";

/** Keep partial progress, but never bank whole scrap that couldn't fit. */
function recycled(ship: Ship, state: RunState, damage: number) {
  const mod = effectsOf(ship).find(e => e.kind === "recycle");
  if (!mod) return;
  const total = (state.recycleDamage ?? 0) + damage;
  return { good: mod.scrap, units: Math.floor(total / mod.damage), remainder: total % mod.damage };
}

/** Damage outside the results screen (events and escapes) has no loot picker. */
export function recycleNow(ship: Ship, state: RunState, damage: number): RunState {
  const reward = recycled(ship, state, damage);
  if (!reward) return state;
  const { good, remainder } = reward;
  const units = Math.min(reward.units, Math.floor(cargoRoom(ship, state, "other") / good.size));
  const goods = [...state.goods];
  if (units) {
    const i = goods.findIndex(entry => entry.good.id === good.id);
    if (i < 0) goods.push({ good, units });
    else goods[i] = { good, units: goods[i]!.units + units };
  }
  return { ...state, goods, recycleDamage: remainder };
}

/** Pure preview. Re-opening the loot picker must never pay a mod twice. */
export function salvageMods(state: RunState, ship: Ship, battle: BattleState, boss: boolean) {
  const won = battle.outcome === "won";
  const damage = battle.damageTaken ?? Math.max(0, ship.hull - battle.hull);
  const recycler = recycled(ship, state, damage);
  const goods = won ? [...(battle.enemy.rewards.goods ?? [])] : [];
  let repair = 0, spent = 0, bond = 0;
  if (won) for (const effect of effectsOf(ship)) {
    if (effect.kind === "bond" && !boss) bond = damage ? effect.damaged : effect.clean;
    if (effect.kind === "paste" && state.credits - spent >= effect.cost && battle.hull + repair < maxHull(ship)) {
      repair += Math.min(effect.hull, maxHull(ship) - battle.hull - repair);
      spent += effect.cost;
    }
    if (effect.kind === "clamps") {
      const first = goods[0];
      if (first) goods[0] = { ...first, units: first.units + effect.units };
      else goods.push({ good: effect.scrap, units: 1 });
    }
  }
  if (recycler?.units && battle.outcome !== "lost") {
    const i = goods.findIndex(entry => entry.good.id === recycler.good.id);
    if (i < 0) goods.push({ good: recycler.good, units: recycler.units });
    else goods[i] = { good: recycler.good, units: goods[i]!.units + recycler.units };
  }
  return { goods, repair, spent, bond, remainder: recycler?.remainder };
}
