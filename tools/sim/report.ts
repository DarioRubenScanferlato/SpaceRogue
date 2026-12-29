import { startingShips } from "../../src/content/ships";
/** An automated playtest: every starting loadout against every enemy, with no screen. */
import { dreadnought, enemies, scrapperTender } from "../../src/content/enemies";
import { portShields } from "../../src/content/modules/shields";
import { portThrusters } from "../../src/content/modules/thrusters";
import { portWeapons } from "../../src/content/modules/weapons";
import { defaultRun } from "../../src/content/run";
import {
  allocationStep, applyBattleAction, createBattle, maxAllocation, spareRate, stepBattle, stepSeconds,
  type BattleState, type Enemy,
} from "../../src/game/battle";
import { buildShip } from "../../src/game/ship";

const seeds = 200;
const deflectorScreen = portShields.find(({ id }) => id === "deflector-screen")!;
const vectorJets = portThrusters.find(({ id }) => id === "vector-jets")!;
/** A battle still going after this long is reported as unfinished. */
const limit = 600 / stepSeconds;

interface Fight {
  ship: string;
  weapon: string;
  won: boolean;
  seconds: number;
  hullLost: number;
  fuel: number;
}

function fights(enemy: Enemy): Fight[] {
  const { startingModules, startingFuel } = defaultRun;
  const results: Fight[] = [];
  for (const design of startingShips) {
    for (const reactor of startingModules.reactors) {
      for (const weapon of startingModules.weapons) {
        for (const bay of startingModules.cargoBays) {
          const ship = buildShip(design, [reactor, weapon, bay]);
          for (let seed = 1; seed <= seeds; seed++) {
            let state = createBattle(ship, enemy, seed, { fuel: startingFuel, ammo: 0 });
            while (!state.outcome && state.step < limit) state = stepBattle(state).state;
            results.push({
              ship: design.name,
              weapon: weapon.name,
              won: state.outcome === "won",
              seconds: state.step * stepSeconds,
              hullLost: ship.hull - state.hull,
              fuel: startingFuel - state.fuel,
            });
          }
        }
      }
    }
  }
  return results;
}

const mean = (values: number[]) => values.reduce((sum, value) => sum + value, 0) / values.length;
const range = (values: number[]) => `${Math.min(...values).toFixed(0)}-${Math.max(...values).toFixed(0)}`;

type Kind = "weapons" | "shields" | "devices";

/** Who gets energy first. Each takes all it can use before the next gets any. */
const priorities: { name: string; order: Kind[]; timed?: boolean; boost?: boolean }[] = [
  { name: "Weapon, thruster, shield", order: ["weapons", "devices", "shields"] },
  { name: "Weapon, shield, thruster", order: ["weapons", "shields", "devices"] },
  { name: "All at full demand", order: ["weapons", "devices", "shields"], boost: true },
  { name: "Jets for final second", order: ["weapons", "shields", "devices"], timed: true },
  { name: "Thruster, shield, weapon", order: ["devices", "shields", "weapons"] },
];

function prioritise(start: BattleState, order: readonly Kind[]): BattleState {
  const set = (state: BattleState, uid: number, energyPerSecond: number) =>
    applyBattleAction(state, { type: "allocate", uid, energyPerSecond });
  let state = start;
  for (const kind of order) for (const user of state[kind]) state = set(state, user.uid, 0);
  for (const kind of order) {
    for (const { uid } of start[kind]) {
      const user = state[kind].find((candidate) => candidate.uid === uid)!;
      const reactor = state.reactors.find((candidate) => candidate.uid === user.reactorUid)!;
      const most = maxAllocation(user);
      const free = Math.floor(spareRate(state, reactor) / allocationStep + 1e-9) * allocationStep;
      // A thruster short of its upkeep does nothing.
      const given = "upkeep" in user && free < most ? 0 : Math.min(most, free);
      if (given > 0) state = set(state, uid, given);
    }
  }
  return state;
}

/** A starting ship that has bought one shield and one thruster, under each priority. */
function allocations(): string[] {
  const { startingModules, startingFuel } = defaultRun;
  const lines = [
    "Allocation: every starting loadout with a Deflector screen and Vector jets bought",
    "",
    `| Enemy | ${priorities.map(({ name }) => name).join(" | ")} | Gap |`,
    `| --- | ${priorities.map(() => "---").join(" | ")} | --- |`,
  ];
  let widest = 0;
  for (const enemy of enemies.filter(({ challenge }) => challenge < 3)) {
    const byHull = startingShips.map(() => priorities.map(() => [] as number[]));
    const results = priorities.map(({ order, timed, boost }, priority) => {
      const lost: number[] = [];
      const won: number[] = [];
      for (const design of startingShips) {
        for (const reactor of startingModules.reactors) {
          for (const weapon of startingModules.weapons) {
            for (const bay of startingModules.cargoBays) {
              let ship;
              try {
                ship = buildShip(design, [reactor, weapon, bay, deflectorScreen, vectorJets]);
              } catch {
                continue; // This ship's grid has no room for both.
              }
              for (let seed = 1; seed <= 40; seed++) {
                let state = prioritise(createBattle(ship, enemy, seed, { fuel: startingFuel, ammo: 0 }), order);
                if (boost) {
                  for (const kind of order) for (const user of state[kind]) {
                    state = applyBattleAction(state, { type: "allocate", uid: user.uid, energyPerSecond: maxAllocation(user) });
                  }
                }
                let defending = false;
                while (!state.outcome && state.step < limit) {
                  if (timed) {
                    const incoming = state.enemy.weapons.some(w => (w.cooldownSteps - w.charge) * stepSeconds <= 1);
                    if (incoming !== defending) state = prioritise(state, incoming ? ["devices", "weapons", "shields"] : order);
                    defending = incoming;
                  }
                  state = stepBattle(state).state;
                }
                byHull[startingShips.indexOf(design)]![priority]!.push(ship.hull - state.hull);
                lost.push(ship.hull - state.hull);
                won.push(state.outcome === "won" ? 1 : 0);
              }
            }
          }
        }
      }
      return { lost: mean(lost), won: mean(won) };
    });
    const losses = results.map(({ lost }) => lost);
    const gap = Math.max(...losses) - Math.min(...losses);
    widest = Math.max(widest, gap);
    const cells = results.map(({ lost, won }) => `${lost.toFixed(1)} lost, ${Math.round(100 * won)}% won`);
    lines.push(`| ${enemy.name} | ${cells.join(" | ")} | ${gap.toFixed(1)} |`);
    byHull.forEach((sets, i) => {
      const row = sets.map(set => set.length ? mean(set).toFixed(1) : "no fit");
      lines.push(`| ↳ ${startingShips[i]!.name} | ${row.join(" | ")} | |`);
    });
  }
  lines.push("", `Allocation target, a gap of 2 hull or more in at least one fight: ${widest >= 2 ? "met" : "missed"}.`, "");
  return lines;
}

const slugCannon = portWeapons.find(({ id }) => id === "slug-cannon")!;

/** An elite against a starting ship, then with what a player might have bought by then. */
function elites(): string[] {
  const { startingModules, startingFuel } = defaultRun;
  const kits = [
    { name: "One starting weapon", extra: [] },
    { name: "Plus a Slug cannon", extra: [slugCannon] },
    { name: "Plus a Slug cannon and a Deflector screen", extra: [slugCannon, deflectorScreen] },
  ];
  const lines = ["Elites: every starting loadout where the extra modules fit, with 20 ammo aboard", ""];
  for (const enemy of [...enemies.filter(({ challenge }) => challenge >= 3), dreadnought]) {
    lines.push(`| ${enemy.name} | Loadouts | Won | Seconds | Hull lost in wins |`, "| --- | --- | --- | --- | --- |");
    for (const { name, extra } of kits) {
      const won: number[] = [];
      const seconds: number[] = [];
      const lost: number[] = [];
      let loadouts = 0;
      for (const design of startingShips) {
        for (const reactor of startingModules.reactors) {
          for (const weapon of startingModules.weapons) {
            for (const bay of startingModules.cargoBays) {
              let ship;
              try {
                ship = buildShip(design, [reactor, weapon, bay, ...extra]);
              } catch {
                continue;
              }
              loadouts++;
              for (let seed = 1; seed <= 40; seed++) {
                const ammo = extra.length > 0 ? 20 : 0;
                let state = createBattle(ship, enemy, seed, { fuel: startingFuel - ammo, ammo });
                while (!state.outcome && state.step < limit) state = stepBattle(state).state;
                won.push(state.outcome === "won" ? 1 : 0);
                seconds.push(state.step * stepSeconds);
                if (state.outcome === "won") lost.push(ship.hull - state.hull);
              }
            }
          }
        }
      }
      const hull = lost.length > 0 ? `${mean(lost).toFixed(1)} (${range(lost)})` : "none won";
      lines.push(`| ${name} | ${loadouts} | ${Math.round(100 * mean(won))}% | ${mean(seconds).toFixed(1)} | ${hull} |`);
    }
    lines.push("");
  }
  return lines;
}

export function report(): string {
  const lines: string[] = [];
  for (const enemy of [...enemies.filter(({ challenge }) => challenge < 3), scrapperTender]) {
    const all = fights(enemy);
    lines.push(`${enemy.name} (challenge ${enemy.challenge}), ${all.length} battles`, "");
    lines.push("| Weapon | Won | Seconds | Hull lost | Fuel burnt |", "| --- | --- | --- | --- | --- |");
    const weapons = defaultRun.startingModules.weapons.map((weapon) => weapon.name);
    for (const name of [...weapons, "All"]) {
      const some = all.filter((fight) => name === "All" || fight.weapon === name);
      const seconds = some.map((fight) => fight.seconds);
      const hull = some.map((fight) => fight.hullLost);
      const fuel = some.map((fight) => fight.fuel);
      lines.push(
        `| ${name} | ${Math.round(100 * mean(some.map((fight) => (fight.won ? 1 : 0))))}% | ` +
          `${mean(seconds).toFixed(1)} (${range(seconds)}) | ${mean(hull).toFixed(1)} (${range(hull)}) | ` +
          `${mean(fuel).toFixed(1)} (${range(fuel)}) |`,
      );
    }
    // Act 1's ratings are the levels. The targets are in docs/content/enemies.md.
    const hullLost = mean(all.map((fight) => fight.hullLost));
    const [low, high] = enemy.challenge === 1 ? [3, 6] : [8, 12];
    const verdict = hullLost >= low && hullLost <= high ? "met" : "missed";
    lines.push("", `Level ${enemy.challenge} target, ${low} to ${high} hull lost on average: ${verdict}.`);
    if (enemy.challenge === 1) {
      const seconds = mean(all.map((fight) => fight.seconds));
      lines.push(`Level 1 target, 15 to 25 seconds on average: ${seconds >= 15 && seconds <= 25 ? "met" : "missed"}.`);
    }
    lines.push("");
  }
  return [...lines, ...elites(), ...allocations()].join("\n");
}
