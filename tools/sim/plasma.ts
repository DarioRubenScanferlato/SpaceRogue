import { startingWeapons, portWeapons, betaWeapons, plasmaSpark } from "../../src/content/modules/weapons";
import { betaRun } from "../../src/content/run";
import { createBattle, stepSeconds } from "../../src/game/battle";
import { buildShip, type Weapon } from "../../src/game/ship";
import { generateEnemy } from "../../src/game/variants";
import { fightOut } from "./release";

const hull = { id: "bench", name: "Bench", description: "", maxHull: 30, grid: ["######", "######", "######"] };

/**
 * One gun at a time on the same hull, reactor and enemies, at the default power (D58). The Plasma pilot
 * releases a full store, or early when that finishes an unshielded ship.
 */
export function plasmaReport(seeds = 40) {
  const reactor = betaRun.startingModules.reactors[0]!;
  const bay = betaRun.startingModules.cargoBays[0]!;
  const ordinary = betaRun.enemies.filter(e => e.challenge < betaRun.eliteRating!);
  const tough = [...betaRun.enemies.filter(e => e.challenge === betaRun.eliteRating), betaRun.boss];
  const measure = (gun: Weapon, foes: typeof ordinary) => {
    let fights = 0, wins = 0, hullLost = 0, seconds = 0, fuel = 0;
    for (const base of foes) for (let seed = 1; seed <= seeds; seed++) {
      const ship = buildShip(hull, [reactor, bay, gun]);
      const enemy = base === betaRun.boss ? base : generateEnemy(base, seed);
      const start = createBattle(ship, enemy, seed, { fuel: 35, ammo: 20, droneUnits: 0 } as never, true);
      const end = fightOut(start, 180 / stepSeconds);
      fights++;
      if (end.outcome === "won") { wins++; seconds += end.step * stepSeconds; }
      hullLost += ship.hull - Math.max(0, end.hull);
      fuel += 35 - end.fuel;
    }
    return `${(100 * wins / fights).toFixed(0)}% | ${(hullLost / fights).toFixed(1)} | ${wins ? (seconds / wins).toFixed(0) : "—"} | ${(fuel / fights).toFixed(1)}`;
  };
  const table = (title: string, guns: readonly Weapon[]) => [
    `### ${title}`, "",
    "| Gun | Cells | Ordinary wins | Hull lost | Win s | Fuel | Elite and boss wins | Hull lost | Win s | Fuel |",
    "| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |",
    ...guns.map(gun => `| ${gun.name} | ${gun.shape.join("").split("#").length - 1} | ${measure(gun, ordinary)} | ${measure(gun, tough)} |`),
  ].join("\n");
  return [
    table("Starting guns", [...startingWeapons, plasmaSpark]),
    table("Shop guns", [...portWeapons, ...betaWeapons]),
  ].join("\n\n");
}
