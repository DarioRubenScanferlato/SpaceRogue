import { betaRun } from "../../src/content/run";
import { createBattle, stepBattle, stepSeconds } from "../../src/game/battle";
import { buildShip, canUpgrade, maxHull, type Module } from "../../src/game/ship";
import { generateEnemy } from "../../src/game/variants";

const { startingModules, port, enemies } = betaRun;
const stock = [...startingModules.reactors, ...startingModules.weapons, ...startingModules.cargoBays, ...port.modules];
const get = (id: string) => stock.find(m => m.id === id)!;

// Keep the test module last. Give conditional upgrades a working partner at all three ranks.
function partners(m: Module): string[] {
  if (m.type === "reactor") return ["pulse-laser", "ion-cannon", "needle-laser", "cargo-hold"];
  const core = ["twin-loop-core"];
  if (m.type !== "cargoBay" || m.holds) core.push("cargo-hold");
  if (m.type === "weapon") {
    if (m.id === "ward-hammer") core.push("heavy-screen");
    if (m.id === "flash-boiler") core.push("plasma-thrower");
    if (m.slow || m.stun || m.brownout || m.vulnerableSeconds) core.push("pulse-laser");
    return core;
  }
  switch (m.id) {
    case "ammo-magazine": case "ammo-fabricator": return [...core, "slug-cannon"];
    case "flywheel-barrier": return [...core, "rail-driver"];
    case "kindling-injector": return [...core, "ember-needle"];
    case "opportunist-targeter": return [...core, "tar-launcher", "needle-laser"];
    case "micro-jets": return [...core, "needle-laser", "pip-screen"];
    case "bastion-lattice": case "shield-amplifier": return [...core, "pulse-laser", "pip-screen"];
    case "capacitor-bank": return ["fission-core", "cargo-hold", "pulse-laser", "ion-cannon"];
    default: return [...core, "pulse-laser"];
  }
}

export function evolutionReport(seeds = 10): string {
  const pool = [...enemies, ...betaRun.laterActs!.flatMap(act => act.enemies)];
  const cases = pool.flatMap(enemy => Array.from({ length: seeds }, (_, i) =>
    ({ enemy: generateEnemy(enemy, i + 1), seed: i + 1 })));
  const lines = [
    `Paired beta encounters per level: ${cases.length}. Gains in percentage points.`,
    "| Module | Partners | Base wins | I wins | II wins | Gain I | Gain II |",
    "| --- | --- | ---: | ---: | ---: | ---: | ---: |",
  ];
  for (const module of stock.filter(canUpgrade)) {
    const support = partners(module).map(get);
    const ship = buildShip({ name: "Trial", id: "trial", description: "", maxHull: 22, grid: Array(6).fill("########") }, [...support, module]);
    const wins = [0, 1, 2].map(upgrades => {
      ship.installed.at(-1)!.upgrades = upgrades;
      let won = 0;
      for (const { enemy, seed } of cases) {
        // Vary damage upon arrival, preserving the same missing hull after refitting.
        ship.hull = maxHull(ship) - ((seed * 7) % 16);
        const ammo = module.id === "ammo-fabricator" ? 3 : 15;
        let battle = createBattle(ship, enemy, seed, { fuel: 20, ammo }, true);
        while (!battle.outcome && battle.step < 180 / stepSeconds) battle = stepBattle(battle).state;
        won += Number(battle.outcome === "won");
      }
      return won;
    });
    const delta = (n: number) => Number((100 * (wins[n]! - wins[n - 1]!) / cases.length).toFixed(3));
    lines.push("| " + [module.name, support.map(m => m.name).join(", "), ...wins, delta(1), delta(2)].join(" | ") + " |");
  }
  return lines.join("\n");
}
