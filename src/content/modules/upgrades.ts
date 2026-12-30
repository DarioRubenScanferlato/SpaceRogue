import type { CargoBay, Effect, Job, Module, Reactor, Shield, Thrusters, Utility, Weapon } from "../../game/ship";

// Each entry gives both complete changes from stock. Identity, sell price and footprint never change.
type Form<T extends Module> = Pick<T, "name"> & Partial<Omit<T, "type" | "id" | "shape" | "price" | "rank">>;
type Forms<T extends Module> = Record<string, readonly [Form<T>, Form<T>]>;

const core = (name: string, energyPerSecond: number, energyCap: number, startingEnergy: number, secondsPerFuel: number) =>
  ({ name, energyPerSecond, energyCap, startingEnergy, secondsPerFuel });
const reactors: Forms<Reactor> = {
  "overdrive-core": [core("Hot core", 6, 17, 10, 10), core("Redline core", 7, 20, 12, 11)],
  "fission-core": [core("Split core", 3.5, 14, 4, 11), core("Chain core", 4, 16, 7, 12)],
  "lean-burner": [core("Lean cycle", 3.5, 11, 3, 22), core("Closed cycle", 4, 14, 5, 28)],
  "surge-core": [core("Surge bank", 3.5, 20, 12, 8), core("Storm bank", 4, 24, 21, 9)],
  "twin-loop-core": [core("Cross loop", 5.5, 18, 12, 10), core("Triple loop", 6.5, 24, 18, 12)],
  "breeder-core": [core("Seed pile", 4, 16, 9, 26), core("Bloom pile", 5, 20, 14, 32)],
  "blast-core": [core("Blast furnace", 7, 16, 9, 7), core("Star furnace", 8.5, 21, 14, 10)],
  "deep-well-core": [core("Deep vault", 4, 36, 32, 10), core("Abyss vault", 5, 48, 48, 11)],
};

// A faster cycle also changes energy per volley. Keep sustained draw at or below stock.
const gun = (name: string, cooldownSeconds: number, energyPerShot: number, extra: Partial<Weapon> = {}) =>
  ({ name, cooldownSeconds, energyPerShot, ...extra });
const weapons: Forms<Weapon> = {
  "plasma-spark": [gun("Spark coil", 3.6, 9), gun("Arc spark", 3.2, 8, { damage: 5 })],
  "plasma-lance": [gun("Long lance", 9, 18, { damage: 13 }), gun("Sun lance", 10, 20, { damage: 16 })],
  "plasma-scatter": [gun("Wide scatter", 6, 16, { shots: 5 }), gun("Storm scatter", 5.7, 15, { shots: 6 })],
  "plasma-scorcher": [gun("Hot scorcher", 6, 12, { overheat: 3 }), gun("Furnace scorcher", 6, 12, { damage: 6 })],
  "pulse-laser": [gun("Rapid pulse", 2.6, 5.2), gun("Pulse train", 2.2, 4.4)],
  "ion-cannon": [gun("Ion slug", 5, 10, { damage: 6 }), gun("Ion burst", 4.9, 9.8, { damage: 7 })],
  "rail-driver": [gun("Long rail", 7.7, 15.4, { damage: 9 }), gun("Coil driver", 7.5, 15, { damage: 11 })],
  "ember-needle": [gun("Ember dart", 3.4, 6.8), gun("Cinder dart", 3, 4.5)],
  "split-beam": [gun("Split pulse", 3.3, 6.6), gun("Prism beam", 2.9, 4.35)],
  "twin-pulse": [gun("Paired pulse", 2.6, 6.5), gun("Duplex pulse", 2, 4)],
  "slug-cannon": [
    gun("Heavy slug", 3.6, 0, { trait: { kind: "bonusBelowHalfHull", damage: 6 } }),
    gun("Executioner", 3.4, 0, { damage: 7, trait: { kind: "bonusBelowHalfHull", damage: 8 } }),
  ],
  "flechette-rack": [gun("Fan rack", 3.4, 0), gun("Hail rack", 3.4, 0, { shots: 5 })],
  "disruptor": [
    gun("Disruptor arc", 2.6, 5.2, { trait: { kind: "breaker", pauseSeconds: 7 } }),
    gun("Null arc", 2.2, 4.4, { trait: { kind: "breaker", pauseSeconds: 10 } }),
  ],
  "needle-laser": [gun("Fine needle", 1.3, 1.3), gun("Needle stream", 1.2, 0.6)],
  "siege-lance": [gun("Siege pike", 8.5, 17, { damage: 16 }), gun("Hull splitter", 8, 16, { damage: 18 })],
  "plasma-thrower": [gun("Plasma jet", 2.6, 5.2), gun("Plasma wash", 2.3, 4.6)],
  "spike-driver": [gun("Spike punch", 3.3, 0), gun("Spike press", 2.9, 0)],
  "ward-hammer": [
    gun("Ward maul", 3, 4.5, { damage: 3, trait: { kind: "bonusPerShieldPoint", max: 8 } }),
    gun("Ward ram", 2.7, 4.05, { damage: 4, trait: { kind: "bonusPerShieldPoint", max: 10 } }),
  ],
  "flash-boiler": [
    gun("Flash kettle", 4.6, 9.2, { trait: { kind: "bonusPerOverheat", damage: 3, max: 9 } }),
    gun("Flash furnace", 4.2, 6.3, { damage: 3, trait: { kind: "bonusPerOverheat", damage: 4, max: 12 } }),
  ],
  "cascade-beam": [
    gun("Cascade ray", 2.9, 5.8, { trait: { kind: "ramp", step: 1, max: 8 } }),
    gun("Avalanche ray", 2.6, 3.9, { trait: { kind: "ramp", step: 1, max: 10 } }),
  ],
  "tar-launcher": [
    gun("Tar spray", 3.4, 0, { slow: { seconds: 7, target: "random" } }),
    gun("Tar flood", 3, 0, { slow: { seconds: 7, target: "all" } }),
  ],
  "leech-beam": [
    gun("Leech ray", 7.5, 7.5, { brownout: { reduction: 1, seconds: 7 } }),
    gun("Grid parasite", 7.1, 7.1, { brownout: { reduction: 1, seconds: 9 } }),
  ],
  "arc-net": [
    gun("Arc snare", 6, 9, { stun: { seconds: 3, target: "random" } }),
    gun("Arc web", 5, 7.5, { stun: { seconds: 3.5, target: "random" } }),
  ],
  "painter-laser": [
    gun("Marker ray", 2, 2, { vulnerableSeconds: 9 }),
    gun("Tracer array", 2, 2, { vulnerableSeconds: 12, shots: 2 }),
  ],
};

const screen = (name: string, capacity: number, restoreSeconds: number, energyPerPoint: number, extra: Partial<Shield> = {}) =>
  ({ name, capacity, restoreSeconds, energyPerPoint, ...extra });
const shields: Forms<Shield> = {
  "deflector-screen": [screen("Deflector fan", 3, 1.5, 1.5), screen("Deflector dome", 4, 1, 1)],
  "heavy-screen": [screen("Heavy wall", 8, 1.2, 1.2), screen("Citadel", 11, 1, 1)],
  "flicker-screen": [screen("Flicker mesh", 3, 0.9, 0.9), screen("Strobe mesh", 4, 0.7, 0.7)],
  "pip-screen": [screen("Quick pip", 1, 1, 0.5), screen("Pip chain", 1, 0.7, 0.35, { mirror: 1 })],
  "bastion-lattice": [screen("Linked wall", 3, 1.4, 1.4, { perOtherShield: 2 }), screen("Bastion ring", 4, 1.2, 1.2, { perOtherShield: 3 })],
  "idle-charge-screen": [screen("Idle buffer", 5, 1.1, 0), screen("Idle reservoir", 7, 0.9, 0)],
  "fuel-fed-barrier": [screen("Fuel shroud", 5, 1.5, 0), screen("Fuel curtain", 7, 1, 0)],
  "ablative-shell": [{ name: "Layered shell", capacity: 6 }, { name: "Sacrificial hull", capacity: 10 }],
  "emergency-bubble": [
    { name: "Rescue bubble", emergency: { points: 7, energy: 4 } },
    { name: "Lifeboat field", emergency: { points: 12, energy: 2 } },
  ],
  "mirror-veil": [screen("Mirror mesh", 3, 2, 2, { mirror: 2 }), screen("Mirror hall", 4, 1.8, 1.8, { mirror: 4 })],
  "siphon-screen": [screen("Siphon veil", 4, 1.2, 1.2, { siphon: 2 }), screen("Siphon well", 6, 1.1, 1.1, { siphon: 3 })],
  "hardened-screen": [screen("Hardened wall", 5, 1.2, 1.2), screen("Carbide wall", 7, 1.1, 1.1)],
  "damper-screen": [screen("Damper mesh", 3, 1.5, 1.5), screen("Quiet field", 5, 1.2, 1.2)],
  "flywheel-barrier": [
    { name: "Momentum ring", capacity: 5, restores: { kind: "volley", minCooldown: 5, points: 2, decaySeconds: 4 } },
    { name: "Inertia bank", capacity: 6, restores: { kind: "volley", minCooldown: 5, points: 3, decaySeconds: 4 } },
  ],
  "surge-lattice": [
    screen("Surge mesh", 5, 1.8, 0.9, { overclock: { restoreSeconds: 1.5, energyPerPoint: 3, hullEvery: 4 } }),
    screen("Surge dome", 7, 1.2, 0.6, { overclock: { restoreSeconds: 1, energyPerPoint: 2, hullEvery: 5 } }),
  ],
};

const bay = (name: string, capacity: number, ...effects: Effect[]) => ({ name, capacity, effects });
const bays: Forms<CargoBay> = {
  "cargo-pod": [bay("Foldout pod", 65), bay("Nested pod", 90)],
  "cargo-hold": [bay("Stacked hold", 75), bay("Vault hold", 105)],
  "cargo-rack": [bay("Double rack", 90), bay("Gantry rack", 125)],
  "side-pod": [bay("Side basket", 40), bay("Side silo", 60)],
  "bulk-hold": [bay("Bulk vault", 120), bay("Bulk depot", 165)],
  "armoured-hold": [bay("Plated hold", 80, { kind: "maxHull", amount: 10 }), bay("Bunker hold", 100, { kind: "maxHull", amount: 18 })],
  "compressed-hold": [bay("Balanced hold", 70), bay("Light hold", 90, { kind: "jumpCost", amount: -1 })],
  "trade-hold": [bay("Broker hold", 75, { kind: "tradePrice", amount: 2 }), bay("Exchange hold", 95, { kind: "tradePrice", amount: 3 })],
  "fuel-bladder": [bay("Fuel drum", 65, { kind: "fuelBurn", secondsFactor: 1.15 }), bay("Fuel silo", 95, { kind: "fuelBurn", secondsFactor: 1.35 })],
  "ammo-magazine": [
    { name: "Quick feeder", capacity: 45, feed: { ammo: 6, cooldownFactor: 0.8 } },
    { name: "Belt feeder", capacity: 65, feed: { ammo: 3, cooldownFactor: 0.65 } },
  ],
};

const jets = (name: string, evasion: number, extra: Partial<Thrusters> = {}) => ({ name, evasion, ...extra });
const drives: Forms<Thrusters> = {
  "vector-jets": [jets("Vector pair", 0.36, { upkeep: 0.5 }), jets("Vector fan", 0.48, { upkeep: 0.5 })],
  "combat-thrusters": [jets("Combat vanes", 0.5, { upkeep: 1 }), jets("Combat swivel", 0.6, { upkeep: 0.5 })],
  "afterburner": [
    jets("Long burn", 0.55, { onFuel: { seconds: 15, repeats: false } }),
    jets("Full burn", 0.6, { onFuel: { seconds: 22, repeats: false } }),
  ],
  "fuel-injected-thrusters": [
    jets("Mist jets", 0.42, { onFuel: { seconds: 12, repeats: true } }),
    jets("Vapour jets", 0.54, { onFuel: { seconds: 18, repeats: true } }),
  ],
  "feint-jets": [jets("Feint drive", 0.22, { feint: 3 }), jets("Riposte drive", 0.27, { feint: 4 })],
  "micro-jets": [
    jets("Micro array", 0.12, { perSmallModule: { evasion: 0.12, max: 0.36 } }),
    jets("Micro swarm", 0.16, { perSmallModule: { evasion: 0.16, max: 0.48 }, upkeep: 0.5 }),
  ],
  "drift-fins": [jets("Drift wings", 0.2), jets("Drift sails", 0.28)],
  "escape-burner": [jets("Exit jets", 0.22, { escapeSeconds: 11, upkeep: 1.5 }), jets("Slip drive", 0.32, { escapeSeconds: 7, upkeep: 1 })],
};

const passive = (name: string, ...effects: Effect[]) => ({ name, effects });
const active = (name: string, job: Job, ...effects: Effect[]) => ({ name, job, effects });
const utilities: Forms<Utility> = {
  "hull-bracing": [passive("Rib cage", { kind: "maxHull", amount: 11 }), passive("Truss shell", { kind: "maxHull", amount: 19 })],
  "capacitor-bank": [
    passive("Hot bank", { kind: "energyCap", amount: 12 }, { kind: "startingEnergy", amount: 8 }),
    passive("Flash bank", { kind: "energyCap", amount: 20 }, { kind: "startingEnergy", amount: 18 }),
  ],
  "fuel-recycler": [
    passive("Fuel scrubber", { kind: "fuelBurn", secondsFactor: 2 }, { kind: "jumpCost", amount: -1 }),
    passive("Fuel condenser", { kind: "fuelBurn", secondsFactor: 3 }, { kind: "jumpCost", amount: -2 }),
  ],
  "shield-amplifier": [
    passive("Field bank", { kind: "shieldCapacity", amount: 2 }, { kind: "shieldRate", factor: 0.75 }),
    passive("Field relay", { kind: "shieldCapacity", amount: 4 }, { kind: "shieldRate", factor: 0.4 }),
  ],
  "keel-frame": [
    passive("Keel spine", { kind: "largeHull", cells: 3, amount: 4, max: 18 }),
    passive("Keel web", { kind: "largeHull", cells: 2, amount: 4, max: 30 }),
  ],
  "salvage-arm": [passive("Scrap claw", { kind: "salvage", credits: 9, fuel: 4 }), passive("Strip crane", { kind: "salvage", credits: 16, fuel: 7 })],
  "kindling-injector": [passive("Oil injector", { kind: "overheatStacks", amount: 1, interval: 0.9 }),
    passive("Torch injector", { kind: "overheatStacks", amount: 1, interval: 0.8 })],
  "rhythm-counter": [passive("Backbeat", { kind: "rhythm", every: 3, damage: 5 }), passive("Downbeat", { kind: "rhythm", every: 2, damage: 5 })],
  "emergency-vent": [
    passive("Reserve vent", { kind: "vent", fuel: 2 }, { kind: "maxHull", amount: 2 }),
    passive("Rescue vent", { kind: "vent", fuel: 1 }, { kind: "maxHull", amount: 5 }),
  ],
  "targeting-array": [active("Target lock", { kind: "targeting", damage: 2, upkeep: 1.5 }), active("Fire control", { kind: "targeting", damage: 3, upkeep: 1 })],
  "damage-control": [
    active("Heat sink", { kind: "damageControl", upkeep: 0.5 }, { kind: "maxHull", amount: 2 }),
    active("Heat armour", { kind: "damageControl", upkeep: 0.5 }, { kind: "maxHull", amount: 4 }),
  ],
  "repair-gantry": [active("Repair dock", { kind: "repair", seconds: 5, energy: 5, limit: 7 }), active("Repair yard", { kind: "repair", seconds: 3, energy: 3, limit: 12 })],
  "ammo-fabricator": [active("Ammo mill", { kind: "ammo", seconds: 4, energy: 4 }), active("Ammo press", { kind: "ammo", seconds: 2, energy: 2 })],
  "opportunist-targeter": [
    passive("Ambush scope", { kind: "hampered", damage: 4 }, { kind: "startingEnergy", amount: 3 }),
    passive("Predator scope", { kind: "hampered", damage: 7 }, { kind: "startingEnergy", amount: 7 }),
  ],
};

const forms = { weapon: weapons, reactor: reactors, shield: shields, cargoBay: bays, thrusters: drives, utility: utilities };

// Exit Interview preserves generated stats. Scale the captured cycle without changing its effects.
function recovered(module: Weapon | Shield, rank: 1 | 2): Module {
  const name = (rank === 1 ? "Tuned " : "Refined ") + module.name;
  const cycle = (seconds: number) => Math.max(0.1, Math.round(seconds * (rank === 1 ? 8 : 6)) / 10);
  if (module.type === "weapon") {
    const cooldownSeconds = cycle(module.cooldownSeconds);
    return { ...module, name, rank, cooldownSeconds, energyPerShot: cooldownSeconds };
  }
  const restoreSeconds = cycle(module.restoreSeconds);
  return { ...module, name, rank, capacity: module.capacity + 2 * rank, restoreSeconds, energyPerPoint: restoreSeconds };
}

export function formAt(module: Module, rank: 1 | 2): Module {
  if (module.type === "dronePort" || module.type === "booster") return module;
  if (module.id.startsWith("salvaged-") && (module.type === "weapon" || module.type === "shield")) return recovered(module, rank);
  const form = forms[module.type][module.id]?.[rank - 1];
  return form ? { ...module, ...form, rank } as Module : module;
}
