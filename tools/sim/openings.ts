import { defaultRun } from "../../src/content/run";
import { allocationLimit, applyBattleAction, createBattle, enemyShotSeconds, maxAllocation,
  stepBattle, stepSeconds, type BattleState, type Enemy } from "../../src/game/battle";
import { createRun } from "../../src/game/run";
import type { Ship } from "../../src/game/ship";
import { install } from "./moduleStudy";

type Timing = "default" | "always" | "timed";

/** Counterfactual pilot. Only use the countdown and settings visible to the player. */
function fly(ship: Ship, enemy: Enemy, seed: number, timing: Timing) {
  let battle = createBattle(ship, enemy, seed, { fuel: defaultRun.startingFuel, ammo: 0 });
  let switches = 0;
  while (!battle.outcome && battle.step < 600 / stepSeconds) {
    if (timing !== "default") {
      const part = battle.devices[0] ?? battle.shields[0];
      if (part) {
        const requested = timing === "always" || defending(battle, !!battle.devices.length);
        const limit = allocationLimit(battle, battle.reactors[0]!, part);
        const target = requested ? Math.min(limit, maxAllocation(part)) : 0;
        if (target !== part.allocation) {
          battle = applyBattleAction(battle, { type: "allocate", uid: part.uid, energyPerSecond: target });
          switches++;
        }
      }
    }
    battle = stepBattle(battle).state;
  }
  if (!battle.outcome) throw Error("Opening did not finish");
  return { won: battle.outcome === "won", hull: battle.hull, seconds: battle.step * stepSeconds, switches };
}

function defending(battle: BattleState, jets: boolean) {
  if (!jets) return battle.shields[0]!.points === 0;
  return battle.enemy.weapons.some(w => enemyShotSeconds(battle.enemy, w) <= 1);
}

export function openingReport(seeds = 40) {
  const starts = Array.from({ length: seeds }, (_, i) => {
    const seed = i + 1;
    const { stage } = createRun(defaultRun, seed);
    if (stage.name !== "pickShip") throw Error();
    return stage.offers.map((ship, index) => ({ ship, index, seed }));
  }).flat();
  const opponents = defaultRun.enemies.filter(e => e.challenge === 1);
  const lines = [
    `Seeds 1–${seeds}. ${starts.length} offers against ${opponents.length} opening enemies.`,
    "",
    "| Purchase | Policy | Fits | Fights | Changes per fight | Won | Mean ending hull | Mean seconds |",
    "| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |",
  ];
  const notes: string[] = [];
  for (const id of ["none", "vector-jets", "deflector-screen"]) {
    const module = defaultRun.port.modules.find(m => m.id === id);
    if (id !== "none" && (!module || module.price > defaultRun.startingCredits)) throw Error("Unaffordable prototype");
    const fitted = starts.flatMap(({ ship, seed, index }) => {
      const result = module ? install(ship, module) : ship;
      return result ? [{ seed, index, ship: result }] : [];
    });
    const pairs = fitted.flatMap(({ ship, seed, index }) => opponents.map(enemy => ({
      seed, index, enemy, ship, base: fly(ship, enemy, seed, "default"),
      always: fly(ship, enemy, seed, "always"), timed: fly(ship, enemy, seed, "timed"),
    })));
    for (const policy of ["base", "always", "timed"] as const) {
      if (!module && policy !== "base") continue;
      const runs = pairs.map(p => p[policy]);
      const mean = (key: "hull" | "seconds" | "switches") =>
        (runs.reduce((sum, r) => sum + r[key], 0) / runs.length).toFixed(2);
      lines.push(`| ${module ? module.name + " ¢" + module.price : "None"} | ${policy} | ${fitted.length} | ${runs.length} | ${mean("switches")} | ${runs.filter(r => r.won).length} | ${mean("hull")} | ${mean("seconds")} |`);
    }
    if (id === "vector-jets") {
      const changed = pairs.filter(({ always: a, timed: t }) => a.won !== t.won || a.hull !== t.hull || a.seconds !== t.seconds);
      const damaged = pairs.map(({ seed, index, ship, enemy }) => {
        const hurt = { ...ship, hull: 6 };
        return { seed, index, ship, enemy, always: fly(hurt, enemy, seed, "always"), timed: fly(hurt, enemy, seed, "timed") };
      });
      const example = damaged.find(p => p.timed.won && !p.always.won);
      notes.push(`At full hull, jet timing changed health or duration in ${changed.length} of ${pairs.length} fights. It saved hull against idle jets in ${pairs.filter(p => p.timed.hull > p.base.hull).length} fights.`);
      notes.push(`At six starting hull, continuous jets won ${damaged.filter(p => p.always.won).length} of ${damaged.length}, timed jets won ${damaged.filter(p => p.timed.won).length}.`);
      if (example) {
        const { seed, index, enemy, ship, always, timed } = example;
        notes.push(`At six hull on seed ${seed}, offer ${index + 1} (${ship.design.name}) against ${enemy.name}, continuous jets lost at ${always.seconds.toFixed(1)}s. Timed jets won at ${timed.seconds.toFixed(1)}s with ${timed.hull} hull and ${timed.switches} changes.`);
      }
    }
  }
  return [...lines, "", ...notes].join("\n");
}
