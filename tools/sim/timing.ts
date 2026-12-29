import { betaRun } from "../../src/content/run";
import { allocationLimit, applyBattleAction, createBattle, enemyShotSeconds, maxAllocation,
  stepBattle, stepSeconds, type BattleState } from "../../src/game/battle";
import { createRun } from "../../src/game/run";
import { install } from "./moduleStudy";

function set(state: BattleState, uid: number, energyPerSecond: number) {
  return applyBattleAction(state, { type: "allocate", uid, energyPerSecond });
}

function fly(initial: BattleState, timed: boolean, baseline: boolean) {
  let state = initial;
  let resume = 0;
  while (!state.outcome && state.step < 180 / stepSeconds) {
    if (timed) {
      const part = state.devices[0] ?? state.shields[0]!;
      const eta = Math.min(...state.enemy.weapons.filter(w => !w.launch).map(w => enemyShotSeconds(state.enemy, w)));
      // Keep charging through fast volleys. Only drop the screen for a full reset.
      if (eta >= 3 && state.enemy.weapons.some(w => !w.launch && w.charge === 0)) resume = state.step + 2 / stepSeconds;
      const incoming = "points" in part ? state.step >= resume : eta <= 2;
      const target = incoming ? allocationLimit(state, state.reactors[0]!, part) : 0;
      if (target !== part.allocation) state = set(state, part.uid, target);
    }
    state = stepBattle(state).state;
    // The control pilot cannot bank time at zero draw.
    if (baseline) {
      const part = state.devices[0] ?? state.shields[0]!;
      delete part.restSteps;
    }
  }
  return state.outcome === "won" ? state.hull : 0;
}

/** Give the fixed pilot hindsight over every legal opening pair of slider settings. */
function bestFixed(state: BattleState) {
  const part = state.devices[0] ?? state.shields[0]!;
  const gun = state.weapons[0]!;
  const off = set(state, part.uid, 0);
  const idle = gun.energyPerShot ? set(off, gun.uid, 0) : off;
  let best = 0;
  for (let power = maxAllocation(gun); power >= 0; power -= 0.5) {
    if (power === 0 && gun.energyPerShot > 0) continue;
    if (power > allocationLimit(idle, idle.reactors[0]!, idle.weapons[0]!)) continue;
    const armed = gun.energyPerShot ? set(idle, gun.uid, power) : idle;
    const defence = armed.devices[0] ?? armed.shields[0]!;
    for (let draw = allocationLimit(armed, armed.reactors[0]!, defence); draw >= 0; draw -= 0.5) {
      best = Math.max(best, fly(set(armed, part.uid, draw), false, false));
      if (best === state.hull) return best;
    }
  }
  return best;
}

export function timingReport(seeds = 30) {
  const lines = [
    "Defensive timing · beta offers on seeds 1–" + seeds + ", ordinary Act 1 opponents",
    "Mean hull lost (defeat costs all hull) and victories. Best fixed per fight, then timed before and after.",
    "| Module | Fights | Fixed loss | Before loss | After loss | Wins fixed / before / after |",
    "| --- | ---: | ---: | ---: | ---: | ---: |",
  ];
  for (const id of ["deflector-screen", "vector-jets"]) {
    const module = betaRun.port.modules.find(m => m.id === id)!;
    const results = [0, 0, 0], wins = [0, 0, 0];
    let count = 0;
    for (let seed = 1; seed <= seeds; seed++) {
      const { stage } = createRun(betaRun, seed);
      if (stage.name !== "pickShip") throw Error();
      for (const offer of stage.offers) {
        const ship = install(offer, module);
        if (!ship) continue;
        for (const enemy of betaRun.enemies.filter(e => e.challenge <= 2)) {
          const state = createBattle(ship, enemy, seed, { fuel: betaRun.startingFuel, ammo: 0 }, true);
          const hulls = [bestFixed(state), fly(state, true, true), fly(state, true, false)];
          hulls.forEach((h, i) => {
            results[i] = results[i]! + state.hull - h;
            if (h > 0) wins[i] = wins[i]! + 1;
          });
          count++;
        }
      }
    }
    lines.push(`| ${module.name} | ${count} | ${results.map(loss => (loss / count).toFixed(2)).join(" | ")} | ${wins.join(" / ")} |`);
  }
  return lines.join("\n");
}
