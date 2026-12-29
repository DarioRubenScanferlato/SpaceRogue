import type { BattleState } from "./battle";
import type { RunConfig, RunState } from "./run";
import { cargoPerModuleCell, cargoRoom, cellsOf, type Module, type Weapon } from "./ship";

/** Enemy weapons have no deck geometry. Fit them into the player's standard
 * gun, shield and drone mounts. Keep the rolled gun's stats, never its live charge. */
function recoverable(config: RunConfig, battle: BattleState): Module[] {
  const { enemy } = battle;
  const modules: Module[] = [];
  const gunMount = config.startingModules.weapons[0];
  const port = config.port.modules.find(m => m.type === "dronePort" && m.action.kind === "strike");
  for (const [i, gun] of enemy.weapons.entries()) {
    const id = `salvaged-${enemy.id}-${i}-${gun.name}-${gun.shots}-${gun.damage}-${gun.cooldownSeconds}`;
    if (gun.launch) {
      if (port?.type === "dronePort" && (gun.droneHull || gun.units)) {
        modules.push({ ...port, id, name: gun.name + " port", launchEnergy: gun.launch.seconds,
          action: { kind: "strike", seconds: gun.cooldownSeconds, damage: gun.damage } });
      }
      continue;
    }
    const { name, damage, shots, cooldownSeconds, overheat, piercing, slow, stun, brownout, vulnerableSeconds, weakSeconds } = gun;
    const weapon: Weapon = {
      type: "weapon", id, name, shape: gunMount.shape, price: gunMount.price,
      damage, shots, cooldownSeconds, overheat, piercing, slow, stun, brownout, vulnerableSeconds, weakSeconds,
      // Enemy guns draw one energy per second from their reactor.
      energyPerShot: cooldownSeconds, ammoPerShot: 0,
    };
    modules.push(weapon);
  }
  const screen = config.port.modules.find(m => m.type === "shield");
  if (screen?.type === "shield" && enemy.shields) {
    modules.push({ ...screen, ...enemy.shields, energyPerPoint: enemy.shields.restoreSeconds, id: "salvaged-screen-" + enemy.id, name: enemy.name + " shield" });
  }
  return modules;
}

export function interviewOptions(config: RunConfig, run: RunState) {
  const { stage } = run;
  const carried = run.consumables ?? [];
  const index = carried.findIndex(c => c.id === "exit-interview");
  if (stage.name !== "battle" || index < 0 || stage.battle.outcome || stage.marked) return [];
  if (run.map[run.currentNodeId]?.kind === "boss" && !config.laterActs?.[(run.act ?? 1) - 1]) return [];
  const { ship, battle } = stage;
  const credits = battle.baseCredits;
  const room = cargoRoom(ship, { ...run, fuel: battle.fuel, ammo: battle.ammo, droneUnits: battle.droneUnits,
    consumables: carried.filter((_, i) => i !== index) }, "other");
  return recoverable(config, battle).map(module => {
    const size = cellsOf(module.shape).length * cargoPerModuleCell;
    return { module, size, room, credits, fits: size <= room };
  });
}
