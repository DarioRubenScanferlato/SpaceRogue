import { fightOut } from "./release";
import { betaRun } from "../../src/content/run";
import { allocationLimit, enemyShotSeconds, maxAllocation, stepSeconds, type BattleState } from "../../src/game/battle";
import { lanes } from "../../src/game/map";
import { advanceBattle, applyAction, type RunConfig, type RunState } from "../../src/game/run";
import { cargoRoom } from "../../src/game/ship";
import { campaign, type Attempt, type Study } from "./campaign";

const battleOf = (state: RunState): BattleState => {
  if (state.stage.name !== "battle") throw Error("Missing battle");
  return state.stage.battle;
};

/** Move power twice a second: defence first when a shot is two seconds off, guns first otherwise. */
export function manualFight(state: RunState, config: RunConfig): RunState {
  const every = Math.round(0.5 / stepSeconds);
  while (!battleOf(state).outcome && battleOf(state).step < 600 / stepSeconds) {
    let battle = battleOf(state);
    const eta = Math.min(Infinity, ...battle.enemy.weapons.filter(w => !w.launch).map(w => enemyShotSeconds(battle.enemy, w)));
    const guns = battle.weapons.filter(w => w.energyPerShot > 0);
    const defence = [...battle.shields, ...battle.devices];
    const order = (eta <= 2 ? [...defence, ...guns] : [...guns, ...defence]).map(part => part.uid);
    const parts = () => [...battleOf(state).shields, ...battleOf(state).devices, ...battleOf(state).weapons.filter(w => w.energyPerShot > 0)];
    const give = (uid: number, energyPerSecond: number) =>
      state = applyAction(config, state, { type: "allocate", uid, energyPerSecond });
    for (const part of parts()) if (part.allocation) give(part.uid, 0);
    for (const uid of order) {
      const part = parts().find(p => p.uid === uid)!;
      battle = battleOf(state);
      const reactor = battle.reactors.find(r => r.uid === part.reactorUid);
      if (!reactor) continue;
      const most = Math.min(maxAllocation(part), allocationLimit(battle, reactor, part));
      if (most > 0) give(uid, Math.floor(most * 2) / 2);
    }
    // A Plasma gun needs the pilot to release it.
    const stage = state.stage;
    state = stage.name === "battle" && stage.battle.weapons.some(gun => gun.release)
      ? { ...state, stage: { ...stage, battle: fightOut(stage.battle, stage.battle.step + every) } }
      : advanceBattle(state, every).state;
  }
  return state;
}

export interface Checkpoint { credits: number; fuel: number; ammo: number; free: number }

export interface Trial extends Attempt { departures: Checkpoint[]; paid: number; blocked: number; trade: number }

export interface Arm { upgrade: Study["upgrade"]; early: boolean; fit?: Study["fit"] }

export function trial(seed: number, pick: number, arm: Arm, config: RunConfig = betaRun): Trial {
  const departures: Checkpoint[] = [];
  const blocked = new Set<string>();
  let paid = 0, trade = 0;
  const study: Study = {
    ...arm,
    fight: manualFight,
    blocked: key => blocked.add(key),
    departed: state => {
      if (state.stage.name !== "travel") return;
      departures[(state.act ?? 1) - 1] = { credits: state.credits, fuel: state.fuel, ammo: state.ammo,
        free: cargoRoom(state.stage.ship, state, "other") };
    },
    sold: credits => { trade += credits; },
    bought: () => { paid++; },
  };
  const attempt = campaign(seed, pick, "Cautious", lanes[(seed + pick) % 3]!, undefined, config, undefined, undefined, study);
  return { ...attempt, departures, paid, blocked: blocked.size, trade };
}

export const targets = ["weapon", "reactor", "shield", "thrusters", "cargoBay"] as const;

const mean = (values: number[]) => values.length ? values.reduce((a, b) => a + b, 0) / values.length : NaN;
const show = (value: number, signed = false) =>
  Number.isNaN(value) ? "-" : (signed && value > 0 ? "+" : "") + value.toFixed(1);
/** Half the width of a 95% interval on a mean. */
function margin(values: number[]): number {
  if (values.length < 2) return NaN;
  const centre = mean(values);
  return 1.96 * Math.sqrt(values.reduce((sum, v) => sum + (v - centre) ** 2, 0) / (values.length - 1) / values.length);
}

/** Seeds no earlier study used. */
export function upgradeRunReport(seeds = 200, first = 9000): string {
  const keys = Array.from({ length: seeds }, (_, i) => first + i).flatMap(seed => [0, 1, 2].map(pick => ({ seed, pick })));
  const run = (arm: Arm) => keys.map(({ seed, pick }) => trial(seed, pick, arm));
  const plain = run({ upgrade: null, early: false });
  const withThrusters = run({ upgrade: null, early: false, fit: "thrusters" });
  const lines = [
    `Upgrades over whole beta runs · seeds ${first}–${first + seeds - 1}, three ships each, ${keys.length} paired runs per row.`,
    "Cautious routes, power moved by hand twice a second. Only the named level is bought with credits. Free grants are used in every row.",
    "First call buys the upgrade ahead of repairs and modules. Spare buys it with what those leave. Thruster rows and their control fit thrusters.",
    "Changes from saving average the pairs that paid. Checkpoint changes also need both runs to leave for Act 2. ± is a 95% interval.",
    "",
    "| Purchase | When | Paid runs | Left for Act 2 / 3 / won | Wins, points | Jumps | Credits at Act 2 | Fuel | Ammo | Free cargo | Trade credits | No room per run |",
    "| --- | --- | ---: | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |",
  ];
  const rate = (runs: Trial[]) => [runs.filter(r => r.departures[1]).length, runs.filter(r => r.departures[2]).length,
    runs.filter(r => r.end === "win").length].map(n => `${(100 * n / runs.length).toFixed(0)}%`).join(" / ");
  lines.push(`| Save the credits | - | - | ${rate(plain)} | | | | | | | | ${show(mean(plain.map(r => r.blocked)))} |`);
  lines.push(`| Save, fitting thrusters | - | - | ${rate(withThrusters)} | | | | | | | | ${show(mean(withThrusters.map(r => r.blocked)))} |`);
  for (const type of targets) for (const level of [1, 2] as const) for (const early of [true, false]) {
    const fit = type === "thrusters" ? "thrusters" : undefined;
    const control = fit ? withThrusters : plain;
    const runs = run({ upgrade: { type, level }, early, fit });
    const paired = runs.map((r, i) => ({ r, base: control[i]! })).filter(({ r }) => r.paid > 0);
    const act2 = paired.filter(({ r, base }) => r.departures[1] && base.departures[1]);
    const change = (of: (t: Trial) => number, pairs = paired) => pairs.map(({ r, base }) => of(r) - of(base));
    const banded = (values: number[]) => `${show(mean(values), true)} ± ${show(margin(values))}`;
    const at = (key: keyof Checkpoint) => show(mean(change(t => t.departures[1]![key], act2)), true);
    lines.push(`| ${type} to level ${level} | ${early ? "First call" : "Spare"} | ${paired.length} | ${rate(runs)} | ${banded(change(t => t.end === "win" ? 100 : 0))} | ${banded(change(t => t.jumps))} | ${at("credits")} | ${at("fuel")} | ${at("ammo")} | ${at("free")} | ${show(mean(change(t => t.trade)), true)} | ${show(mean(runs.map(r => r.blocked)))} |`);
  }
  return lines.join("\n");
}
