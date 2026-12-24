import { defaultRun } from "../content/run";
import { cellsOf, upgradedModule, type Effect, type Module, type WeaponTrait } from "../game/ship";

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
  ...defaultRun.startingModules.reactors,
  ...defaultRun.startingModules.weapons,
  ...defaultRun.startingModules.cargoBays,
  ...defaultRun.port.modules,
];

/** Bars share one scale per stat: the best upgraded module in the game fills it. */
const scales = new Map<string, number>();
for (const module of everyModule) {
  for (const { label, value } of rawStats(upgradedModule(module))) {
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
    case "cargoBay":
      return [{ label: "Capacity", value: module.capacity, text: `${module.capacity}` }, cells];
    case "thrusters":
    case "utility":
      return [cells];
  }
}

/** What a module does that bars can't show. */
export function moduleNotes(module: Module): string {
  const notes = "effects" in module ? (module.effects ?? []).map(describeEffect) : [];
  if (module.type === "weapon" && module.trait) notes.push(describeTrait(module.trait));
  return notes.join(". ");
}

export function describeEffect(effect: Effect): string {
  const signed = (amount: number) => (amount > 0 ? `+${amount}` : `${amount}`);
  switch (effect.kind) {
    case "maxHull":
      return `${signed(effect.amount)} maximum hull`;
    case "cargo":
      return `${signed(effect.amount)} cargo space`;
    case "jumpCost":
      return `${signed(effect.amount)} fuel per jump`;
    case "fuelPerJump":
      return `Gathers ${effect.amount} fuel after each jump`;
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
  }
}

function describeTrait(trait: WeaponTrait): string {
  switch (trait.kind) {
    case "extraShotAtFullEnergy":
      return "One extra shot when energy is full";
    case "bonusBelowHalfHull":
      return `+${trait.damage} damage below half enemy hull`;
    case "ramp":
      return `+${trait.step} damage per shot, up to ${trait.max}`;
  }
}
