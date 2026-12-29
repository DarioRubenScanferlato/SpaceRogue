import { betaRun } from "../../src/content/run";
import { createBattle, stepBattle, stepSeconds } from "../../src/game/battle";
import { buildShip, cellsOf } from "../../src/game/ship";
import { generateEnemy } from "../../src/game/variants";

export function shieldReport() {
  const { port, startingModules, enemies } = betaRun;
  const stock = [...port.modules, ...startingModules.weapons, ...startingModules.reactors, ...startingModules.cargoBays];
  const find = (id: string) => stock.find(m => m.id === id)!;
  const alternatives = ["needle-laser", "disruptor", "vector-jets", "combat-thrusters", "repair-gantry", "targeting-array"];
  const cases = enemies.flatMap(enemy => Array.from({ length: 10 }, (_, i) =>
    ({ enemy: generateEnemy(enemy, i + 1), seed: i + 1 })));
  const lines = [`Per cell: ${cases.length} fights. Win % / mean hull lost / fuel used (all starts).`];
  for (const guns of [["pulse-laser"], ["ion-cannon"], ["ion-cannon", "rail-driver"]]) {
    lines.push("", guns.map(id => find(id).name).join(" + "), "",
      "| Addition | Cells | Fission | Twin-loop | Overdrive |", "| --- | ---: | ---: | ---: | ---: |");
    const additions = guns[0] === "pulse-laser"
      ? [...stock.filter(m => m.type === "shield"), ...alternatives.map(find)]
      : ["deflector-screen", "heavy-screen", "flywheel-barrier"].map(find);
    for (const extra of [undefined, ...additions]) {
      const row = [extra?.name ?? "None", extra ? cellsOf(extra.shape).length : 0];
      for (const reactor of ["fission-core", "twin-loop-core", "overdrive-core"]) {
        const modules = [find(reactor), find("cargo-hold"), ...guns.map(find)];
        if (extra) modules.push(extra);
        const ship = buildShip({ name: "Trial", id: "trial", description: "", maxHull: 22, grid: Array(6).fill("########") }, modules);
        let wins = 0, lost = 0, fuel = 0;
        for (const { enemy, seed } of cases) {
          let b = createBattle(ship, enemy, seed, { fuel: 35, ammo: 0 }, true);
          while (!b.outcome && b.step < 180 / stepSeconds) b = stepBattle(b).state;
          wins += Number(b.outcome === "won");
          fuel += 35 - b.fuel;
          lost += ship.hull - Math.max(0, b.hull);
        }
        row.push(`${100 * wins / cases.length}% / ${(lost / cases.length).toFixed(2)} / ${(fuel / cases.length).toFixed(2)}`);
      }
      lines.push("| " + row.join(" | ") + " |");
    }
  }
  return lines.join("\n");
}
