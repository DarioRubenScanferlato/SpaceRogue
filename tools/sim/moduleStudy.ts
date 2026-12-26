import { defaultRun } from "../../src/content/run";
import { maxAllocation, powerUp } from "../../src/game/battle";
import { createRun } from "../../src/game/run";
import { firstPlacement, type Module, type Ship } from "../../src/game/ship";
import { measure } from "./upgrades";

/** The same automatic placement that a module purchase attempts before packing. */
export function install(ship: Ship, module: Module): Ship | undefined {
  const spot = firstPlacement(ship, module);
  if (!spot) return;
  const installed = [...ship.installed, { ...spot, uid: ship.nextUid, module, upgrades: 0 }];
  return { ...ship, installed, nextUid: ship.nextUid + 1 };
}

function overBudget(ship: Ship) {
  const { weapons, shields, devices, reactors } = powerUp(ship);
  const draw = [...weapons, ...shields, ...devices].reduce((n, m) => n + maxAllocation(m), 0);
  return draw > reactors.reduce((n, r) => n + r.energyPerSecond, 0);
}

export function moduleReport(seeds = 40) {
  const { port, enemies } = defaultRun;
  const stock = (id: string) => port.modules.find(m => m.id === id)!;
  const shield = stock("deflector-screen");
  const jets = stock("vector-jets");
  const targets = [
    { type: "weapon", label: "Starter gun", extra: undefined },
    { type: "reactor", label: "Reactor with screen", extra: shield },
    { type: "shield", label: shield.name, extra: shield },
    { type: "thrusters", label: jets.name, extra: jets },
    { type: "thrusters", label: jets.name + " powered", extra: jets, powered: true },
  ];
  const starts = Array.from({ length: seeds }, (_, i) => {
    const { stage } = createRun(defaultRun, i + 1);
    if (stage.name !== "pickShip") throw Error();
    return stage.offers.map(ship => ({ seed: i + 1, ship }));
  }).flat();
  const opponents = enemies.filter(e => e.challenge <= 2);
  const lines = [
    `Seeds 1–${seeds}, ${starts.length} offers, ${opponents.length} ordinary opponents. First upgrade ¢${port.prices.upgrade}.`,
    "",
    "| Upgrade | Alternative | Both fit / base fits | Over budget U / A | Fights | Wins base / U / A | Unchanged U / A | Hull per credit U / A | Seconds per credit U / A |",
    "| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |",
  ];
  for (const { type, label, extra, powered } of targets) {
    for (const alternative of [stock("needle-laser"), stock("slug-cannon")]) {
      let eligible = 0, paired = 0, fights = 0, wins = 0, joint = 0;
      const stats = [port.prices.upgrade, alternative.price].map(cost => ({
        cost, limited: 0, wins: 0, same: 0, hull: 0, seconds: 0,
      }));
      for (const { seed, ship } of starts) {
        const base = extra ? install(ship, extra) : ship;
        if (!base) continue;
        eligible++;
        const bought = install(base, alternative);
        if (!bought) continue;
        paired++;
        const upgraded = { ...base, installed: base.installed.map(m => m.module.type === type ? { ...m, upgrades: 1 } : m) };
        const options = [upgraded, bought];
        options.forEach((s, i) => { if (overBudget(s)) stats[i]!.limited++; });
        for (const enemy of opponents) {
          const before = measure(base, enemy, seed, powered);
          const results = options.map(s => measure(s, enemy, seed, powered));
          fights++;
          if (before.won) wins++;
          const allWon = before.won && results.every(r => r.won);
          if (allWon) joint++;
          results.forEach((r, i) => {
            const row = stats[i]!;
            if (r.won) row.wins++;
            if (r.hull === before.hull && r.seconds === before.seconds && r.won === before.won) row.same++;
            if (allWon) {
              row.hull += r.hull - before.hull;
              row.seconds += before.seconds - r.seconds;
            }
          });
        }
      }
      const pair = (key: "limited" | "wins" | "same") => stats.map(row => row[key]).join(" / ");
      const rate = (key: "hull" | "seconds") => stats.map(row => joint ? (row[key] / joint / row.cost).toFixed(3) : "—").join(" / ");
      lines.push(`| ${label} | ${alternative.name} ¢${alternative.price} | ${paired} / ${eligible} | ${pair("limited")} | ${fights} | ${wins} / ${pair("wins")} | ${pair("same")} | ${rate("hull")} | ${rate("seconds")} |`);
    }
  }
  return lines.join("\n");
}
