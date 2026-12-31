import { cellsOf, coveredCells, maxHull, moduleOnShip, type Ship } from "../game/ship";
import { colors } from "./theme";

/** Direct volley damage is distinct from sustained damage and delayed Overheat. */
export function shipComparison(ship: Ship) {
  const modules = ship.installed.map(owned => moduleOnShip(ship, owned));
  const weapon = modules.find(module => module.type === "weapon")!;
  const reactor = modules.find(module => module.type === "reactor")!;
  const bay = modules.find(module => module.type === "cargoBay")!;
  const heat = weapon.overheat ? ` + ${weapon.overheat} Overheat` : "";
  const free = cellsOf(ship.design.grid).length - ship.installed.flatMap(coveredCells).length;
  return {
    stats: [
      { label: "Hull", value: maxHull(ship), color: colors.hull },
      { label: "Volley damage", value: weapon.damage * weapon.shots, color: colors.cost },
      { label: "Energy / fuel", value: reactor.energyPerSecond * reactor.secondsPerFuel, color: colors.upgrade },
      { label: "Free cells", value: free, color: colors.goods },
    ],
    equipment: [
      [weapon.name, `${weapon.echo ? "Repeats a volley" : `${weapon.shots} × ${weapon.damage}`}${heat} every ${weapon.cooldownSeconds}s`],
      [reactor.name, `${reactor.energyPerSecond}/s   •   ${reactor.startingEnergy}/${reactor.energyCap} stored`],
      [bay.name, `${bay.capacity} cargo`],
    ],
  };
}
