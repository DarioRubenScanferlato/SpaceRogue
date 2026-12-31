import { releaseMinimum } from "../game/battle";
import { runConfig } from "./runConfig";
import { graftRepair, cellsOf, baseModule, type Effect, type Job, type Module, type WeaponTrait } from "../game/ship";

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
  for (let upgrades = 0; upgrades <= runConfig.port.maxUpgrades; upgrades++) {
    for (const { label, value } of rawStats(baseModule({ uid: 0, module, upgrades }))) {
      scales.set(label, Math.max(value, scales.get(label) ?? 0));
    }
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
        { label: "Energy/s", value: module.energyPerSecond, text: module.hurtEnergyPerSecond
          ? `${module.energyPerSecond}, ${module.hurtEnergyPerSecond} hurt` : `${module.energyPerSecond}` },
        { label: "Energy cap", value: module.energyCap, text: `${module.energyCap}` },
        { label: "Start energy", value: module.startingEnergy, text: `${module.startingEnergy}` },
        { label: "Fuel economy", value: module.secondsPerFuel, text: `${module.secondsPerFuel} s/fuel` },
        cells,
      ];
    case "weapon": {
      const perSecond = (amount: number) => Math.round((amount / module.cooldownSeconds) * 100) / 100;
      // An Echo barrel has no damage of its own to show.
      if (module.echo) return [
        { label: "Cooldown", value: module.cooldownSeconds, text: `${module.cooldownSeconds} s`, isCost: true },
        { label: "Energy used/s", value: perSecond(module.energyPerShot), text: `${perSecond(module.energyPerShot)}`, isCost: true },
        cells,
      ];
      // A ramping weapon shows its first and best numbers, with the bar at its best.
      const ramp = module.trait?.kind === "ramp" ? module.trait : undefined;
      // An upgrade raises the first hit, and the ramp's limit stays where it is.
      const best = ramp ? Math.max(ramp.max, module.damage) : module.damage;
      const damage = perSecond(best * module.shots + (module.firstHit ?? 0));
      const range = (first: number, last: number) => (ramp ? `${first} to ${last}` : `${last}`);
      const ammoRate = perSecond(module.ammoPerShot * (1 - 1 / (module.freeEvery ?? Infinity)));
      const use: Omit<Stat, "max"> =
        module.ammoPerShot > 0
          ? { label: "Ammo/s", value: ammoRate, text: `${ammoRate}`, isCost: true }
          : { label: "Energy used/s", value: perSecond(module.energyPerShot), text: `${perSecond(module.energyPerShot)}`, isCost: true };
      return [
        { label: "Damage/s", value: damage, text: range(perSecond(module.damage * module.shots + (module.firstHit ?? 0)), damage) },
        {
          label: "Damage/hit",
          value: best + (module.firstHit ?? 0),
          text: module.firstHit ? `${module.damage + module.firstHit} first${module.shots > 1 ? " / " + module.damage + " rest" : ""}` : module.shots > 1 ? `${module.damage} x ${module.shots}` : range(module.damage, best),
        },
        { label: "Cooldown", value: module.cooldownSeconds, text: `${module.cooldownSeconds} s`, isCost: true },
        use,
        cells,
      ];
    }
    case "shield": {
      const energyRate = module.restores ? 0 : module.energyPerPoint / module.restoreSeconds;
      return [
        { label: "Shield cap", value: module.capacity, text: module.emergency ? "Triggered" : `${module.capacity} point${module.capacity === 1 ? "" : "s"}` },
        {
          label: "Time / point",
          value: module.restoreSeconds,
          text: typeof module.restores === "object" ? "on volley" : module.restores === "never" ? "never" : `${module.restoreSeconds} s`,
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
            { label: module.vanes ? "Base evasion" : "Evasion", value: module.evasion, text: `${Math.round(module.evasion * 100)}%` },
            ...(module.upkeep === undefined
              ? []
              : [{ label: "Energy used/s", value: module.upkeep, text: `${module.upkeep}`, isCost: true }]),
            cells,
          ];
    case "booster":
    case "dronePort":
    case "utility":
      return [cells];
  }
}

/** What a module does that bars can't show. */
/** What an event has done to this weapon on your ship (T297). */
export function gunMarks(module: Module): string[] {
  if (module.type !== "weapon") return [];
  return [
    ...(module.vowed ? ["Your one gun: 60% more damage, and it stays fitted"] : []),
    ...(module.graft === "splinter" ? ["Splinter graft: half damage to every other ship and drone"] : []),
    ...(module.graft === "leech" ? [`Leech graft: a kill repairs ${graftRepair} hull`] : []),
    ...(module.graft === "spark" ? ["Spark graft: starts each fight charged"] : []),
    ...(module.loan !== undefined ? [`On loan: pay ${module.loan} credits at a shop, or lose it at the station`] : []),
  ];
}

export function moduleNotes(module: Module): string {
  if (module.type === "booster") {
    const b = module.boost;
    switch (b.kind) {
      case "spacer": return `Adjacent shields gain ${b.capacity} capacity. Fill the extra space during battle.`;
      case "fuse": return `Adjacent rechargeable shields gain ${b.progress * 100}% charge on their first break each fight.`;
      case "vanes": return `+${b.evasion * 100}% evasion for each active adjacent thruster. +${b.limit * 100}% per ship at most.`;
      case "braid": return `Adjacent guns save ${b.gun} energy per volley and shields save ${b.shield} per point. Minimum cost 0.5. Energy only.`;
      case "coil": return `Adjacent thrusters save ${b.discount} energy/s (min 0.5). With one powered, dodges charge adjacent shields ${b.progress * 100}%. ${b.seconds} second cooldown.`;
      case "punch": return `Adjacent guns deal +${b.damage} on the first shot of each volley. A miss spends the bonus.`;
      case "governor": return `Adjacent guns at ${b.threshold}s or more fire ${b.seconds}s sooner. Faster guns start ${b.start * 100}% charged.`;
      case "salvage": return "Every 3rd shot of an adjacent ammo weapon doesn't require ammo. Each gun counts separately.";
      case "siege": return `Adjacent guns at ${b.threshold}s or more gain +${b.damage} first-shot damage. Touch their reactor too for −${b.discount} energy per volley.`;
    }
  }
  const notes = "effects" in module ? (module.effects ?? []).map(describeEffect) : [];
  if (module.type === "weapon" && module.echo) {
    notes.push("Repeats the last volley another gun fired, and pays its ammo. Waits, charged, until there is one. Damage boosts beside it do nothing");
  }
  notes.push(...gunMarks(module));
  if (module.type === "weapon" && module.slow) {
    const { target, seconds } = module.slow;
    const who = target === "all" ? "all enemy modules" : target === "random" ? "one random enemy module" : target.name;
    notes.push(`Slow halves charge gained by ${who} for ${seconds}s. Hits add time.`);
  }
  if (module.type === "weapon" && module.vulnerableSeconds) {
    notes.push(`Vulnerable raises weapon and drone hits on the enemy by 25% for ${module.vulnerableSeconds}s. Hits add time.`);
  }
  if (module.type === "reactor" && module.hullDamageSeconds) {
    notes.push(`Costs 1 hull every ${module.hullDamageSeconds}s of generation. Pauses when idle.`);
  }
  if (module.type === "shield" && typeof module.restores === "object") {
    const { points, minCooldown, decaySeconds } = module.restores;
    notes.push(`Starts empty. +${points} after each volley with a base cooldown of ${minCooldown}s or more. Loses 1 every ${decaySeconds}s.`);
  } else if (module.type === "shield" && module.restores !== "never") {
    notes.push(module.energyPerPoint
      ? `Starts empty. ${module.energyPerPoint} energy per point. Less power slows charging`
      : "Starts empty");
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
  if (module.type === "weapon" && module.leech) notes.push(`Each shot that damages a hull repairs ${module.leech} of yours`);
  if (module.type === "weapon" && module.loneFactor) notes.push("Double damage while it is the only weapon on the deck");
  if (module.type === "weapon" && module.exhaust) notes.push(`Touching a thruster, each shot adds ${module.exhaust} Overheat`);
  if (module.type === "weapon" && module.grows) notes.push("Each enemy ship it kills adds 1 damage and 1s of cooldown for the run");
  if (module.type === "reactor" && module.hurtEnergyPerSecond) {
    notes.push(`Makes ${module.hurtEnergyPerSecond} energy/s while your hull is below half`);
  }
  if (module.type === "shield" && module.bounce) notes.push(`Each shot it stops costs the attacker ${module.bounce} hull`);
  if (module.type === "reactor" && module.perWeapon) notes.push(`+${module.perWeapon} energy/s for each weapon it touches`);
  if (module.type === "cargoBay") {
    for (const effect of module.effects ?? []) if (effect.kind === "hopper") notes.push(describeEffect(effect));
  }
  if (module.type === "dronePort") {
    const { action, launchEnergy, upkeep } = module;
    const job = action.kind === "shield" ? "Restores 1 missing shield point" :
      action.kind === "strike" ? (action.overheat ? `Applies ${action.overheat} Overheat to unshielded hull` :
        `Deals ${action.damage}${action.piercing ? " piercing" : ""} damage`) :
      action.kind === "guard" ? "Blocks the next shot" : `Restores 1 hull (max ${action.limit})`;
    notes.push(`${job} every ${action.seconds}s. Launch: 1 drone unit and ${launchEnergy} energy. Upkeep: ${upkeep}/s.`);
  }
  if (module.type === "utility" && module.job) notes.push(describeJob(module.job));
  if (module.id === "shipwright-crate") notes.push("Dead weight. Keep it on the deck: at the act’s station it unfolds into 3 new cells");
  if (module.type === "weapon" && module.second) {
    const { name, shots, damage, firstHit } = module.second;
    notes.push(`Then ${name}: ${shots} × ${damage}${firstHit ? ` + ${firstHit}` : ""} damage on the same charge`);
    const extra = moduleNotes(module.second);
    if (extra) notes.push(extra);
  }
  if (module.type === "weapon" && module.release) {
    const scales = module.release === "shots" ? "Shots scale" : module.overheat ? "Damage and Overheat scale" : "Damage scales";
    notes.push(`Stores up to ${module.energyPerShot} energy and fires when you press Release, from ${releaseMinimum} energy. ${scales} with the store. Keeps its store without power`);
  }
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
  if (module.type === "shield" && module.restores === "never") notes.push(module.emergency ? "Starts empty" : "Starts full. No recharge");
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
  if (module.type === "shield" && !notes.length) notes.push("Shield points absorb damage before it reaches the hull");
  return notes.join(". ");
}

export function describeEffect(effect: Effect): string {
  const signed = (amount: number) => (amount > 0 ? `+${amount}` : `${amount}`);
  switch (effect.kind) {
    case "tuning": return effect.output
      ? `First reactor +${effect.output}/s · all burn fuel ${Math.round((1 / effect.fuelFactor - 1) * 100)}% faster`
      : `First reactor ${effect.capacity} storage · this run`;
    case "deadMan": return "Once a run, a killing hit leaves you at 1 hull with your weapons charged";
    case "scar": return `The first time each fight your hull drops below half: +${effect.maxHull} maximum hull for the run, and repair ${effect.repair}`;
    case "overflow": return `While storage is full the reactor keeps burning, and every ${effect.per} spare energy deals ${effect.damage} damage`;
    case "chain": return `Destroying a ship or drone adds ${effect.fraction === 0.5 ? "half" : `${effect.fraction * 100}% of`} a charge to all your weapons`;
    case "maxHull":
      return `${signed(effect.amount)} maximum hull`;
    case "jumper":
      return `When a weapon beside it fires, every other weapon beside it gains ${effect.seconds}s of charge`;
    case "evasion": return `+${Math.round(effect.amount * 100)}% evasion, with nothing to power`;
    case "crit": return `${Math.round(effect.chance * 100)}% chance a weapon shot deals ×${effect.factor} damage`;
    case "fuelHeat": return `Each fuel burnt in a fight adds ${effect.stacks} Overheat to the enemy`;
    case "creditRepair": return `Every ${effect.per} credits gained repair 1 hull`;
    case "auxCoil": return `First reactor +${effect.output}/s and +${effect.start} starting energy`;
    case "reactive": return `Each enemy hit on the hull gives ${effect.points} shield, up to ${effect.cap}`;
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
    case "gel": return `Every ${effect.every} Overheat hits add 1 stack. Heat weapons cost +${effect.energy} energy`;
    case "harmonizer": return `Shields recharge 50% faster. −${effect.penalty} total energy/s`;
    case "focus": return `Energy shots strip +${effect.bonus} shield. +${effect.energy} energy per volley`;
    case "microCharge": return `One-cell modules gain ${effect.rate} free charge/s`;
    case "trace": return `Timed debuffs last ${Math.round((effect.factor - 1) * 100)}% longer. −${effect.penalty} starting energy`;
    case "charts": return `Vulnerable increases damage by ${Math.round((effect.factor - 1) * 100)}%`;
    case "paste": return `After a win repair ${effect.hull} hull for ${effect.cost} credits if damaged and affordable`;
    case "bond": return `Non-boss win: +${effect.clean} credits if undamaged, +${effect.damaged} otherwise. One per ship`;
    case "breech": return `Every fourth ammo volley costs 1 less ammo, even across fights. One per ship`;
    case "cleanShop": return `Leave a map shop without buying or selling: +${effect.credits} credits. One per ship`;
    case "manifest": return `Hover shops up to ${effect.steps} jumps away to see their stock. One per ship`;
    case "recycle": return `+1 scrap per ${effect.damage} hull damage across fights if it fits. One per ship`;
    case "fuelChit": return `On reaching a map shop: +${effect.credits} credits per jump since the last shop. One per ship`;
    case "clamps": return `After a win: +${effect.units} units of loot goods, or 1 scrap if none. One per ship`;
    case "reclaim": return `Every ${effect.seconds}s convert 1 Overheat into 1 stored energy if it fits. One per ship`;
    case "ballast": return `+1 starting energy per ${effect.units} cargo used, up to +${effect.cap}. One per ship`;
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
    case "shieldRate": return `Shield charge time and cost −${Math.round((1 - effect.factor) * 100)}%`;
    case "shieldCapacity":
      return `Each shield holds ${signed(effect.amount)}`;
    case "largeHull":
      return `+${effect.amount} maximum hull for each module of ${effect.cells} cells or more, at most +${effect.max}`;
    case "salvage":
      return `After a win: +${effect.credits} credits and +${effect.fuel} fuel`;
    case "overheatStacks":
      return `Overheat shots add ${signed(effect.amount)} stack` + (effect.interval ? `, ${Math.round(100 * (1 - effect.interval))}% shorter cycles at the same power` : "");
    case "vent":
      return `Once a fight, at a third of your hull: full energy, for ${effect.fuel} fuel`;
    case "tradePrice":
      return `Shops pay ${effect.amount} more for each unit of trade goods bought elsewhere`;
    case "hampered":
      return `Weapon shots deal +${effect.damage} to an enemy with Slow, Stun or Brownout`;
    case "hopper": return `Every fourth ammo volley costs no ammo`;
    case "dynamo": return `Each dodge puts ${effect.energy} energy into the emptiest reactor. One per ship`;
    case "counterclaim": return `Hull you lose to enemy shots, the enemy loses too. One per ship`;
    case "pads": return `First shot to reach your hull each fight spends 1 ${effect.good.name} to block ${effect.block}. One per ship`;
    case "rhythm":
      return `Every ${effect.every === 2 ? "second" : effect.every === 3 ? "third" : `${effect.every}th`} shot of each weapon deals +${effect.damage} damage`;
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

export function statChange(current: number, next = current) {
  return {
    base: Math.min(current, next),
    difference: Math.abs(next - current),
    arrow: next < current ? "↓" : next > current ? "↑" : "",
  };
}

/** Use fitted values, including the effects of adjacent modules. */
export function upgradePreview(current: Module, next: Module): string {
  const before = rawStats(current);
  const changes: string[] = [];
  for (const stat of rawStats(next)) {
    const old = before.find(s => s.label === stat.label)?.text;
    if (stat.text !== old) changes.push(`${stat.label}  ${old ?? "—"} → ${stat.text}`);
  }
  if (current.type === "weapon" && next.type === "weapon") {
    if (current.energyPerShot !== next.energyPerShot) changes.push(`Energy/volley  ${current.energyPerShot} → ${next.energyPerShot}`);
    if (current.ammoPerShot !== next.ammoPerShot) changes.push(`Ammo/volley  ${current.ammoPerShot} → ${next.ammoPerShot}`);
  }
  const now = moduleNotes(current), then = moduleNotes(next);
  if (now !== then) {
    if (now) changes.push("Now   " + now);
    if (then) changes.push("Next   " + then);
  }
  return changes.join("\n");
}
