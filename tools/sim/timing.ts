import { betaWeapons, plasmaSpark } from "../../src/content/modules/weapons";
import { betaRun } from "../../src/content/run";
import { allocationLimit, allocationStep, applyBattleAction, createBattle, enemyShotSeconds, maxAllocation,
  outputRate, stepBattle, stepSeconds, type BattleState, type Enemy } from "../../src/game/battle";
import { createRun } from "../../src/game/run";
import { buildShip, type Module } from "../../src/game/ship";
import { generateEnemy } from "../../src/game/variants";
import { install } from "./moduleStudy";
import { releaseReady } from "./release";

const defence = (state: BattleState) => state.devices[0] ?? state.shields[0]!;
type Score = { hull: number; sliders: number; releases: number };
type Window = { lead: number; share: boolean };
type Pilot = "fixed" | "before" | "timed" | Window;

function set(state: BattleState, uid: number, energyPerSecond: number) {
  return applyBattleAction(state, { type: "allocate", uid, energyPerSecond });
}

/** One reactor, one gun and one defence. Release capacity before increasing either setting. */
export function* fixedOpenings(state: BattleState) {
  const part = defence(state), gun = state.weapons[0]!;
  for (let power = maxAllocation(gun); power >= 0; power -= allocationStep) {
    for (let draw = maxAllocation(part); draw >= 0; draw -= allocationStep) {
      let next = state;
      if (draw < part.allocation) next = set(next, part.uid, draw);
      if (power > allocationLimit(next, next.reactors[0]!, next.weapons[0]!)) continue;
      if (power !== gun.allocation) next = set(next, gun.uid, power);
      if (draw > allocationLimit(next, next.reactors[0]!, defence(next))) continue;
      if (draw > part.allocation) next = set(next, part.uid, draw);
      yield { state: next, sliders: Number(draw !== part.allocation) + Number(power !== gun.allocation) };
    }
  }
}

function fly(initial: BattleState, pilot: Pilot, sliders = 0): Score {
  let state = initial, resume = 0, releases = 0;
  const gun = initial.weapons[0]!, full = maxAllocation(gun);
  function change(uid: number, power: number) {
    state = set(state, uid, power);
    sliders++;
  }
  while (!state.outcome && state.step < 180 / stepSeconds) {
    if (pilot !== "fixed") {
      const part = defence(state), reactor = state.reactors[0]!;
      const guns = state.enemy.weapons.filter(w => !w.launch);
      const eta = Math.min(...guns.map(w => enemyShotSeconds(state.enemy, w)));
      let request: boolean;
      if (typeof pilot === "object") {
        request = eta <= pilot.lead;
        // Either leave the gun at full demand, or make room for the defence before restoring it.
        const spare = outputRate(reactor) - maxAllocation(part);
        const wanted = request && pilot.share ? Math.min(full, Math.max(0, Math.floor(spare / allocationStep) * allocationStep)) : full;
        if (wanted < state.weapons[0]!.allocation) change(gun.uid, wanted);
        if (!request && part.allocation) change(part.uid, 0);
        const legal = Math.min(wanted, allocationLimit(state, reactor, state.weapons[0]!));
        if (legal > state.weapons[0]!.allocation) change(gun.uid, legal);
      } else {
        // Original T223 controls. Keep the gun at its opening setting.
        if (eta >= 3 && guns.some(w => w.charge === 0)) resume = state.step + 2 / stepSeconds;
        request = "points" in part ? state.step >= resume : eta <= 2;
      }
      const target = request ? allocationLimit(state, reactor, defence(state)) : 0;
      if (target !== defence(state).allocation) change(part.uid, target);
    }
    const ready = releaseReady(state);
    if (ready !== state) releases++;
    state = stepBattle(ready).state;
    // Only the historical control suppresses the timing bonus, on its own fresh step.
    if (pilot === "before") delete defence(state).restSteps;
  }
  return { hull: state.outcome === "won" ? state.hull : 0, sliders, releases };
}

function better(a: Score, b: Score) {
  return a.hull > b.hull || (a.hull === b.hull && a.sliders < b.sliders) ? a : b;
}

export function compareTiming(state: BattleState) {
  if (state.reactors.length !== 1 || state.weapons.length !== 1 || state.shields.length + state.devices.length !== 1) {
    throw Error("Timing study needs one reactor, one gun and one defence");
  }
  // With the fewest edits first, an undamaged win cannot be beaten, even on the tiebreak.
  let fixed = fly(state, "fixed");
  for (const opening of [...fixedOpenings(state)].sort((a, b) => a.sliders - b.sliders)) {
    if (fixed.hull === state.hull) break;
    if (opening.sliders) fixed = better(fly(opening.state, "fixed", opening.sliders), fixed);
  }
  const before = fly(state, "before"), timed = fly(state, "timed");
  let best = better(timed, fixed);
  for (const lead of [0.5, 1, 1.5, 2, 2.5, 3]) {
    if (best.hull === state.hull && best.sliders === 0) break;
    for (const share of [false, true]) best = better(fly(state, { lead, share }), best);
  }
  return { fixed, before, timed, best };
}

function* starts(module: Module, seeds: number) {
  for (let seed = 1; seed <= seeds; seed++) {
    const { stage } = createRun(betaRun, seed);
    if (stage.name !== "pickShip") throw Error();
    for (const offer of stage.offers) {
      const ship = install(offer, module);
      if (!ship) continue;
      for (const enemy of betaRun.enemies.filter(e => e.challenge <= 2)) {
        yield createBattle(ship, enemy, seed, { fuel: betaRun.startingFuel, ammo: 0 }, true);
      }
    }
  }
}

function* plasma(module: Module, seeds: number, mods: boolean, opponents: readonly Enemy[]) {
  const { reactors, cargoBays } = betaRun.startingModules;
  const design = { id: "bench", name: "Bench", description: "", maxHull: 30, grid: Array(3).fill("######") };
  for (const gun of [plasmaSpark, ...betaWeapons.filter(w => w.release)]) {
    const ship = buildShip(design, [reactors[0], cargoBays[0], gun, module]);
    if (mods) for (const id of ["focusing-lens", "ballast-capacitors"]) {
      ship.items.push({ uid: ship.nextUid++, item: betaRun.port.items.find(i => i.id === id)! });
    }
    for (let seed = 1; seed <= seeds; seed++) for (const enemy of opponents) {
      yield createBattle(ship, generateEnemy(enemy, seed), seed, { fuel: betaRun.startingFuel, ammo: 0 }, true);
    }
  }
}

export function timingReport(seeds = 30, plasmaOpponents: readonly Enemy[] = betaRun.enemies) {
  const samples = Math.min(seeds, 10);
  const lines = [
    "Defensive timing · beta offers on seeds 1–" + seeds + ", ordinary Act 1 opponents",
    "Plasma · all four guns vs generated Act 1 opponents on seeds 1–" + samples + ", alone or with Focusing lens and Ballast capacitors.",
    "F fixed, B T223 without bursts, T T223 with bursts, S best of F, T and 12 countdown policies per fight.",
    "Mean hull lost (non-win costs all hull). Inputs include opening slider edits. Releases use the same full-or-kill rule.",
    "| Module | Fights | Fixed loss | Before loss | Timed loss | Search loss | Wins F/B/T/S | Sliders F/B/T/S | Releases F/B/T/S | Search improves fixed |",
    "| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |",
  ];
  for (const id of ["deflector-screen", "vector-jets"]) {
    const module = betaRun.port.modules.find(m => m.id === id)!;
    for (const [label, fights] of [
      [module.name, starts(module, seeds)],
      [module.name + " + Plasma", plasma(module, samples, false, plasmaOpponents)],
      [module.name + " + Plasma + mods", plasma(module, samples, true, plasmaOpponents)],
    ] as const) {
      const totals = Array.from({ length: 4 }, () => ({ loss: 0, wins: 0, sliders: 0, releases: 0 }));
      let count = 0, improved = 0;
      for (const start of fights) {
        const { fixed, before, timed, best } = compareTiming(start);
        if (best.hull > fixed.hull) improved++;
        [fixed, before, timed, best].forEach((score, i) => {
          const total = totals[i]!;
          total.loss += start.hull - score.hull;
          total.wins += Number(score.hull > 0);
          total.sliders += score.sliders;
          total.releases += score.releases;
        });
        count++;
      }
      const means = (key: "loss" | "sliders" | "releases") => totals.map(t => (t[key] / count).toFixed(2));
      lines.push(`| ${[label, count, ...means("loss"), totals.map(t => t.wins).join(" / "),
        means("sliders").join(" / "), means("releases").join(" / "), improved].join(" | ")} |`);
    }
  }
  return lines.join("\n");
}
