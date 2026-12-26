import { runConfig } from "./runConfig";
import { cellsOf, baseModule, type Effect, type Job, type Module, type WeaponTrait } from "../game/ship";

export interface Stat {
  label: string;
  value: number;
  /** The value that fills the bar. */
  max: number;
  text: string;
  /** More is worse, so the bar is drawn in the cost colour. */
  isCost?: boolean;
}

const everyModule: Module[] = [
  ...runConfig.startingModules.reactors,
  ...runConfig.startingModules.weapons,
  ...runConfig.startingModules.cargoBays,
  ...runConfig.port.modules,
];

/** Bars share one scale per stat: the best upgraded module in the game fills it. */
const scales = new Map<string, number>();
for (const module of everyModule) {
  for (const { label, value } of rawStats(baseModule({ uid: 0, module, upgrades: runConfig.port.maxUpgrades }))) {
    scales.set(label, Math.max(value, scales.get(label) ?? 0));
  }
}

export function moduleStats(module: Module): Stat[] {
  return rawStats(module).map((stat) => ({ ...stat, max: scales.get(stat.label) ?? stat.value }));
}

function rawStats(module: Module): Omit<Stat, "max">[] {
  const size = cellsOf(module.shape).length;
  const cells = { label: "Grid cells", value: size, text: `${size}`, isCost: true };
  switch (module.type) {
    case "reactor":
      return [
        { label: "Energy/s", value: module.energyPerSecond, text: `${module.energyPerSecond}` },
        { label: "Energy cap", value: module.energyCap, text: `${module.energyCap}` },
        { label: "Start energy", value: module.startingEnergy, text: `${module.startingEnergy}` },
        { label: "Fuel economy", value: module.secondsPerFuel, text: `${module.secondsPerFuel} s/fuel` },
        cells,
      ];
    case "weapon": {
      const perSecond = (amount: number) => Math.round((amount / module.cooldownSeconds) * 100) / 100;
      // A ramping weapon shows its first and best numbers, with the bar at its best.
      const ramp = module.trait?.kind === "ramp" ? module.trait : undefined;
      // An upgrade raises the first hit, and the ramp's limit stays where it is.
      const best = ramp ? Math.max(ramp.max, module.damage) : module.damage;
      const damage = perSecond(best * module.shots);
      const range = (first: number, last: number) => (ramp ? `${first} to ${last}` : `${last}`);
      const use: Omit<Stat, "max"> =
        module.ammoPerShot > 0
          ? { label: "Ammo/s", value: perSecond(module.ammoPerShot), text: `${perSecond(module.ammoPerShot)}`, isCost: true }
          : { label: "Energy used/s", value: perSecond(module.energyPerShot), text: `${perSecond(module.energyPerShot)}`, isCost: true };
      return [
        { label: "Damage/s", value: damage, text: range(perSecond(module.damage * module.shots), damage) },
        {
          label: "Damage/hit",
          value: best,
          text: module.shots > 1 ? `${module.damage} x ${module.shots}` : range(module.damage, best),
        },
        { label: "Cooldown", value: module.cooldownSeconds, text: `${module.cooldownSeconds} s`, isCost: true },
        use,
        cells,
      ];
    }
    case "shield": {
      const energyRate = module.restores ? 0 : module.energyPerPoint / module.restoreSeconds;
      return [
        { label: "Shield points", value: module.capacity, text: `${module.capacity}` },
        {
          label: "Restore",
          value: module.restoreSeconds,
          text: module.restores === "never" ? "never" : `${module.restoreSeconds} s a point`,
          isCost: true,
        },
        {
          label: "Energy used/s",
          value: energyRate,
          text: `${Math.round(energyRate * 100) / 100}`,
          isCost: true,
        },
        cells,
      ];
    }
    case "cargoBay":
      return [{ label: "Capacity", value: module.capacity, text: `${module.capacity}` }, cells];
    case "thrusters":
      return module.evasion === undefined
        ? [cells]
        : [
            { label: "Evasion", value: module.evasion, text: `${Math.round(module.evasion * 100)}%` },
            ...(module.upkeep === undefined
              ? []
              : [{ label: "Energy used/s", value: module.upkeep, text: `${module.upkeep}`, isCost: true }]),
            cells,
          ];
    case "dronePort":
    case "utility":
      return [cells];
  }
}

/** What a module does that bars can't show. */
export function moduleNotes(module: Module): string {
  const notes = "effects" in module ? (module.effects ?? []).map(describeEffect) : [];
  if (module.type === "weapon" && module.slow) {
    const { target, seconds } = module.slow;
    const who = target === "all" ? "all enemy modules" : target === "random" ? "one random enemy module" : target.name;
    notes.push(`Slow halves charge gained by ${who} for ${seconds}s. Hits add time.`);
  }
  if (module.type === "weapon" && module.vulnerableSeconds) {
    notes.push(`Vulnerable raises weapon and drone hits on the enemy by 25% for ${module.vulnerableSeconds}s. Hits add time.`);
  }
  if (module.type === "shield" && module.overclock) {
    const { restoreSeconds, energyPerPoint, hullEvery } = module.overclock;
    notes.push(`Overclock, switched in battle: 1 point every ${restoreSeconds}s for ${energyPerPoint} energy. Every ${hullEvery === 3 ? "third" : `${hullEvery}th`} point costs 1 hull`);
  }
  if (module.type === "shield" && module.weakens) {
    notes.push(`When it absorbs damage, the attacker is Weak (25% less damage) for ${module.weakens}s. Hits add time`);
  }
  if (module.type === "weapon" && module.weakSeconds) {
    notes.push(`Weak cuts enemy weapon and drone damage by 25% for ${module.weakSeconds}s. Hits add time.`);
  }
  if (module.type === "weapon" && module.stun) {
    const { target, seconds } = module.stun;
    const who = target === "all" ? "all enemy modules" : target === "random" ? "one random enemy module" : target.name;
    notes.push(`Stun stops ${who} for ${seconds}s. Hits add time.`);
  }
  if (module.type === "weapon" && module.brownout) {
    const { reduction, seconds } = module.brownout;
    notes.push(`Brownout cuts enemy reactor output by ${reduction}/s for ${seconds}s. Hits stack independently.`);
  }
  if (module.type === "weapon" && module.trait) notes.push(describeTrait(module.trait));
  if (module.type === "dronePort") {
    const { action, launchEnergy, upkeep } = module;
    const job = action.kind === "strike" ? `Deals ${action.damage} damage` :
      action.kind === "guard" ? "Blocks the next shot" : `Restores 1 hull (max ${action.limit})`;
    notes.push(`${job} every ${action.seconds}s. Launch: 1 drone unit and ${launchEnergy} energy. Upkeep: ${upkeep}/s.`);
  }
  if (module.type === "utility" && module.job) notes.push(describeJob(module.job));
  if (module.type === "weapon" && module.overheat) notes.push(`Each shot adds ${module.overheat} Overheat`);
  if (module.type === "weapon" && module.piercing) notes.push("Goes through shields");
  if (module.type === "thrusters" && module.escapeSeconds) {
    notes.push(`Escape after ${module.escapeSeconds}s powered. Keep damage and forfeit rewards. Unavailable at bosses.`);
  }
  if (module.type === "thrusters" && module.upkeep === undefined) notes.push("Needs no energy");
  if (module.type === "thrusters" && module.onFuel) {
    const { seconds, repeats } = module.onFuel;
    notes.push(repeats ? `Burns 1 fuel every ${seconds} s` : `Works for the first ${seconds} s of a fight, for 1 fuel`);
  }
  if (module.type === "thrusters" && module.feint) notes.push(`After an enemy misses, your next shot deals +${module.feint}`);
  if (module.type === "shield" && module.restores === "never") notes.push("Never restores in a fight");
  if (module.type === "shield" && module.restores === "onFuel") notes.push("Restores on fuel: 1 for every 2 points");
  if (module.type === "shield" && module.restores === "atStoreCap") notes.push("Restores only while energy is at the cap");
  if (module.type === "shield" && module.emergency) {
    const { points, energy } = module.emergency;
    notes.push(`Below half hull, once a fight: ${points} shield points for ${energy} energy`);
  }
  if (module.type === "thrusters" && module.perSmallModule) {
    const { evasion, max } = module.perSmallModule;
    notes.push(`${Math.round(evasion * 100)}% evasion for each one-cell module, at most ${Math.round(max * 100)}%`);
  }
  if (module.type === "shield" && module.perOtherShield) notes.push(`+${module.perOtherShield} cap for each other shield`);
  if (module.type === "shield" && module.mirror) notes.push(`A shot it stops whole costs the attacker ${module.mirror} hull`);
  if (module.type === "shield" && module.siphon) notes.push(`Each damage it stops adds ${module.siphon} energy`);
  if (module.type === "shield" && module.hardened) notes.push("Stops piercing shots. Breaker shots don't hurt it more");
  if (module.type === "cargoBay" && module.holds) notes.push(`Holds ${module.holds} only`);
  if (module.type === "cargoBay" && module.feed) {
    const shorter = Math.round((1 - module.feed.cooldownFactor) * 100);
    notes.push(`With ${module.feed.ammo} ammo aboard, ammo weapons have ${shorter}% shorter cooldowns`);
  }
  return notes.join(". ");
}

export function describeEffect(effect: Effect): string {
  const signed = (amount: number) => (amount > 0 ? `+${amount}` : `${amount}`);
  switch (effect.kind) {
    case "maxHull":
      return `${signed(effect.amount)} maximum hull`;
    case "scan":
      return `The map shows enemies and event odds up to ${effect.steps} jumps ahead`;
    case "cargo":
      return `${signed(effect.amount)} cargo space`;
    case "largeReactor":
      return `+${effect.amount} energy/s per reactor of ${effect.cells} or more cells`;
    case "plating":
      return `+${effect.amount} plating`;
    case "licence":
      return `+${effect.credits} credits per win, enemies get +${effect.hull} hull`;
    case "precharge":
      return "Weapons start charged, half starting energy (rounded down)";
    case "jumpCost":
      return `${signed(effect.amount)} fuel per jump`;
    case "energyCap":
      return `${signed(effect.amount)} energy cap`;
    case "startingEnergy":
      return `${signed(effect.amount)} energy at battle start`;
    case "fuelBurn":
      return `Reactor runs ${Math.round((effect.secondsFactor - 1) * 100)}% longer on fuel`;
    case "energyWeapons":
      return `Energy weapons: ${Math.round((1 - effect.cooldownFactor) * 100)}% shorter cooldown, +${effect.energyPerShot} energy a shot`;
    case "kineticWeapons":
      return `Ammo weapons: +${effect.damage} damage. Each ammo takes +${effect.ammoSize} cargo`;
    case "shieldCapacity":
      return `Each shield holds ${signed(effect.amount)}`;
    case "largeHull":
      return `+${effect.amount} maximum hull for each module of ${effect.cells} cells or more, at most +${effect.max}`;
    case "salvage":
      return `After a win: +${effect.credits} credits and +${effect.fuel} fuel`;
    case "overheatStacks":
      return `Overheat shots add ${signed(effect.amount)} stack`;
    case "vent":
      return `Once a fight, at a third of your hull: full energy, for ${effect.fuel} fuel`;
    case "tradePrice":
      return `Shops pay ${effect.amount} more for each unit of trade goods bought elsewhere`;
    case "hampered":
      return `Weapon shots deal +${effect.damage} to an enemy with Slow, Stun or Brownout`;
    case "rhythm":
      return `Every ${effect.every === 3 ? "third" : `${effect.every}th`} shot of each weapon deals +${effect.damage} damage`;
  }
}

function describeJob(job: Job): string {
  switch (job.kind) {
    case "targeting":
      return `Every weapon shot deals +${job.damage} damage, for ${job.upkeep} energy a second`;
    case "damageControl":
      return `Remove an extra Overheat stack each second, for ${job.upkeep} energy a second`;
    case "repair":
      return `Restores 1 hull every ${job.seconds} s for ${job.energy} energy, up to ${job.limit} a fight`;
    case "ammo":
      return `Makes 1 ammo every ${job.seconds} s for ${job.energy} energy, while there is room`;
  }
}

function describeTrait(trait: WeaponTrait): string {
  switch (trait.kind) {
    case "extraShotAtFullEnergy":
      return "One extra shot when energy is full";
    case "breaker":
      return `Double damage to shields. Emptying them stops them restoring for ${trait.pauseSeconds} s`;
    case "bonusPerShieldPoint":
      return `+1 damage for each shield point you hold, at most +${trait.max}`;
    case "bonusPerOverheat":
      return `+${trait.damage} damage for each Overheat stack on the enemy, at most +${trait.max}`;
    case "bonusNoShields":
      return `+${trait.damage} damage while the enemy has no shields`;
    case "bonusBelowHalfHull":
      return `+${trait.damage} damage below half enemy hull`;
    case "ramp":
      return `+${trait.step} damage per shot, up to ${trait.max}`;
  }
}
