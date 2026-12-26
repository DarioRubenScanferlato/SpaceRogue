import { startingShips } from "../../src/content/ships";
import { defaultRun } from "../../src/content/run";
import { applyBattleAction, createBattle, stepBattle, stepSeconds, type Enemy } from "../../src/game/battle";
import { buildShip, type Ship } from "../../src/game/ship";

export function measure(ship: Ship, enemy: Enemy, seed: number, runJets = false) {
  let battle = createBattle(ship, enemy, seed, { fuel: defaultRun.startingFuel, ammo: 5 });
  if (runJets) {
    const jets = battle.devices.find(d => d.evasion > 0)!;
    battle = applyBattleAction(battle, { type: "allocate", uid: jets.uid, energyPerSecond: jets.upkeep });
  }
  while (!battle.outcome && battle.step < 600 / stepSeconds) battle = stepBattle(battle).state;
  if (!battle.outcome) throw Error(`Unfinished fight against ${enemy.name} on seed ${seed}`);
  return { won: battle.outcome === "won", hull: battle.hull, seconds: battle.step * stepSeconds };
}

/** Pair each purchase with the same seed, enemy, power policy and starting gun. */
export function upgradeReport(seeds = 40): string {
  const { startingModules, port, enemies } = defaultRun;
  const design = startingShips.find(ship => ship.id === "hauler")!;
  const slug = port.modules.find(module => module.id === "slug-cannon")!;
  const opponents = enemies.filter(enemy => enemy.challenge <= 2);
  const lines = [
    `Hauler, ${startingModules.reactors[0].name}, ${startingModules.cargoBays[0].name}, 5 ammo, default power. Seeds 1–${seeds} per ordinary Act 1 opponent.`,
    "Each purchase is compared against the unupgraded starter alone. Equal supplies, no discounts. Time and hull savings average only fights won by both ships.",
    "",
    "| Starter | Purchase | Credits | Pairs | Wins before → after | Joint wins | Hull saved / credit | Seconds saved / credit | Unchanged fights |",
    "| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |",
  ];
  for (const weapon of startingModules.weapons) {
    const modules = [startingModules.reactors[0], weapon, startingModules.cargoBays[0]];
    const base = buildShip(design, modules);
    const upgraded = { ...base, installed: base.installed.map(m => m.module.id === weapon.id ? { ...m, upgrades: 1 } : m) };
    const second = buildShip(design, [...modules, slug]);
    const pairs = opponents.flatMap(enemy => Array.from({ length: seeds }, (_, i) =>
      ({ enemy, seed: i + 1, before: measure(base, enemy, i + 1) })));
    for (const [label, cost, ship] of [["Upgrade", port.prices.upgrade, upgraded], [slug.name, slug.price, second]] as const) {
      let wins = 0, afterWins = 0, joint = 0, hull = 0, time = 0, same = 0;
      for (const { enemy, seed, before } of pairs) {
        const after = measure(ship, enemy, seed);
        if (before.won) wins++;
        if (after.won) afterWins++;
        if (before.won === after.won && before.hull === after.hull && before.seconds === after.seconds) same++;
        if (before.won && after.won) {
          joint++;
          hull += after.hull - before.hull;
          time += before.seconds - after.seconds;
        }
      }
      const rate = (total: number) => joint ? (total / joint / cost).toFixed(3) : "—";
      lines.push(`| ${weapon.name} | ${label} | ${cost} | ${pairs.length} | ${wins} → ${afterWins} | ${joint} | ${rate(hull)} | ${rate(time)} | ${same} |`);
    }
  }
  return lines.join("\n");
}
