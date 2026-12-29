import { betaRun } from "../../src/content/run";
import { createBattle, stepBattle, stepSeconds, type Enemy } from "../../src/game/battle";
import { buildShip, maxHull, type Ship } from "../../src/game/ship";

const loadouts: Record<string, string[]> = {
  "slow-burn-gel": ["ember-needle"],
  "field-harmonizer": ["needle-laser", "deflector-screen"],
  "focusing-lens": ["pulse-laser"],
  "micro-capacitors": ["needle-laser", "needle-laser"],
  "cold-trace": ["arc-net", "pulse-laser"],
  "weak-point-charts": ["painter-laser", "rail-driver"],
  "heat-reclamator": ["ion-cannon"],
  "ballast-capacitors": ["pulse-laser", "deflector-screen"],
};

function fight(ship: Ship, enemy: Enemy, seed: number) {
  let battle = createBattle(ship, enemy, seed, { fuel: 35, ammo: 0 });
  let energy = 0;
  while (!battle.outcome && battle.step < 180 / stepSeconds) {
    battle = stepBattle(battle).state;
    energy += battle.reactors[0]!.energy;
  }
  return { won: battle.outcome === "won", step: battle.step, hull: battle.hull, energy, fuel: battle.fuel };
}

export function combatModReport() {
  const { port, startingModules, enemies } = betaRun;
  const stock = [...port.modules, ...startingModules.weapons, ...startingModules.reactors, ...startingModules.cargoBays];
  const lines = [
    "Paired combat mods, 10 seeds per Act 1 enemy. Fission core, Cargo hold, 35 fuel, automatic power, 180s limit.",
    "Changed includes time, hull, fuel or cumulative stored energy. Does not value the purchase or cargo cost.",
    "| Mod | Guns and shields | Fights | Changed | Wins without | Wins with |",
    "| --- | --- | ---: | ---: | ---: | ---: |",
  ];
  for (const [id, ids] of Object.entries(loadouts)) {
    const item = port.items.find(i => i.id === id)!;
    const modules = ["fission-core", "cargo-hold", ...ids].map(key => stock.find(m => m.id === key)!);
    const base = buildShip({ name: "Test", id: "test", description: "", maxHull: 22, grid: Array(6).fill("########") }, modules);
    const equipped = { ...base, items: [{ uid: base.nextUid, item }] };
    equipped.hull = maxHull(equipped);
    let before = 0, after = 0, changed = 0;
    for (const enemy of enemies) for (let seed = 1; seed <= 10; seed++) {
      const a = fight(base, enemy, seed), b = fight(equipped, enemy, seed);
      before += Number(a.won);
      after += Number(b.won);
      if (a.step !== b.step || a.hull !== b.hull || a.fuel !== b.fuel || Math.abs(a.energy - b.energy) > 0.001) changed++;
    }
    lines.push(`| ${item.name} | ${ids.join(", ")} | ${10 * enemies.length} | ${changed} | ${before} | ${after} |`);
  }
  return lines.join("\n");
}
