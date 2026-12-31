/** T273. What each faction's bonus changes, in single fights and over whole runs, on matched starts. */
import { portShields } from "../../src/content/modules/shields";
import { portThrusters } from "../../src/content/modules/thrusters";
import { betaRun } from "../../src/content/run";
import { allocationStep, applyBattleAction, createBattle, maxAllocation, spareRate, stepBattle, stepSeconds, type BattleState } from "../../src/game/battle";
import { joinFaction } from "../../src/game/factions";
import { addModule, placeModule } from "../../src/game/port";
import { createRun } from "../../src/game/run";
import type { Module, Ship } from "../../src/game/ship";
import { generateEnemy } from "../../src/game/variants";
import { sample, type Attempt } from "./campaign";

const limit = 600 / stepSeconds;

/** A starter with the Deflector screen and Vector jets beside it, on a deck widened to take them. */
function fitted(starter: Ship): Ship {
  let ship: Ship = { ...starter, design: { ...starter.design, grid: Array.from({ length: 6 }, () => "#".repeat(10)), reserved: undefined } };
  for (const module of [portShields.find((m) => m.id === "deflector-screen")!, portThrusters.find((m) => m.id === "vector-jets")!]) {
    const uid = ship.nextUid;
    ship = addModule(ship, module as Module);
    let placed: Ship | undefined;
    for (let y = 0; y < 6 && !placed; y++) {
      for (let x = 0; x < 10 && !placed; x++) {
        try {
          placed = placeModule(ship, { uid, x, y, rotation: 0 });
        } catch { /* The next cell. */ }
      }
    }
    if (!placed) throw Error(`No room for ${module.name}`);
    ship = placed;
  }
  return ship;
}

type Kind = "weapons" | "shields" | "devices";
/** Gives each kind all it can use, in turn, before the next gets any. */
function prioritise(start: BattleState, order: readonly Kind[]): BattleState {
  const set = (state: BattleState, uid: number, energyPerSecond: number) => applyBattleAction(state, { type: "allocate", uid, energyPerSecond });
  let state = start;
  for (const kind of order) for (const user of state[kind]) state = set(state, user.uid, 0);
  for (const kind of order) {
    for (const { uid } of start[kind]) {
      const user = state[kind].find((candidate) => candidate.uid === uid)!;
      const reactor = state.reactors.find((candidate) => candidate.uid === user.reactorUid)!;
      const free = Math.floor(spareRate(state, reactor) / allocationStep + 1e-9) * allocationStep;
      state = set(state, uid, Math.max(0, Math.min(maxAllocation(user), free)));
    }
  }
  return state;
}

const policies: { name: string; order?: Kind[] }[] = [
  { name: "default power" },
  { name: "guns first", order: ["weapons", "shields", "devices"] },
  { name: "defence first", order: ["shields", "devices", "weapons"] },
];

interface Row { fights: number; wins: number; hull: number; unfinished: number; billed: number; seconds: number }
const empty = (): Row => ({ fights: 0, wins: 0, hull: 0, unfinished: 0, billed: 0, seconds: 0 });
const credits = 40;

export function factionFights(seeds = 60) {
  const rows = new Map<string, { without: Row; with: Row }>();
  const configs = [betaRun, ...betaRun.laterActs!];
  for (let seed = 1; seed <= seeds; seed++) {
    const run = createRun(betaRun, seed);
    if (run.stage.name !== "pickShip") throw Error("No starters");
    const ships = run.stage.offers.flatMap((ship) => [["starter", ship], ["screen and jets", fitted(ship)]] as const);
    for (const [act, config] of configs.entries()) {
      for (const faction of betaRun.factions!) {
        for (const base of config.enemies.filter((enemy) => faction.enemies.includes(enemy.id))) {
          const lead = generateEnemy(base, seed);
          for (const [loadout, ship] of ships) {
            for (const policy of policies) {
              // A starter has nothing to move power between.
              if (loadout === "starter" && policy.order) continue;
              const key = `${faction.short}|${act + 1}|${loadout}, ${policy.name}`;
              const row = rows.get(key) ?? { without: empty(), with: empty() };
              rows.set(key, row);
              for (const side of ["without", "with"] as const) {
                const enemy = side === "with" ? joinFaction(betaRun.factions, [lead] as const)[0]! : lead;
                let battle = createBattle(ship, enemy, seed, { fuel: betaRun.startingFuel, ammo: 0, credits }, betaRun.spreadWeaponPower);
                if (policy.order) battle = prioritise(battle, policy.order);
                while (!battle.outcome && battle.step < limit) battle = stepBattle(battle).state;
                const sum = row[side];
                sum.fights++;
                if (battle.outcome === "won") sum.wins++;
                if (!battle.outcome) sum.unfinished++;
                sum.hull += ship.hull - Math.max(0, battle.hull);
                sum.billed += battle.bill?.charged ?? 0;
                sum.seconds += battle.step * stepSeconds;
              }
            }
          }
        }
      }
    }
  }
  const pct = (row: Row) => `${(100 * row.wins / row.fights).toFixed(1)}%`;
  const mean = (row: Row, key: "hull" | "billed" | "seconds") => (row[key] / row.fights).toFixed(1);
  return [
    `Single fights, seeds 1–${seeds}: the three starting ships, alone and with a Deflector screen and Vector jets, against each faction ship of each act.`,
    "Each pair of columns is without the bonus, then with it. Full hull at the start of every fight, default fuel, 40 credits.",
    "",
    "| Faction | Act | Ship and power | Fights | Wins | Hull lost | Seconds | Billed |",
    "| --- | ---: | --- | ---: | --- | --- | --- | ---: |",
    ...[...rows].sort(([a], [b]) => a.localeCompare(b)).map(([key, { without, with: faced }]) =>
      `| ${key.split("|").join(" | ")} | ${without.fights} | ${pct(without)} → ${pct(faced)} | ${mean(without, "hull")} → ${mean(faced, "hull")} | ${mean(without, "seconds")} → ${mean(faced, "seconds")} | ${mean(faced, "billed")} |`),
  ].join("\n");
}

export function factionRuns(seeds = 200) {
  const summary = (runs: Attempt[]) => {
    const share = (count: number) => `${(100 * count / runs.length).toFixed(1)}%`;
    return [
      share(runs.filter((r) => r.entries.length >= 2).length),
      share(runs.filter((r) => r.entries.length === 3).length),
      share(runs.filter((r) => r.end === "win").length),
      (runs.reduce((sum, r) => sum + r.jumps, 0) / runs.length).toFixed(1),
    ];
  };
  const variants = [
    ["No factions", { ...betaRun, factions: undefined }],
    ["All four", betaRun],
    ...betaRun.factions!.map((faction) => [`Only ${faction.short}`, { ...betaRun, factions: [faction] }] as const),
  ] as const;
  return [
    `Whole runs, seeds 1–${seeds}, three starting ships and two route preferences: ${seeds * 6} matched runs a row.`,
    "",
    "| Variant | Reached Act 2 | Reached Act 3 | Won | Mean jumps |",
    "| --- | ---: | ---: | ---: | ---: |",
    ...variants.map(([name, config]) => `| ${name} | ${summary(sample(1, seeds, undefined, config)).join(" | ")} |`),
  ].join("\n");
}

export function factionReport() {
  return `${factionFights()}\n\n${factionRuns()}`;
}
