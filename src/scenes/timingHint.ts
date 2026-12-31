import { defenceSteps, jetBonus, shieldMultiplier, stepSeconds, type BattleDevice, type BattleShield } from "../game/battle";

/** A timed defence's state: a few words for its row, and the rule behind them for its card. */
export function timingHint(part: BattleShield | BattleDevice): { short: string; long: string } {
  const shield = "points" in part;
  const reward = shield ? `×${shieldMultiplier} charge` : `+${Math.round(jetBonus * 100)}% dodge (60% cap)`;
  const prize = shield ? `×${shieldMultiplier}` : `+${Math.round(jetBonus * 100)}% dodge`;
  const duration = defenceSteps * stepSeconds;
  const say = (short: string, long = short) => ({ short, long });
  if ("upkeep" in part && part.allocation && part.allocation < part.upkeep) return say(`Needs ${part.upkeep}/s`, `Needs ${part.upkeep}/s · set to zero to reset`);
  if (part.stunLeft) return say("Stunned", "Stunned · timing continues");
  if ("upkeep" in part && part.burstSteps && part.allocation && !part.running) return say("No thrust", "No thrust · check reactor power");
  if (!part.allocation && part.restSteps === defenceSteps) return say(`${prize} ready`, `Ready · power up for ${reward} · ${duration}s`);
  if (part.allocation && part.restSteps === defenceSteps) return say(`${prize} ready`, `Ready · ${reward} for ${duration}s`);
  if (part.allocation && (part.burstSteps ?? 0) > 1) return say(`${prize} · ${((part.burstSteps! - 1) * stepSeconds).toFixed(1)}s left`);
  const left = (defenceSteps - (part.restSteps ?? 0)) * stepSeconds;
  return say(`${prize} in ${left.toFixed(1)}s`, `${part.allocation ? "Cut power" : "Off"} ${left.toFixed(1)}s → ${reward} for ${duration}s`);
}
