import type { EnemyBuild, FleetFrame } from "./variants";
import type { Faction, FactionRule } from "./factions";
import type { NonEmpty } from "./run";
import { Rejected } from "./rejected";
import { Rng } from "./rng";
import { allyDraw, type AllyState } from "./ally";
import { adjacent, graftRepair, baseModule, ammoSize, cargoUsed, cellsOf, cargoRoom, droneUnitSize, type Consumable, effectsOf, maxHull, moduleOnShip, type ModuleEffect, type Weapon, type DronePort, type Brownout, type Hold, type Ship, type WeaponTrait, type Shield, type Thrusters } from "./ship";

/** Combat advances in steps of this length, whatever the frame rate. */
export const stepSeconds = 0.1;
/** The player sets each weapon's energy in steps of this much a second. */
export const allocationStep = 0.5;
/** Fractions of energy add up with rounding error. */
const epsilon = 1e-9;

/** What a shot does besides damage. */
export interface ShotTraits {
  brownout?: Brownout;
  slow?: ModuleEffect;
  stun?: ModuleEffect;
  vulnerableSeconds?: number;
  /** How long the ship it hits deals 25% less. */
  weakSeconds?: number;
  /** Overheat stacks it adds. */
  overheat?: number;
  /** It skips shields. */
  piercing?: boolean;
  /** It deals double damage to shield points. */
  breaker?: boolean;
}

export interface EnemyWeapon extends ShotTraits {
  antiDrone?: boolean;
  /** It charged before the fight's power runs: it needs none, so a blackout can't slow it. */
  precharged?: boolean;
  /** Instead of firing, restore this much hull to a damaged ally (T200). */
  mends?: number;
  /** A Strike port charges a launch before its first volley and after a loss. */
  launch?: { seconds: number; units: number; deployed?: boolean; reserve?: boolean; charge?: number };
  name: string;
  damage: number;
  shots: number;
  cooldownSeconds: number;
  /** A second volley follows this many seconds after the first. */
  followUpSeconds?: number;
  /** The weapon exposes its ship after the last volley. */
  openingSeconds?: number;
  drain?: number;
  selfHeat?: number;
}

/** Enemy guns share one reactor and need no cargo. */
export interface Enemy {
  id: string;
  name: string;
  /** From 1, the weakest, to 10, the hardest of act 3. Act 1 uses 1 to 3. */
  challenge: number;
  hull: number;
  /** How its ship looks, facing left: # is hull, W a weapon, . nothing. */
  drawing: readonly string[];
  weapons: readonly EnemyWeapon[];
  /** At half hull, abandon shields and replace the main battery. */
  overdrive?: EnemyWeapon & { note: string };
  shields?: { capacity: number; restoreSeconds: number };
  /**
   * Both ships lose half their output for a while (T81). The dark ends as the named gun fires. Below half
   * hull it starts as the gun fires instead, and takes the enemy's shields down with it.
   */
  blackout?: { weapon: string; seconds: number; note: string };
  /** Taken off each shot that reaches the hull. */
  plating?: number;
  /** Chance that a shot misses it. */
  evasion?: number;
  /** Overheat does this many times its damage to it. */
  overheatFactor?: number;
  /** How one weapon changes once its hull first falls below half. */
  belowHalf?: { weapon: string; cooldownSeconds?: number; shots?: number };
  /** What the player is told about the two above. */
  note?: string;
  /** Seeded variations of this enemy. One is drawn for each encounter. */
  builds?: NonEmpty<EnemyBuild>;
  /** Which of them this is. */
  build?: string;
  frame?: FleetFrame;
  /** Set on a map encounter whose ship flies for one (T273). */
  faction?: Faction;
  rewards: {
    credits: number;
    fuel: number;
    ammo?: number;
    goods?: Hold["goods"];
    /** Modules or items to pick one of, or none, drawn from what the shops sell. */
    offer?: { kind: "module" | "item"; choices: number; chance?: number; ids?: readonly string[] };
  };
}

interface Heat {
  heat: number;
  heatWait: number;
  vulnerableLeft?: number;
  weakLeft?: number;
}

interface Output {
  energyPerSecond: number;
  brownouts?: { reduction: number; left: number }[];
}

/** Active reductions never consume stored energy or reverse generation. */
export function outputRate(reactor: Output, afterSteps = 0): number {
  let rate = reactor.energyPerSecond;
  for (const effect of reactor.brownouts ?? []) if (effect.left > afterSteps) rate -= effect.reduction;
  return Math.max(0, rate);
}

function limitOutput(reactor: Output, effect: Brownout): void {
  reactor.brownouts = [...(reactor.brownouts ?? []), { reduction: effect.reduction, left: steps(effect.seconds) }];
}

function tickOutput(reactor: Output): void {
  if (!reactor.brownouts) return;
  reactor.brownouts = reactor.brownouts.flatMap(({ reduction, left }) => left > 1 ? [{ reduction, left: left - 1 }] : []);
  if (!reactor.brownouts.length) delete reactor.brownouts;
}

export interface BattleReactor extends Output {
  uid: number;
  name: string;
  energyCap: number;
  energy: number;
  /** The energy one unit of fuel is worth. */
  energyPerFuel: number;
  /** Energy still to come out of the unit already burning. */
  fuelLeft: number;
  wear?: { every: number; remaining: number };
  /** Extra output while the hull is below half, and whether it is on. */
  surge?: { bonus: number; on: boolean };
}

/** A module the player gives energy to. */
interface ModuleStatus {
  slowLeft?: number;
  /** Steps during which it stops: it keeps its charge, draws nothing and does nothing. */
  stunLeft?: number;
}

export interface Powered extends ModuleStatus {
  uid: number;
  name: string;
  /** The reactor that powers it. */
  reactorUid: number;
  /** Energy a second the player gives it. */
  allocation: number;
}

/** A powered module that builds up a charge and then does something. */
export interface Charging extends Powered {
  freeRate?: number;
  /** Steps a full charge takes when fully powered. */
  cooldownSteps: number;
  /** Energy a full charge takes. */
  energyPerShot: number;
  /** Energy stored towards the next shot, or steps charged for a weapon that needs none. */
  charge: number;
}

export interface BattleWeapon extends Charging, ShotTraits {
  release?: "damage" | "shots";
  leech?: number;
  /** Released and due to fire on the next step. */
  releasing?: boolean;
  baseCooldownSeconds: number;
  firstHit?: number;
  freeEvery?: number;
  volleys?: number;
  enemyIndex?: number;
  targetDrone?: boolean;
  droneIndex?: number;
  damage: number;
  shots: number;
  ammoPerShot: number;
  trait?: WeaponTrait;
  /** Extra damage a ramping weapon has built up. */
  ramp: number;
  /** A gun that grows with its kills, and how many it has made in this fight. */
  grows?: boolean;
  kills?: number;
  /** Shots fired this battle. */
  fired?: number;
  /** The shots of the current volley still to leave (T269). */
  volley?: Volley;
  /** Guns this one's volleys charge, through Jumper cables. */
  jumps?: readonly { uid: number; steps: number }[];
  /** A fused gun's other volley, which follows the first. */
  second?: Barrel;
  /** Repeats the last volley another gun fired. */
  echo?: true;
  /** Grafts: each volley also hits what isn't aimed at, and a kill repairs. */
  splinter?: true;
  killRepair?: number;
}

/** A volley as it was fired, kept for an Echo barrel. */
export interface Echoed {
  /** The gun that fired it. */
  from: string;
  barrel: Barrel;
  second?: Barrel;
}

/** What one of a fused gun's two volleys brings with it. */
export interface Barrel extends ShotTraits {
  name: string;
  damage: number;
  shots: number;
  ammoPerShot: number;
  trait?: WeaponTrait;
  firstHit?: number;
  leech?: number;
  ramp: number;
}

function barrelOf(gun: Weapon): Barrel {
  const { name, damage, shots, ammoPerShot, trait, firstHit, leech, slow, stun, brownout, vulnerableSeconds, weakSeconds, overheat, piercing } = gun;
  return { name, damage, shots, ammoPerShot, trait, firstHit, leech, slow, stun, brownout, vulnerableSeconds, weakSeconds, overheat, piercing, ramp: 0 };
}

/** The hull damage a gun's whole volley would do, with nothing in the way. */
export const volleyDamage = (gun: Pick<BattleWeapon, "damage" | "shots" | "second">): number =>
  gun.damage * gun.shots + (gun.second ? gun.second.damage * gun.second.shots : 0);

/** A volley's shots leave one step apart. What was settled when the first one left travels with it. */
export interface Volley {
  left: number;
  /** The next shot, counted from 0. */
  next: number;
  damage: number;
  overheat?: number;
  /** The ship it is committed to. */
  enemyIndex: number;
  /** The drone it is committed to, if any. */
  droneIndex?: number;
  /** A fused gun's second volley. */
  second?: true;
}

/** The same for an enemy gun: who the volley picked on as it began. */
export interface EnemyVolley {
  left: number;
  decoy?: true;
  ally?: true;
  /** The drone port whose drone it picked. */
  drone?: number;
}

interface DefensiveTiming {
  /** Consecutive battle steps at zero allocation. */
  restSteps?: number;
  /** Includes the current powered step. */
  burstSteps?: number;
}

/** A shield charges like a weapon: each full charge restores one point. */
export interface BattleShield extends Charging, DefensiveTiming {
  fuse?: number;
  slipstream?: Shield["slipstream"];
  nextDodgeCharge?: number;
  /** A built-in faster mode. A change waits for the next charge cycle. */
  overclock?: {
    on: boolean;
    pending?: boolean;
    /** Points restored while on. Kept when switching. */
    points: number;
    hullEvery: number;
    normal: { cooldownSteps: number; energyPerShot: number };
    fast: { cooldownSteps: number; energyPerShot: number };
  };
  restores?: Shield["restores"];
  emergency?: { points: number; energy: number };
  /** Points still paid for by the last unit of fuel. */
  paid?: number;
  mirror?: number;
  bounce?: number;
  siphon?: number;
  weakens?: number;
  hardened?: boolean;
  capacity: number;
  points: number;
}

/** Thrusters that dodge. They work only while their whole upkeep is paid. */
export interface BattleDevice extends Powered, DefensiveTiming {
  vanes?: Thrusters["vanes"];
  escapeStepsLeft?: number;
  drone?: {
    action: DronePort["action"];
    launchEnergy: number;
    charge: number;
    active: boolean;
    hull: number;
    elapsed: number;
    repairs: number;
  };
  /** Energy a second. */
  upkeep: number;
  evasion: number;
  running: boolean;
  feint?: number;
  /** Set on a utility that pays upkeep. */
  job?: "targeting" | "damageControl";
  /** Extra damage a targeting array gives. */
  damage?: number;
}

/** A utility that charges with energy and makes something each time it is full. */
export interface BattleWorkshop extends Charging {
  job: "repair" | "ammo";
  /** How many it may still make this battle. Unlimited when absent. */
  left?: number;
}

/** Thrusters that run on fuel. */
export interface Booster {
  vanes?: Thrusters["vanes"];
  evasion: number;
  /** Steps of the fuel already burnt that are left. */
  left: number;
  /** Steps 1 fuel lasts. Absent when it fires only once. */
  every?: number;
  on: boolean;
}

export interface EnemyState extends Omit<Enemy, "weapons" | "hull"> {
  hull: number;
  maxHull: number;
  reactor: Output & Pick<BattleReactor, "energy" | "energyCap">;
  weapons: (EnemyWeapon & ModuleStatus & { cooldownSteps: number; charge: number; following?: boolean; droneHull?: number; units?: number; volley?: EnemyVolley })[];
  shieldStatus?: ModuleStatus & { name: string };
  opening?: number;
  /** Steps of blackout left. */
  dark?: number;
  /** This charge of the blackout gun has had its blackout. */
  dimmed?: boolean;
  shieldPoints: number;
  /** Steps towards the next shield point. */
  shieldCharge: number;
  /** Steps during which the shields don't restore. */
  shieldPause?: number;
  heat: number;
  heatWait: number;
  vulnerableLeft?: number;
  weakLeft?: number;
  /** It has fallen below half hull, and changed. */
  turned?: true;
  /** Steps the fight has lasted, for a faction that speeds up with it. */
  fought?: number;
  /** Its parade armour is off. */
  unarmoured?: true;
}

export type Outcome = "won" | "lost" | "draw";

/** A battle in progress. Plain data, so it can be saved. */
export interface BattleState {
  /** Before licence bonuses. */
  baseCredits: number;
  /** Gross damage before onboard repairs. */
  damageTaken?: number;
  breech?: { every: number; volleys: number };
  /** Every `every`th ammo volley is free. */
  hopper?: { every: number; volleys: number };
  /** Energy a dodge puts back into a reactor. */
  dynamo?: number;
  counterclaim?: true;
  /** Each weapon shot's chance to deal more, from a station upgrade. */
  crit?: { chance: number; factor: number };
  /** Overheat stacks the enemy takes for each fuel burnt. */
  fuelHeat?: number;
  /** Shield points the ship builds by being hit, with no module. */
  reactive?: { points: number; gain: number; cap: number };
  /** Damage the scrap pads can still stop, once. */
  pads?: { block: number };
  /** Set once the pads have used their unit of Scrap. */
  padsSpent?: true;
  gel?: { every: number; bonus: number; hits: number };
  reclaimSteps?: number;
  focus?: number;
  vulnerableFactor?: number;
  rngState: number;
  /** A Dead man's switch waiting for the hit that would destroy the ship, and whether it has gone off. */
  deadMan?: true;
  switched?: true;
  /** Scar tissue waiting for the hull to drop below half, and the maximum hull it has grown. */
  scar?: { maxHull: number; repair: number };
  scarred?: number;
  /** An Overflow coil's spare energy, saved up towards its next damage. */
  overflow?: { per: number; damage: number; stored: number };
  /** The part of a full charge each kill gives every weapon. */
  chain?: number;
  /** Credits an enemy faction can still take for hits on the hull, and has taken. */
  bill?: { left: number; charged: number };
  plating?: number;
  step: number;
  fuel: number;
  ammo: number;
  /** From an Ammo magazine: ammo weapons charge faster while there is this much ammo. */
  feed?: { ammo: number; cooldownFactor: number };
  hull: number;
  maxHull: number;
  reactors: BattleReactor[];
  /** The last volley a gun other than an Echo barrel fired. */
  lastVolley?: Echoed;
  weapons: BattleWeapon[];
  shields: BattleShield[];
  devices: BattleDevice[];
  workshops?: BattleWorkshop[];
  /** The most ammo the cargo bays can take, for a fabricator. */
  ammoLimit?: number;
  droneUnits?: number;
  ammoSpace?: { size: number; spare: number };
  decoy?: boolean;
  chaff?: number;
  boosters?: Booster[];
  /** Fuel an Emergency vent will burn. Gone once it has fired. */
  vent?: number;
  /** Extra damage waiting for your next shot, after an enemy shot missed. */
  feint?: number;
  /** Extra weapon damage against an enemy with Slow, Stun or Brownout. */
  opportunity?: number;
  /** Extra damage on every so-many-th shot of each weapon. */
  rhythm?: { every: number; damage: number }[];
  /** Evasion from thrusters that need no energy. */
  passiveEvasion?: number;
  passiveVanes?: number;
  heat: number;
  heatWait: number;
  vulnerableLeft?: number;
  weakLeft?: number;
  enemy: EnemyState;
  escorts?: EnemyState[];
  /** A ship fighting on the player's side. */
  ally?: AllyState;
  outcome?: Outcome;
}

export type BattleAction =
  | { type: "target"; uid: number; enemyIndex?: number; aim: "drone" | "hull"; droneIndex?: number }
  | { type: "allocate"; uid: number; energyPerSecond: number }
  | { type: "overclock"; uid: number; on: boolean }
  | { type: "release"; uid: number };

export type BattleEvent =
  /** `absorbed` is the part of the damage the player's shields took. */
  | { type: "shot"; enemyIndex?: number; by: "player" | "enemy"; name: string; damage: number; droneHit?: true; droneIndex?: number; absorbed?: number; missed?: true; ally?: true; nth?: number; crit?: true }
  | { type: "overheat"; enemyIndex?: number; on: "player" | "enemy"; damage: number }
  /** A support ship restored an ally's hull. `enemyIndex` is the ship that was repaired. */
  | { type: "mend"; enemyIndex: number; amount: number }
  /** A ship mod of the player's went off. */
  | { type: "notice"; enemyIndex?: undefined; text: string }
  | { type: "ended"; outcome: Outcome };

const steps = (seconds: number) => Math.max(1, Math.round(seconds / stepSeconds));



/** Evasion from every source together is never more than this. */
const maxEvasion = 0.6;

/** The most a module can draw: its upkeep, or what charges it in exactly its cooldown, rounded up to a setting. */
export function maxAllocation(module: Charging | BattleDevice): number {
  const fullRate = "upkeep" in module ? module.upkeep : module.energyPerShot / (module.cooldownSteps * stepSeconds);
  return fullRate === 0 ? 0 : Math.ceil(fullRate / allocationStep - epsilon) * allocationStep;
}

/** The chance an enemy shot misses the player right now. */
export const evasionOf = ({
  devices,
  boosters = [],
  passiveEvasion = 0,
  passiveVanes = 0,
}: Pick<BattleState, "devices" | "boosters" | "passiveEvasion" | "passiveVanes">): number => {
  let total = passiveEvasion, bonus = passiveVanes;
  function active(drive: BattleDevice | Booster) {
    total += drive.evasion;
    if (drive.vanes) bonus = Math.min(drive.vanes.limit, bonus + drive.vanes.evasion);
  }
  for (const drive of devices) if (drive.running) {
    active(drive);
    if (drive.burstSteps) total += jetBonus;
  }
  for (const drive of boosters) if (drive.on) active(drive);
  return Math.min(maxEvasion, total + bonus);
};

type Users = Pick<BattleState, "weapons" | "shields" | "devices" | "workshops">;
type PowerSystem = Users & Pick<BattleState, "reactors">;
type FlowState = Users & Pick<BattleState, "step" | "fuel" | "hull" | "maxHull" | "ammo" | "ammoLimit" | "droneUnits">;
export const powered = (state: Users) => [...state.weapons, ...state.shields, ...state.devices, ...(state.workshops ?? [])];
/** A stunned shield stops nothing, though it keeps its points. */
const enemyScreen = (enemy: EnemyState) => (enemy.shieldStatus?.stunLeft ? 0 : enemy.shieldPoints);

/** The points left in the shields, all of them together. */
export const shieldPoints = ({ shields }: Pick<BattleState, "shields">): number =>
  shields.reduce((sum, shield) => sum + shield.points, 0);

/** The shield points the ship can hold. */
export const maxShield = ({ shields }: Pick<BattleState, "shields">): number =>
  shields.reduce((sum, shield) => sum + shield.capacity, 0);

/** Energy a second a reactor still has to give. */
export function spareRate(state: Users, reactor: BattleReactor): number {
  const given = powered(state).reduce((sum, user) => sum + (user.reactorUid === reactor.uid ? user.allocation : 0), 0);
  return outputRate(reactor) - given;
}

/** Empty reserves block further overcommitment, but never trap an existing setting. */
export function allocationLimit(state: Users, reactor: BattleReactor, user: Charging | BattleDevice): number {
  const max = maxAllocation(user);
  if (reactor.energy > epsilon) return max;
  const free = Math.max(0, Math.floor(spareRate(state, reactor) / allocationStep + epsilon));
  return Math.min(max, user.allocation + free * allocationStep);
}

/** What a reactor makes and what draws on it, in energy a second, as things stand. */
export function energyFlow(
  state: FlowState,
  reactor: BattleReactor,
): { produced: number; users: { uid: number; name: string; rate: number }[]; net: number } {
  const produced = reactor.fuelLeft > epsilon || state.fuel > 0 ? outputRate(reactor) : 0;
  const restoring = restoringShields(state);
  const charging = (user: Charging) =>
    user.energyPerShot === 0 || user.stunLeft ? 0 : Math.min(user.allocation, user.energyPerShot / (user.cooldownSteps * stepSeconds));
  // Before the first step no upkeep has been paid, but it is about to be.
  const upkeep = (drive: BattleDevice) =>
    drive.running || state.step === 0 ? deviceDemand(state, drive) / stepSeconds : 0;
  const users = [
    ...state.weapons.map((weapon) => ({ user: weapon, rate: charging(weapon) })),
    ...state.shields.map((shield) => ({ user: shield, rate: restoring.includes(shield) ? charging(shield) : 0 })),
    ...state.devices.map((drive) => ({ user: drive, rate: upkeep(drive) })),
    ...(state.workshops ?? []).map((shop) => ({ user: shop, rate: isNeeded(state, shop) ? charging(shop) : 0 })),
  ]
    .filter(({ user }) => user.reactorUid === reactor.uid)
    .map(({ user, rate }) => ({ uid: user.uid, name: user.name, rate }));
  return { produced, users, net: users.reduce((left, user) => left - user.rate, produced) };
}

/** A module waiting for its energy. It has no reactor until it gets one. */
type User = Charging | BattleDevice;

/**
 * Gives each module what it can use of its reactor: weapons before the rest, and in each the
 * ones that draw least first. One the player hasn't plugged in takes the roomiest reactor.
 */
function share(reactors: readonly BattleReactor[], weapons: readonly User[], others: readonly User[], tie: (user: User) => number) {
  const inOrder = (users: readonly User[]) =>
    [...users].sort((a, b) => maxAllocation(a) - maxAllocation(b) || tie(a) - tie(b));
  const served: User[] = [];
  const spare = (reactor: BattleReactor) =>
    reactor.energyPerSecond -
    served.reduce((sum, user) => sum + (user.reactorUid === reactor.uid ? user.allocation : 0), 0);
  for (const user of [...inOrder(weapons), ...inOrder(others)]) {
    const reactor =
      reactors.find((candidate) => candidate.uid === user.reactorUid) ??
      [...reactors].sort((a, b) => spare(b) - spare(a))[0]!;
    const most = maxAllocation(user);
    // Less than its whole upkeep would be wasted.
    if ("upkeep" in user) user.allocation = spare(reactor) + epsilon >= most ? most : 0;
    else user.allocation = Math.min(most, Math.floor(spare(reactor) / allocationStep + epsilon) * allocationStep);
    user.reactorUid = reactor.uid;
    served.push(user);
  }
}

/** A number for each module that ties with another, so that the seed says which goes first. */
function tieBreaks(groups: readonly (readonly User[])[], rng: Rng): Map<User, number> {
  return new Map(
    groups.flatMap((users) =>
      users
        .filter((user) => users.some((other) => other !== user && maxAllocation(other) === maxAllocation(user)))
        .map((user) => [user, rng.next()] as const),
    ),
  );
}

/**
 * The ship's reactors and the modules plugged into them, as a battle starts. Without a
 * generator, ties go to the module installed first.
 */
// Resolve automatic assignments before pricing a connected reactor discount.
// Changing the price cannot move the gun to another reactor and undo its own discount.
export function resolvedDeck(ship: Ship): Ship {
  if (!ship.installed.some(m => m.module.type === "booster" && m.module.boost.kind === "siege") ||
      ship.installed.filter(m => m.module.type === "reactor").length < 2) return ship;
  const { weapons } = preparePower(ship);
  const assigned = new Map(weapons.map(w => [w.uid, w.reactorUid]));
  return { ...ship, installed: ship.installed.map(m => assigned.has(m.uid) ?
    { ...m, reactorUid: assigned.get(m.uid) } : m) };
}

export function powerUp(ship: Ship, rng?: Rng) {
  return preparePower(resolvedDeck(ship), rng);
}

function preparePower(
  ship: Ship,
  rng?: Rng,
): PowerSystem {
  const installed = ship.installed.map((owned) => ({
    uid: owned.uid,
    chosen: owned.reactorUid,
    base: baseModule(owned),
    module: moduleOnShip(ship, owned),
  }));
  const reactors: BattleReactor[] = installed.flatMap(({ uid, module }) =>
    module.type === "reactor"
      ? [{
          uid,
          name: module.name,
          energyPerSecond: module.energyPerSecond,
          energyCap: module.energyCap,
          energy: Math.min(module.startingEnergy, module.energyCap),
          energyPerFuel: module.energyPerSecond * module.secondsPerFuel,
          fuelLeft: 0,
          ...(module.hurtEnergyPerSecond && { surge: {
            bonus: module.hurtEnergyPerSecond - module.energyPerSecond,
            on: ship.hull < maxHull(ship) / 2,
          } }),
          ...(module.hullDamageSeconds && { wear: {
            every: steps(module.hullDamageSeconds), remaining: steps(module.hullDamageSeconds),
          } }),
        }]
      : [],
  );
  const weapons: BattleWeapon[] = [];
  const shields: BattleShield[] = [];
  const devices: BattleDevice[] = [];
  const workshops: BattleWorkshop[] = [];
  // A choice of a reactor that has since come off the grid no longer counts.
  const reactorFor = (chosen: number | undefined) => reactors.find((reactor) => reactor.uid === chosen)?.uid ?? 0;
  for (const { uid, chosen, module, base } of reactors.length > 0 ? installed : []) {
    const plug = { uid, name: module.name, reactorUid: reactorFor(chosen), allocation: 0 };
    if (module.type === "weapon") {
      weapons.push({
        ...plug,
        damage: module.damage,
        shots: module.shots,
        baseCooldownSeconds: base.type === "weapon" ? base.cooldownSeconds : module.cooldownSeconds,
        cooldownSteps: steps(module.cooldownSeconds),
        energyPerShot: module.energyPerShot,
        ammoPerShot: module.ammoPerShot,
        trait: module.trait,
        ...(module.vulnerableSeconds && { vulnerableSeconds: module.vulnerableSeconds }),
        ...(module.weakSeconds && { weakSeconds: module.weakSeconds }),
        ...(module.slow && { slow: module.slow }),
        ...(module.stun && { stun: module.stun }),
        ...(module.brownout && { brownout: module.brownout }),
        ...(module.overheat && { overheat: module.overheat }),
        ...(module.piercing && { piercing: true }),
        ...(module.release && { release: module.release }),
        ...(module.leech && { leech: module.leech }),
        charge: (module.openingCharge ?? 0) * (module.energyPerShot || steps(module.cooldownSeconds)),
        ...(module.firstHit && { firstHit: module.firstHit }),
        ...(module.freeEvery && { freeEvery: module.freeEvery, volleys: 0 }),
        ...(module.grows && { grows: true, kills: 0 }),
        ramp: 0,
        ...(module.second && { second: barrelOf(module.second) }),
        ...(module.echo && { echo: true as const }),
        ...(module.graft === "splinter" && { splinter: true as const }),
        ...(module.graft === "leech" && { killRepair: graftRepair }),
      });
    } else if (module.type === "shield") {
      shields.push({
        ...plug,
        capacity: module.capacity,
        points: module.restores === "never" && !module.emergency ? module.capacity - (module.extraCapacity ?? 0) : 0,
        ...(module.fuse && { fuse: module.fuse }),
        ...(module.slipstream && { slipstream: module.slipstream }),
        cooldownSteps: steps(module.restoreSeconds),
        energyPerShot: module.energyPerPoint,
        ...(module.restores && { restores: module.restores }),
        ...(module.emergency && { emergency: module.emergency }),
        ...(module.mirror && { mirror: module.mirror }),
        ...(module.bounce && { bounce: module.bounce }),
        ...(module.siphon && { siphon: module.siphon }),
        ...(module.weakens && { weakens: module.weakens }),
        ...(module.overclock && {
          overclock: {
            on: false,
            points: 0,
            hullEvery: module.overclock.hullEvery,
            normal: { cooldownSteps: steps(module.restoreSeconds), energyPerShot: module.energyPerPoint },
            fast: { cooldownSteps: steps(module.overclock.restoreSeconds), energyPerShot: module.overclock.energyPerPoint },
          },
        }),
        ...(module.hardened && { hardened: true }),
        charge: 0,
      });
    } else if (module.type === "thrusters" && module.upkeep !== undefined) {
      devices.push({
        ...plug,
        upkeep: module.upkeep,
        evasion: module.evasion ?? 0,
        ...(module.vanes && { vanes: module.vanes }),
        ...(module.escapeSeconds && { escapeStepsLeft: steps(module.escapeSeconds) }),
        ...(module.feint && { feint: module.feint }),
        running: false,
      });
    } else if (module.type === "dronePort") {
      devices.push({
        ...plug, upkeep: module.upkeep, evasion: 0, running: false,
        drone: { action: module.action, launchEnergy: module.launchEnergy, charge: 0, active: false, hull: 0, elapsed: 0, repairs: 0 },
      });
    } else if (module.type === "utility" && module.job) {
      const { job } = module;
      if ("upkeep" in job) {
        devices.push({
          ...plug,
          upkeep: job.upkeep,
          evasion: 0,
          job: job.kind,
          ...(job.kind === "targeting" && { damage: job.damage }),
          running: false,
        });
      } else {
        workshops.push({
          ...plug,
          job: job.kind,
          ...(job.kind === "repair" && { left: job.limit }),
          cooldownSteps: steps(job.seconds),
          energyPerShot: job.energy,
          charge: 0,
        });
      }
    }
  }
  for (const effect of effectsOf(ship)) {
    if (effect.kind === "microCharge") {
      for (const user of [...weapons, ...shields, ...workshops]) {
        const part = installed.find(m => m.uid === user.uid)!;
        if (user.energyPerShot && cellsOf(part.module.shape).length === 1) user.freeRate = (user.freeRate ?? 0) + effect.rate;
      }
    }
    if (effect.kind === "harmonizer" || effect.kind === "trace") {
      // A ship-wide penalty is paid once, in installation order.
      let remaining = effect.penalty;
      for (const reactor of reactors) {
        const key = effect.kind === "trace" ? "energy" : "energyPerSecond";
        const amount = Math.min(remaining, reactor[key]);
        if (key === "energyPerSecond" && reactor.energyPerSecond > 0) {
          reactor.energyPerFuel *= 1 - amount / reactor.energyPerSecond;
        }
        reactor[key] -= amount;
        remaining -= amount;
      }
    }
    if (effect.kind !== "precharge") continue;
    for (const reactor of reactors) reactor.energy = Math.floor(reactor.energy / 2);
    for (const weapon of weapons) weapon.charge = weapon.energyPerShot || weapon.cooldownSteps;
  }
  // After every penalty, so those leave the unhurt rate alone to work from.
  for (const reactor of reactors) if (reactor.surge?.on) reactor.energyPerSecond += reactor.surge.bonus;
  wireJumpers(ship, weapons);
  const others = [...shields, ...devices, ...workshops];
  if (rng) {
    // Which reactor each one plugs into is settled first, so it matches what the port shows.
    const plugs = new Map<User, User>([...weapons, ...others].map((user) => [user, { ...user }]));
    const copies = (users: readonly User[]) => users.map((user) => plugs.get(user)!);
    share(reactors, copies(weapons), copies(others), () => 0);
    for (const [user, copy] of plugs) user.reactorUid = copy.reactorUid;
  }
  const ties = rng ? tieBreaks([weapons, others], rng) : new Map<User, number>();
  share(reactors, weapons, others, (user) => ties.get(user) ?? 0);
  return { reactors, weapons, shields, devices, ...(workshops.length > 0 && { workshops }) };
}

/** Jumper cables join the guns around them: each one's volley charges the others. */
function wireJumpers(ship: Ship, weapons: BattleWeapon[]): void {
  for (const cable of ship.installed) {
    const module = baseModule(cable);
    if (module.type !== "utility") continue;
    for (const effect of module.effects) {
      if (effect.kind !== "jumper") continue;
      const near = weapons.filter((gun) => adjacent(cable, ship.installed.find((owned) => owned.uid === gun.uid)!));
      for (const gun of near) {
        const others = near.filter((other) => other !== gun).map((other) => ({ uid: other.uid, steps: steps(effect.seconds) }));
        if (others.length) gun.jumps = [...(gun.jumps ?? []), ...others];
      }
    }
  }
}

/** D36 keeps the port's plugs and weapon budget. Only redistribute that
 * budget within a reactor, leaving upkeep, shields and stored energy alone. */
function spreadOpeningPower(reactors: BattleReactor[], weapons: BattleState["weapons"], rng: Rng) {
  for (const reactor of reactors) {
    const guns = weapons.filter(w => w.reactorUid === reactor.uid && maxAllocation(w) > 0);
    if (guns.length < 2 || guns.every(w => w.allocation === maxAllocation(w))) continue;
    let budget = guns.reduce((sum, w) => sum + w.allocation, 0);
    const order = guns.map(gun => ({ gun, tie: rng.next() })).sort((a, b) => a.tie - b.tie);
    for (const gun of guns) gun.allocation = 0;
    while (budget >= allocationStep) {
      for (const { gun } of order) {
        if (budget < allocationStep) break;
        if (gun.allocation >= maxAllocation(gun)) continue;
        gun.allocation += allocationStep;
        budget -= allocationStep;
      }
    }
  }
}

/** The energy a second the player last gave each module, by its uid (T253). */
export type PowerSettings = Readonly<Record<number, number>>;

/**
 * Gives the modules the player has set their old energy first, cut to what the module and its
 * reactor can take now. The others keep their opening share of what is left. Uids are never reused,
 * so a setting for a module that is gone matches nothing.
 */
function applyPower(reactors: readonly BattleReactor[], users: readonly User[], power: PowerSettings) {
  for (const reactor of reactors) {
    let spare = reactor.energyPerSecond;
    const served = users.filter(user => user.reactorUid === reactor.uid);
    for (const user of [...served.filter(u => u.uid in power), ...served.filter(u => !(u.uid in power))]) {
      const asked = Math.min(maxAllocation(user), power[user.uid] ?? user.allocation);
      // A thruster or drone port that was off or on by default is never given part of its upkeep.
      const whole = !(user.uid in power) && "upkeep" in user;
      // A valid explicit order may draw on storage. A stale setting after a refit
      // falls back to what the new module and the reactor can sustain.
      const stored = reactor.energy > epsilon && power[user.uid] === asked;
      user.allocation = stored || spare + epsilon >= asked ? asked
        : whole ? 0 : Math.max(0, Math.floor(spare / allocationStep + epsilon)) * allocationStep;
      spare -= user.allocation;
    }
  }
}

/** Slots never move. Guns aimed at a surviving ship keep their orders. */
export function opponents(state: BattleState): EnemyState[] {
  return [state.enemy, ...(state.escorts ?? [])];
}

function enemyState(enemy: Enemy): EnemyState {
  const screenPower = enemy.shields ? 1 : 0;
  const reserve = enemy.weapons.length + screenPower;
  return {
    ...enemy,
    maxHull: enemy.hull,
    // One second of reserve for each gun and the rechargeable screen.
    reactor: { energy: reserve, energyCap: reserve, energyPerSecond: (enemy.frame?.output ?? enemy.weapons.length) + screenPower },
    ...(enemy.shields && { shieldStatus: { name: "Shields" } }),
    ...(enemy.faction?.rule.kind === "paradeArmour" && { plating: (enemy.plating ?? 0) + enemy.faction.rule.plating }),
    shieldPoints: 0,
    shieldCharge: 0,
    heat: 0, heatWait: 0,
    weapons: enemy.weapons.map(weapon => ({
      ...weapon, cooldownSteps: steps(weapon.launch && !weapon.launch.deployed ? weapon.launch.seconds : weapon.cooldownSeconds),
      charge: weapon.launch?.charge ? steps(weapon.launch.charge) : 0,
      ...(weapon.launch && { droneHull: weapon.launch.deployed ? 2 : 0, units: weapon.launch.units }),
    })),
  };
}

function copyEnemy(enemy: EnemyState): EnemyState {
  return {
    ...enemy,
    reactor: { ...enemy.reactor },
    ...(enemy.shieldStatus && { shieldStatus: { ...enemy.shieldStatus } }),
    weapons: enemy.weapons.map(weapon => ({ ...weapon })),
  };
}

function slot(state: BattleState, enemy: EnemyState) {
  return state.escorts ? { enemyIndex: opponents(state).indexOf(enemy) } : {};
}

function destroyed(state: BattleState, enemy: EnemyState): void {
  chain(state);
  const ships = opponents(state);
  const next = ships.findIndex(ship => ship.hull > 0);
  if (next < 0) {
    state.outcome = "won";
    return;
  }
  for (const gun of state.weapons) {
    if (ships[gun.enemyIndex ?? 0] !== enemy) continue;
    gun.enemyIndex = next;
    delete gun.targetDrone;
    delete gun.droneIndex;
  }
}

type BattleSupplies = Omit<Hold, "goods"> & {
  goods?: Hold["goods"];
  /** What a faction's bill can take. */
  credits?: number;
  power?: PowerSettings;
  ammoVolleys?: number;
  charged?: boolean;
};

/** The panel and the first combat step use the same plugs, charge bonuses and power limits. */
export function openingSystems(ship: Ship, rng: Rng, supplies: BattleSupplies, spreadWeaponPower = false) {
  const { reactors, weapons, shields, devices, workshops = [] } = powerUp(ship, rng);
  if (spreadWeaponPower) spreadOpeningPower(reactors, weapons, rng);
  // Fuel a once-a-battle booster needs is burnt as the battle starts. Without it, nothing happens.
  let fuel = supplies.fuel;
  const boosters = ship.installed.flatMap((owned): Booster[] => {
    const module = moduleOnShip(ship, owned);
    if (module.type !== "thrusters" || !module.onFuel) return [];
    const { seconds, repeats } = module.onFuel;
    const booster = { ...(module.vanes && { vanes: module.vanes }), evasion: module.evasion ?? 0, left: 0, on: false };
    if (repeats) return [{ ...booster, every: steps(seconds) }];
    if (fuel < 1) return [];
    fuel -= 1;
    return [{ ...booster, left: steps(seconds), on: true }];
  });
  const hold = { consumables: supplies.consumables, droneUnits: supplies.droneUnits, fuel: supplies.fuel, ammo: supplies.ammo, goods: supplies.goods ?? [] };
  const ballast = effectsOf(ship).find(e => e.kind === "ballast");
  if (ballast) {
    let extra = Math.min(ballast.cap, Math.floor(cargoUsed(ship, hold) / ballast.units));
    for (const reactor of reactors) {
      const gain = Math.min(extra, reactor.energyCap - reactor.energy);
      reactor.energy += gain;
      extra -= gain;
    }
  }
  if (supplies.charged) for (const reactor of reactors) reactor.energy = reactor.energyCap;
  if (supplies.power) applyPower(reactors, [...weapons, ...shields, ...devices, ...workshops], supplies.power);
  const room = cargoRoom(ship, hold, "ammo");
  const size = ammoSize(ship);
  return {
    step: 0,
    ...(boosters.length > 0 && { boosters }),
    fuel,
    ammo: supplies.ammo,
    hull: ship.hull,
    maxHull: maxHull(ship),
    reactors,
    weapons,
    shields,
    devices,
    ...(workshops.length > 0 && { workshops }),
    ...(supplies.droneUnits !== undefined && { droneUnits: supplies.droneUnits }),
    ...(workshops.some(({ job }) => job === "ammo") && {
      ammoLimit: supplies.ammo + Math.floor(room / size),
      ammoSpace: { size, spare: room % size },
    }),
  };
}

/** A battle at its start: weapons normally uncharged, and each already given what energy there is for it. */
export function createBattle(
  ship: Ship,
  enemy: Enemy,
  seed: number,
  supplies: BattleSupplies,
  spreadWeaponPower = false,
  escorts: readonly Enemy[] = [],
): BattleState {
  const baseCredits = enemy.rewards.credits;
  const rng = new Rng(seed);
  const opening = openingSystems(ship, rng, supplies, spreadWeaponPower);
  const effects = effectsOf(ship);
  let plating = 0;
  for (const effect of effects) {
    if (effect.kind === "plating") plating += effect.amount;
    if (effect.kind === "licence") {
      enemy = {
        ...enemy,
        hull: enemy.hull + effect.hull,
        rewards: { ...enemy.rewards, credits: enemy.rewards.credits + effect.credits },
      };
    }
  }
  const rhythm = effects.flatMap((effect) =>
    effect.kind === "rhythm" ? [{ every: effect.every, damage: effect.damage }] : [],
  );
  const opportunity = effects.reduce((sum, effect) => sum + (effect.kind === "hampered" ? effect.damage : 0), 0);
  let passiveVanes = 0;
  const thrusterEvasion = ship.installed.reduce((sum, owned) => {
    const module = moduleOnShip(ship, owned);
    const free = module.type === "thrusters" && module.upkeep === undefined && !module.onFuel;
    if (free && module.vanes) passiveVanes = Math.min(module.vanes.limit, passiveVanes + module.vanes.evasion);
    return sum + (free ? (module.evasion ?? 0) : 0);
  }, 0);
  const passiveEvasion = effects.reduce((sum, e) => sum + (e.kind === "evasion" ? e.amount : 0), thrusterEvasion);
  const vent = effects.find((effect) => effect.kind === "vent");
  const breech = effects.find(e => e.kind === "breech");
  const hopper = effects.find(e => e.kind === "hopper");
  const dynamo = effects.reduce((sum, e) => sum + (e.kind === "dynamo" ? e.energy : 0), 0);
  const crit = effects.find(e => e.kind === "crit");
  const fuelHeat = effects.reduce((sum, e) => sum + (e.kind === "fuelHeat" ? e.stacks : 0), 0);
  const reactive = effects.find(e => e.kind === "reactive");
  const pads = effects.find(e => e.kind === "pads" && supplies.goods?.some(g => g.good.id === e.good.id && g.units > 0));
  const gels = effects.filter(e => e.kind === "gel");
  const focus = effects.reduce((n, e) => n + (e.kind === "focus" ? e.bonus : 0), 0);
  const charts = effects.find(e => e.kind === "charts");
  const scar = effects.find(e => e.kind === "scar");
  const overflow = effects.find(e => e.kind === "overflow");
  const chained = effects.reduce((sum, e) => sum + (e.kind === "chain" ? e.fraction : 0), 0);
  const reclaim = effects.find(e => e.kind === "reclaim");
  const feed = ship.installed.map(baseModule).find((module) => module.type === "cargoBay" && module.feed);
  const itemised = [enemy, ...escorts].map(one => one.faction?.rule).find(rule => rule?.kind === "itemised");
  return {
    baseCredits,
    // An empty account pays nothing.
    ...(itemised && { bill: { left: Math.min(itemised.cap, supplies.credits ?? itemised.cap), charged: 0 } }),
    // Unmoved unless a tie was settled.
    rngState: rng.state,
    ...(plating && { plating }),
    ...(breech && { breech: { every: breech.every, volleys: supplies.ammoVolleys ?? 0 } }),
    ...(hopper && { hopper: { every: hopper.every, volleys: 0 } }),
    ...(dynamo && { dynamo }),
    ...(effects.some(e => e.kind === "counterclaim") && { counterclaim: true as const }),
    ...(crit?.kind === "crit" && { crit: { chance: crit.chance, factor: crit.factor } }),
    ...(fuelHeat && { fuelHeat }),
    ...(reactive?.kind === "reactive" && { reactive: { points: 0, gain: reactive.points, cap: reactive.cap } }),
    ...(pads?.kind === "pads" && { pads: { block: pads.block } }),
    ...(gels.length && { gel: { every: gels[0]!.every, bonus: gels.length, hits: 0 } }),
    ...(focus && { focus }),
    ...(charts && { vulnerableFactor: charts.factor }),
    ...(reclaim && { reclaimSteps: steps(reclaim.seconds) }),
    ...(effects.some(e => e.kind === "deadMan") && { deadMan: true as const }),
    ...(scar?.kind === "scar" && { scar: { maxHull: scar.maxHull, repair: scar.repair } }),
    ...(overflow?.kind === "overflow" && { overflow: { per: overflow.per, damage: overflow.damage, stored: 0 } }),
    ...(chained && { chain: chained }),
    ...opening,
    ...(feed?.type === "cargoBay" && { feed: feed.feed }),
    ...(passiveEvasion > 0 && { passiveEvasion }),
    ...(passiveVanes && { passiveVanes }),
    ...(rhythm.length > 0 && { rhythm }),
    ...(opportunity && { opportunity }),
    ...(vent?.kind === "vent" && { vent: vent.fuel }),
    heat: 0, heatWait: 0,
    enemy: enemyState(enemy),
    ...(escorts.length && { escorts: escorts.map(enemyState) }),
  };
}

/** Space released by a launch or a consumable can be used by a fabricator. */
function freeCargo(state: BattleState, space: number): void {
  if (!state.ammoSpace || state.ammoLimit === undefined) return;
  const { size, spare } = state.ammoSpace;
  state.ammoLimit += Math.floor((space + spare) / size);
  state.ammoSpace = { size, spare: (space + spare) % size };
}

export function useConsumable(state: BattleState, item: Consumable, sacrifice?: Hold["goods"][number]["good"]): BattleState {
  if (state.outcome) throw new Rejected("The battle is over");
  const next = { ...state };
  switch (item.id) {
    case "exit-interview":
      // The run validates and stores the selected module.
      break;
    case "patch-kit":
      throw new Rejected("Use a Patch kit on the map");
    case "phoenix-foam":
      if (state.hull >= state.maxHull) throw new Rejected("Hull already full");
      next.hull = Math.min(state.maxHull, state.hull + item.hull);
      addHeat(next, item.stacks);
      break;
    case "cold-snap":
      if (!state.heat) throw new Rejected("No Overheat to remove");
      next.heat = Math.max(0, state.heat - item.stacks);
      if (!next.heat) next.heatWait = 0;
      next.reactors = state.reactors.map(reactor => {
        const cooled = { ...reactor };
        limitOutput(cooled, { reduction: reactor.energyPerSecond, seconds: item.seconds });
        return cooled;
      });
      break;
    case "decoy-crate":
      if (state.decoy) throw new Rejected("A decoy is already out");
      if (!sacrifice) throw new Rejected("Choose a trade good to jettison");
      next.decoy = true;
      freeCargo(next, sacrifice.size);
      break;
    case "pressure-valve": {
      const room = state.reactors.reduce((sum, r) => sum + r.energyCap - r.energy, 0);
      const points = Math.min(item.points, shieldPoints(state), Math.floor((room + epsilon) / item.energy));
      if (!points) throw new Rejected("Need shield points and room for stored energy");
      let drain = points;
      next.shields = state.shields.map(shield => {
        const used = Math.min(drain, shield.points);
        drain -= used;
        const remaining = { ...shield, points: shield.points - used };
        if (used) triggerFuse(remaining);
        return remaining;
      });
      let gain = points * item.energy;
      next.reactors = state.reactors.map(r => {
        const stored = Math.min(gain, r.energyCap - r.energy);
        gain -= stored;
        return { ...r, energy: r.energy + stored };
      });
      break;
    }
    case "flask":
      if (state.reactors.every(r => r.energy >= r.energyCap - epsilon)) throw new Rejected("Energy already full");
      next.reactors = state.reactors.map(r => ({ ...r, energy: r.energyCap }));
      break;
    case "chaff":
      next.chaff = (state.chaff ?? 0) + item.shots;
      break;
    case "thermite":
      if (state.enemy.hull > 0) {
        next.enemy = { ...state.enemy };
        addHeat(next.enemy, item.stacks);
      } else {
        const first = state.escorts!.find(e => e.hull > 0);
        next.escorts = state.escorts!.map(e => e === first ? { ...e } : e);
        addHeat(next.escorts.find(e => e.hull > 0)!, item.stacks);
      }
      break;
    case "primer":
      if (state.shields.every(s => s.points >= s.capacity)) throw new Rejected("No shields to refill");
      next.shields = state.shields.map(s => ({ ...s, points: Math.max(s.points, s.capacity) }));
      break;
  }
  freeCargo(next, item.size);
  return next;
}

/** How much energy each module gets. */
function setOverclock(state: BattleState, uid: number, on: boolean): BattleState {
  const shields = state.shields.map((shield) => ({ ...shield, ...(shield.overclock && { overclock: { ...shield.overclock } }) }));
  const shield = shields.find((candidate) => candidate.uid === uid);
  if (!shield?.overclock) throw new Rejected("That module has no overclock");
  const next = { ...state, shields };
  if (on === shield.overclock.on) delete shield.overclock.pending;
  else shield.overclock.pending = on;
  if (shield.charge <= epsilon) startCycle(next, shield);
  return next;
}

/** Applies a waiting mode change. A module that was drawing all it could keeps doing so. */
function startCycle(state: BattleState, shield: BattleShield): void {
  const mode = shield.overclock;
  if (mode?.pending === undefined) return;
  const atFull = shield.allocation === maxAllocation(shield);
  mode.on = mode.pending;
  delete mode.pending;
  Object.assign(shield, mode.on ? mode.fast : mode.normal);
  const reactor = state.reactors.find((candidate) => candidate.uid === shield.reactorUid);
  const most = reactor ? allocationLimit(state, reactor, shield) : 0;
  shield.allocation = atFull ? most : Math.min(shield.allocation, maxAllocation(shield));
}

export function checkAllocation(state: PowerSystem, uid: number, energyPerSecond: number) {
  const user = powered(state).find((candidate) => candidate.uid === uid);
  if (!user) throw new Rejected("That module can't be given energy");
  if ("energyPerShot" in user && user.energyPerShot === 0) throw new Rejected(`${user.name} needs no energy`);
  const settings = energyPerSecond / allocationStep;
  if (energyPerSecond < 0 || !Number.isInteger(settings)) {
    throw new Rejected(`Energy is given in steps of ${allocationStep} a second`);
  }
  const most = maxAllocation(user);
  if (energyPerSecond > most) throw new Rejected(`${user.name} can't use more than ${most} a second`);
  const reactor = state.reactors.find((candidate) => candidate.uid === user.reactorUid);
  if (!reactor) throw new Error(`No reactor ${user.reactorUid}`);
  if (energyPerSecond > allocationLimit(state, reactor, user)) {
    throw new Rejected(`${reactor.name} makes ${outputRate(reactor)} a second. Take energy from another module first`);
  }
  return { user, reactor };
}

export function applyBattleAction(state: BattleState, action: BattleAction): BattleState {
  if (state.outcome) throw new Rejected("The battle is over");
  if (action.type === "target") {
    if (!state.weapons.some(w => w.uid === action.uid)) throw new Rejected("Select a weapon");
    const ships = opponents(state);
    const enemyIndex = action.enemyIndex ?? ships.findIndex(e => e.hull > 0);
    const enemy = ships[enemyIndex];
    if (!enemy || enemy.hull <= 0) throw new Rejected("Select a live ship");
    const index = action.droneIndex ?? enemy.weapons.findIndex(w => w.droneHull);
    if (action.aim === "drone" && !enemy.weapons[index]?.droneHull) throw new Rejected("No drone in flight");
    return { ...state, weapons: state.weapons.map(w =>
      w.uid === action.uid ? { ...w, ...(state.escorts && { enemyIndex }), targetDrone: action.aim === "drone", droneIndex: action.aim === "drone" ? index : undefined } : w) };
  }
  if (action.type === "overclock") return setOverclock(state, action.uid, action.on);
  if (action.type === "release") {
    const gun = state.weapons.find(w => w.uid === action.uid);
    if (!gun?.release) throw new Rejected("That gun fires by itself");
    const blocked = releaseBlocked(gun);
    if (blocked) throw new Rejected(`${gun.name} ${blocked === "Firing" ? "is already releasing" : blocked === "Stunned" ? "is stunned" : `needs ${releaseMinimum} energy to release`}`);
    return { ...state, weapons: state.weapons.map(w => w.uid === action.uid ? { ...w, releasing: true } : w) };
  }
  const { uid, energyPerSecond } = action;
  checkAllocation(state, uid, energyPerSecond);
  return {
    ...state,
    weapons: state.weapons.map((weapon) =>
      weapon.uid === uid
        // A ramping weapon that loses its power starts again.
        ? { ...weapon, allocation: energyPerSecond, ramp: energyPerSecond === 0 ? 0 : weapon.ramp }
        : weapon,
    ),
    ...(state.workshops && {
      workshops: state.workshops.map(shop => shop.uid === uid ? { ...shop, allocation: energyPerSecond } : shop),
    }),
    shields: state.shields.map((shield) => (shield.uid === uid ? { ...shield, allocation: energyPerSecond } : shield)),
    devices: state.devices.map((drive) =>
      drive.uid === uid ? { ...drive, allocation: energyPerSecond, running: false } : drive,
    ),
  };
}

/** The least a Plasma gun can let go of (D58). */
export const releaseMinimum = 4;

/** Why a Plasma gun can't be released right now, or nothing. */
export function releaseBlocked(gun: BattleWeapon): "Firing" | "Stunned" | `Needs ${number} energy` | undefined {
  if (gun.releasing) return "Firing";
  if (gun.stunLeft) return "Stunned";
  return gun.charge < releaseMinimum - epsilon ? `Needs ${releaseMinimum} energy` : undefined;
}

/** What a Plasma gun would fire if released now. Other guns are returned as they are. */
export function volleyOf(gun: BattleWeapon): { damage: number; shots: number; overheat?: number } {
  if (!gun.release) return gun;
  const part = Math.min(1, gun.charge / gun.energyPerShot);
  const scale = (full: number) => Math.floor(full * part + epsilon);
  return gun.release === "shots"
    ? { damage: gun.damage, shots: scale(gun.shots), overheat: gun.overheat }
    : { damage: scale(gun.damage), shots: gun.shots, ...(gun.overheat && { overheat: scale(gun.overheat) }) };
}

export const defenceSteps = steps(2);
export const jetBonus = 0.35;
export const shieldMultiplier = 3;

export function canBurst(part: BattleShield | BattleDevice) {
  return "points" in part ? part.energyPerShot > 0 && !part.restores : part.evasion > 0 && part.upkeep > 0;
}

/** Count simulated steps, never clicks. Moving a slider while paused cannot prime or refresh it. */
function updateDefence(part: BattleShield | BattleDevice) {
  if (!canBurst(part)) return;
  if (part.allocation === 0) {
    part.restSteps = Math.min(defenceSteps, (part.restSteps ?? 0) + 1);
    delete part.burstSteps;
  } else {
    if (part.restSteps === defenceSteps) part.burstSteps = defenceSteps;
    else if (part.burstSteps && --part.burstSteps === 0) delete part.burstSteps;
    delete part.restSteps;
  }
}

/** Advances one step. A finished battle stays as it is. */
export function stepBattle(state: BattleState): { state: BattleState; events: BattleEvent[] } {
  if (state.outcome) return { state, events: [] };
  const next: BattleState = {
    ...state,
    step: state.step + 1,
    ...(state.breech && { breech: { ...state.breech } }),
    ...(state.hopper && { hopper: { ...state.hopper } }),
    ...(state.gel && { gel: { ...state.gel } }),
    ...(state.reactive && { reactive: { ...state.reactive } }),
    ...(state.bill && { bill: { ...state.bill } }),
    ...(state.overflow && { overflow: { ...state.overflow } }),
    reactors: state.reactors.map((reactor) => ({ ...reactor })),
    weapons: state.weapons.map((weapon) => ({ ...weapon })),
    shields: state.shields.map((shield) => ({ ...shield, ...(shield.overclock && { overclock: { ...shield.overclock } }) })),
    devices: state.devices.map((drive) => ({ ...drive, ...(drive.drone && { drone: { ...drive.drone } }) })),
    ...(state.boosters && { boosters: state.boosters.map((booster) => ({ ...booster })) }),
    ...(state.workshops && { workshops: state.workshops.map((shop) => ({ ...shop })) }),
    enemy: copyEnemy(state.enemy),
    ...(state.escorts && { escorts: state.escorts.map(copyEnemy) }),
    ...(state.ally && { ally: { ...state.ally, weapon: { ...state.ally.weapon } } }),
  };
  const events: BattleEvent[] = [];
  next.shields.forEach(updateDefence);
  next.devices.forEach(updateDefence);
  for (const enemy of opponents(next)) darken(next, enemy);
  for (const reactor of next.reactors) {
    surge(next, reactor);
    power(next, reactor);
  }
  spill(next, events);
  for (const weapon of next.weapons) {
    if (weapon.energyPerShot > 0) continue;
    // A full enough magazine loads ammo weapons faster.
    const speed = next.feed && next.ammo >= next.feed.ammo ? 1 / next.feed.cooldownFactor : 1;
    weapon.charge = Math.min(weapon.charge + speed * chargeRate(weapon), weapon.cooldownSteps);
  }
  const ships = opponents(next);
  const alive = ships.filter(e => e.hull > 0);
  const modules = [...powered(next), ...alive.flatMap(enemyModules)];
  for (const enemy of alive) {
    chargeEnemy(enemy);
    tickOutput(enemy.reactor);
    if (enemy.opening) enemy.opening--;
  }
  const stunned = modules.filter((module) => module.stunLeft);
  for (const reactor of next.reactors) tickOutput(reactor);
  boost(next);
  // A point restored on this step can absorb this step's hits.
  restoreShields(next);
  emergencies(next);
  // Everything that burns fuel in a step has burnt it by now.
  if (next.fuelHeat && !next.outcome && next.fuel < state.fuel) {
    const aimed = aimedAt(next);
    if (aimed) addHeat(aimed, (state.fuel - next.fuel) * next.fuelHeat);
  }

  if (!next.outcome) work(next);
  for (const drive of next.devices) {
    const { drone } = drive;
    if (drive.running && drone?.active) {
      drone.elapsed = Math.min(steps(drone.action.seconds), drone.elapsed + chargeRate(drive));
    }
  }
  // Effects already active have now applied to this step. New hits start next step.
  for (const module of modules) {
    if (module.slowLeft && --module.slowLeft === 0) delete module.slowLeft;
  }
  const sides = [next, ...alive];
  const vulnerable = sides.map(side => side.vulnerableLeft);
  const weak = sides.map(side => side.weakLeft);
  // What the player does resolves first, so a tie goes to the player.
  for (const enemy of alive) if (!next.outcome) overheat(next, "enemy", events, enemy);
  if (!next.outcome && next.heat && next.reclaimSteps && next.step % next.reclaimSteps === 0) {
    const store = next.reactors.find(r => r.energyCap - r.energy >= 1 - epsilon);
    if (store) {
      store.energy = Math.min(store.energyCap, store.energy + 1);
      if (--next.heat === 0) next.heatWait = 0;
    }
  }
  if (!next.outcome) overheat(next, "player", events);
  if (!next.outcome) playerFires(next, events);
  if (!next.outcome) actDrones(next, events);
  if (!next.outcome) allyFires(next, events);
  for (const enemy of alive) {
    if (next.outcome || enemy.hull <= 0) continue;
    turnBelowHalf(enemy);
    enemyFires(next, enemy, events);
  }
  // Count only time active at the start of this step, including the last shot.
  for (const [i, side] of sides.entries()) {
    if (vulnerable[i] && side.vulnerableLeft && --side.vulnerableLeft === 0) delete side.vulnerableLeft;
    if (weak[i] && side.weakLeft && --side.weakLeft === 0) delete side.weakLeft;
  }
  for (const module of stunned) if (--module.stunLeft! === 0) delete module.stunLeft;
  // Judged on the whole step, after whatever repaired the ship in it.
  if (next.scar && next.outcome !== "lost" && state.hull * 2 >= state.maxHull && next.hull * 2 < next.maxHull) {
    const { maxHull: grown, repair } = next.scar;
    delete next.scar;
    next.scarred = grown;
    next.maxHull += grown;
    next.hull = Math.min(next.maxHull, next.hull + repair);
    events.push({ type: "notice", text: `Scar tissue: +${grown} maximum hull` });
  }
  const stuck = ships.every(enemy => enemy.hull <= 0 || (enemy.heat === 0 && (!enemy.weapons.some(w => armed(w) && !w.mends) ||
    (enemy.reactor.energyPerSecond === 0 && !enemy.weapons.some(w => !w.mends && Number.isFinite(enemyShotSeconds(enemy, w)))))));
  const inFlight = next.weapons.some(w => w.volley) || ships.some(e => e.hull > 0 && e.weapons.some(w => w.volley));
  const allyCanHurt = !!next.ally?.hull && opponents(next).some(e => e.hull > 0 && next.ally!.weapon.damage > (e.plating ?? 0));
  const spilling = !!next.overflow && next.reactors.some((r) => outputRate(r) > 0 && (r.fuelLeft > epsilon || next.fuel > 0));
  if (!next.outcome && stuck && !inFlight && !allyCanHurt && !spilling && !next.weapons.some((weapon) => canEverFire(next, weapon)) && !canStrike(next)) {
    next.outcome = "draw";
  }
  if (next.outcome) {
    for (const module of modules) {
      delete module.slowLeft;
      delete module.stunLeft;
    }
    for (const reactor of next.reactors) delete reactor.brownouts;
    for (const enemy of ships) delete enemy.reactor.brownouts;
    for (const side of [next, ...ships]) {
      delete side.vulnerableLeft;
      delete side.weakLeft;
      side.heat = side.heatWait = 0;
    }
    events.push({ type: "ended", outcome: next.outcome });
  }
  return { state: next, events };
}

/** The ship the first gun is on, or else the first still afloat. */
function aimedAt(state: BattleState): EnemyState | undefined {
  const ships = opponents(state);
  return state.weapons.map((weapon) => ships[weapon.enemyIndex ?? 0]).find((enemy) => enemy && enemy.hull > 0)
    ?? ships.find((enemy) => enemy.hull > 0);
}

/** An Overflow coil's saved energy strikes the ship aimed at. Its shields take it first, and it can't miss. */
function spill(state: BattleState, events: BattleEvent[]): void {
  const coil = state.overflow;
  while (coil && !state.outcome && coil.stored >= coil.per - epsilon) {
    coil.stored -= coil.per;
    const enemy = aimedAt(state);
    if (!enemy) return;
    const up = enemyScreen(enemy);
    const screen = { points: up };
    const taken = hit(state, enemy, [screen], enemy.plating ?? 0, coil.damage, {});
    enemy.shieldPoints -= up - screen.points;
    events.push({ type: "shot", ...slot(state, enemy), by: "player", name: "Overflow coil",
      damage: taken.damage, ...(taken.absorbed && { absorbed: taken.absorbed }) });
    if (enemy.hull <= 0) destroyed(state, enemy);
  }
}

/** Called when enemy damage lands. A Dead man's switch turns the last of it into 1 hull and loaded guns.
 * Returns whether it just went off. */
function struck(state: BattleState, events: BattleEvent[]): boolean {
  if (state.hull > 0) return false;
  if (!state.deadMan) {
    state.outcome = "lost";
    return false;
  }
  delete state.deadMan;
  state.switched = true;
  state.hull = 1;
  for (const gun of state.weapons) gun.charge = gun.energyPerShot || gun.cooldownSteps;
  events.push({ type: "notice", text: "Dead man’s switch!" });
  return true;
}

/** A Coward's core raises its output as the hull drops below half, and drops it again on repairs. */
function surge(state: BattleState, reactor: BattleReactor): void {
  if (!reactor.surge) return;
  const on = state.hull < state.maxHull / 2;
  if (on === reactor.surge.on) return;
  reactor.energyPerSecond += on ? reactor.surge.bonus : -reactor.surge.bonus;
  reactor.surge = { ...reactor.surge, on };
}

/**
 * Shares out a reactor's energy. Upkeep is paid first, in full or not at all. The rest is
 * shared: when there isn't enough, every module gets the same part of what it asked for and
 * charges more slowly. Then the reactor tops its store back up.
 */
function power(state: BattleState, reactor: BattleReactor): void {
  const restoring = restoringShields(state);
  const working = (state.workshops ?? []).filter((shop) => isNeeded(state, shop));
  const users = [...state.weapons, ...restoring, ...working].filter(
    // A released gun takes no more, so what it showed is what it fires.
    (user) => user.reactorUid === reactor.uid && user.energyPerShot > 0 && !user.stunLeft && !("releasing" in user && user.releasing),
  );
  for (const user of users) {
    if (user.freeRate) user.charge = Math.min(user.energyPerShot, user.charge + user.freeRate * stepSeconds * chargeRate(user));
  }
  // Multiply paid shield charge only. A free trickle keeps its usual rate.
  const rates = users.map(user => chargeRate(user) * ("points" in user && user.burstSteps ? shieldMultiplier : 1));
  const wants = users.map((user, index) =>
    Math.max(
      0,
      Math.min(user.allocation * stepSeconds, user.energyPerShot / user.cooldownSteps, (user.energyPerShot - user.charge) / rates[index]!),
    ),
  );
  const wanted = wants.reduce((sum, want) => sum + want, 0);
  const canMake = Math.min(
    outputRate(reactor) * stepSeconds,
    reactor.fuelLeft + (state.fuel > 0 ? reactor.energyPerFuel : 0),
  );
  let upkeep = 0;
  for (const drive of state.devices) {
    if (drive.reactorUid !== reactor.uid) continue;
    const need = deviceDemand(state, drive);
    drive.running = need > 0 && upkeep + need <= reactor.energy + canMake + epsilon;
    if (!drive.running) continue;
    upkeep += need;
    if (drive.escapeStepsLeft) drive.escapeStepsLeft = Math.max(0, drive.escapeStepsLeft - chargeRate(drive));
    const drone = drive.drone;
    if (drone && !drone.active) {
      drone.charge += need * chargeRate(drive);
      if (drone.charge + epsilon >= drone.launchEnergy) {
        drone.active = true;
        drone.hull = 2;
        state.droneUnits = state.droneUnits! - 1;
        freeCargo(state, droneUnitSize);
      }
      // The launch step paid for charge only. Upkeep begins next step.
      drive.running = false;
    }
  }
  const charged = Math.max(0, Math.min(wanted, reactor.energy + canMake - upkeep));
  users.forEach((user, index) => {
    user.charge += wanted > 0 ? (wants[index]! * charged * rates[index]!) / wanted : 0;
  });
  const supplied = upkeep + charged;
  // It makes no more than the store has room for, and burns fuel only for what it makes.
  const made = Math.max(0, Math.min(canMake, reactor.energyCap - reactor.energy + supplied));
  // An Overflow coil keeps the reactor running flat out while the store is full.
  const spare = state.overflow ? Math.max(0, canMake - made) : 0;
  const burnt = made + spare;
  if (state.overflow) state.overflow.stored += spare;
  if (burnt > reactor.fuelLeft + epsilon) {
    state.fuel -= 1;
    reactor.fuelLeft += reactor.energyPerFuel;
  }
  if (reactor.wear && burnt > epsilon) {
    const { every, remaining } = reactor.wear;
    if (remaining === 1 && state.hull > 0 && --state.hull === 0) state.outcome = "lost";
    reactor.wear = { every, remaining: remaining === 1 ? every : remaining - 1 };
  }
  reactor.fuelLeft -= burnt;
  reactor.energy = Math.max(0, reactor.energy + made - supplied);
}

/** A full shield charges nothing, so no energy is paid for a point that doesn't fit. */
function restoringShields(state: FlowState): BattleShield[] {
  return state.shields.filter((shield) => (shield.allocation > 0 || shield.freeRate) && !shield.stunLeft && shield.points < shield.capacity);
}

function restoreShields(state: BattleState): void {
  for (const shield of state.shields) {
    if (typeof shield.restores === "object") {
      // Decay follows battle time, even while empty. This step's volleys come later.
      if (state.step % steps(shield.restores.decaySeconds) === 0 && shield.points > 0) shield.points--;
      continue;
    }
    if (shield.stunLeft) continue;
    if (shield.restores) restoreWithoutEnergy(state, shield);
    else if (shield.charge >= shield.energyPerShot - epsilon && shield.points < shield.capacity) {
      shield.points += 1;
      shield.charge = 0;
      const mode = shield.overclock;
      if (mode?.on && ++mode.points % mode.hullEvery === 0 && --state.hull <= 0) state.outcome = "lost";
      startCycle(state, shield);
    }
  }
}

/** Shields that pay no energy count steps towards the next point. */
function restoreWithoutEnergy(state: BattleState, shield: BattleShield): void {
  if (shield.restores === "never" || shield.points >= shield.capacity) return;
  if (shield.restores === "atStoreCap") {
    const reactor = state.reactors.find((candidate) => candidate.uid === shield.reactorUid);
    if (!reactor || reactor.energy < reactor.energyCap - epsilon) return;
  }
  shield.charge = Math.min(shield.charge + chargeRate(shield), shield.cooldownSteps);
  if (shield.charge < shield.cooldownSteps) return;
  if (shield.restores === "onFuel") {
    // 1 fuel pays for 2 points.
    if (!shield.paid) {
      if (state.fuel < 1) return;
      state.fuel -= 1;
      shield.paid = 2;
    }
    shield.paid -= 1;
  }
  shield.points += 1;
  shield.charge = 0;
}

/** Once a battle: an Emergency bubble below half hull, and an Emergency vent at a third. */
function emergencies(state: BattleState): void {
  for (const shield of state.shields) {
    const { emergency } = shield;
    const reactor = state.reactors.find((candidate) => candidate.uid === shield.reactorUid);
    if (!emergency || shield.stunLeft || !reactor || state.hull >= state.maxHull / 2 || reactor.energy < emergency.energy - epsilon) continue;
    reactor.energy = Math.max(0, reactor.energy - emergency.energy);
    shield.points += emergency.points;
    delete shield.emergency;
  }
  if (state.vent !== undefined && state.hull <= state.maxHull / 3 && state.fuel >= state.vent) {
    state.fuel -= state.vent;
    for (const reactor of state.reactors) reactor.energy = reactor.energyCap;
    delete state.vent;
  }
}

/** Nothing is charged that would have nowhere to go. */
function isNeeded(state: FlowState, shop: BattleWorkshop): boolean {
  if (shop.left === 0 || shop.stunLeft) return false;
  return shop.job === "repair" ? state.hull < state.maxHull : state.ammo < (state.ammoLimit ?? 0);
}

/** Repair gantries and fabricators make what they have charged for. */
function work(state: BattleState): void {
  for (const shop of state.workshops ?? []) {
    if (shop.charge < shop.energyPerShot - epsilon || !isNeeded(state, shop)) continue;
    if (shop.job === "repair") state.hull += 1;
    else state.ammo += 1;
    if (shop.left !== undefined) shop.left -= 1;
    shop.charge = 0;
  }
}

/** Burns fuel for the thrusters that run on it. */
function boost(state: BattleState): void {
  for (const booster of state.boosters ?? []) {
    if (booster.left === 0 && booster.every && state.fuel >= 1) {
      state.fuel -= 1;
      booster.left = booster.every;
    }
    booster.on = booster.left > 0;
    if (booster.on) booster.left -= 1;
  }
}

function armed(gun: EnemyState["weapons"][number]) {
  return !gun.launch || !!gun.units || !!gun.droneHull;
}

/** At the current output, all guns draw equal power even after one fires. */
export function enemyShotSeconds(enemy: EnemyState, weapon: EnemyState["weapons"][number]): number {
  if (!armed(weapon)) return Infinity;
  let remaining = weapon.cooldownSteps - weapon.charge;
  if (weapon.precharged) {
    const slowed = Math.min(remaining, (weapon.slowLeft ?? 0) / 2);
    return ((weapon.stunLeft ?? 0) + Math.ceil(remaining + slowed - epsilon)) * stepSeconds;
  }
  const count = enemy.weapons.filter(armed).length;
  const stunned = Math.max(0, ...enemy.weapons.map((gun) => gun.stunLeft ?? 0));
  const reactor = { ...enemy.reactor };
  let elapsed = 0;
  // Predict changing demand until the screen fills or generation can
  // sustain every user. A prediction must never spend live reactor energy.
  const forecast = { ...enemy, reactor, shieldStatus: enemy.shieldStatus && { ...enemy.shieldStatus } };
  const rule = enemy.faction?.rule;
  const speedingUp = () => rule?.kind === "momentum" && haste(enemy, elapsed) < 1 + rule.cap - epsilon;
  while (remaining > epsilon && (elapsed < (weapon.slowLeft ?? 0) || elapsed < stunned || reactor.brownouts?.length || speedingUp() ||
    (forecast.shields && forecast.shieldPoints < forecast.shields.capacity && reactor.energyPerSecond < count + 1))) {
    if (!reactor.brownouts?.length && reactor.energyPerSecond === 0 && reactor.energy < epsilon) return Infinity;
    const active = enemy.weapons.filter(gun => armed(gun) && (gun.stunLeft ?? 0) <= elapsed).length;
    const power = chargeEnemyScreen(forecast, active);
    if (elapsed >= (weapon.stunLeft ?? 0)) remaining -= (elapsed < (weapon.slowLeft ?? 0) ? power / 2 : power) * haste(enemy, elapsed);
    if (forecast.opening) forecast.opening--;
    if (forecast.shieldStatus?.stunLeft) forecast.shieldStatus.stunLeft--;
    if (forecast.shieldStatus?.slowLeft) forecast.shieldStatus.slowLeft--;
    tickOutput(reactor);
    elapsed++;
  }
  if (remaining <= epsilon) return elapsed * stepSeconds;
  // Steps of full power still to go.
  const left = remaining / haste(enemy, elapsed);
  const deficit = left * count * stepSeconds - reactor.energy;
  const generation = deficit > epsilon ? deficit / reactor.energyPerSecond : 0;
  return (elapsed + Math.ceil(Math.max(left, generation / stepSeconds) - epsilon)) * stepSeconds;
}

/** How much faster than usual its faction makes a ship's guns charge, `ahead` steps from now. */
export function haste(enemy: Pick<EnemyState, "faction" | "fought" | "unarmoured">, ahead = 0): number {
  const rule = enemy.faction?.rule;
  if (rule?.kind === "momentum") {
    return 1 + Math.min(rule.cap, Math.floor(((enemy.fought ?? 0) + ahead) / steps(rule.everySeconds)) * rule.step);
  }
  return rule?.kind === "paradeArmour" && enemy.unarmoured ? 1 + rule.haste : 1;
}

function chargeRate(module: ModuleStatus): number {
  if (module.stunLeft) return 0;
  return module.slowLeft ? 0.5 : 1;
}

function enemyModules(enemy: EnemyState) {
  return enemy.shieldStatus ? [...enemy.weapons, enemy.shieldStatus] : enemy.weapons;
}

function affectModules(
  state: BattleState,
  targets: (ModuleStatus & { name: string })[],
  effect: ModuleEffect,
  left: keyof ModuleStatus,
): void {
  const { target } = effect;
  if (target === "random" && targets.length > 1) {
    const rng = new Rng(state.rngState);
    targets = [targets[rng.int(0, targets.length - 1)]!];
    state.rngState = rng.state;
  } else if (typeof target === "object") {
    targets = targets.filter(m => m.name === target.name).slice(0, 1);
  }
  for (const module of targets) module[left] = (module[left] ?? 0) + steps(effect.seconds);
}

function enemyPower(reactor: EnemyState["reactor"], count: number): number {
  const available = reactor.energy + outputRate(reactor) * stepSeconds;
  const demand = count * stepSeconds;
  const spent = Math.min(available, demand);
  reactor.energy = Math.min(reactor.energyCap, available - spent);
  return demand ? spent / demand : 0;
}

/** Each active gun and screen asks for one energy per second. A screen
 * returns any unused fraction of its last tick to the reactor. */
function chargeEnemyScreen(enemy: EnemyState, guns: number): number {
  const active = enemy.shields && !enemy.opening && !enemy.shieldPause && !enemy.shieldStatus?.stunLeft &&
    enemy.shieldPoints < enemy.shields.capacity;
  const power = enemyPower(enemy.reactor, guns + Number(!!active));
  if (enemy.opening) return power;
  if (enemy.shieldPause) enemy.shieldPause--;
  if (active && enemy.shields) {
    const rate = enemy.shieldStatus ? chargeRate(enemy.shieldStatus) : 1;
    const full = steps(enemy.shields.restoreSeconds);
    const used = Math.min(power, (full - enemy.shieldCharge) / rate);
    const reactor = enemy.reactor;
    reactor.energy = Math.min(reactor.energyCap, reactor.energy + (power - used) * stepSeconds);
    enemy.shieldCharge += used * rate;
    if (enemy.shieldCharge + epsilon >= full) {
      enemy.shieldPoints++;
      enemy.shieldCharge = 0;
    }
  }
  return power;
}

/** Seconds of blackout left, or until the next one starts. Nothing when none is coming soon. */
export function blackoutWarning(enemy: EnemyState): { dark: number } | { in: number } | undefined {
  if (enemy.dark) return { dark: enemy.dark * stepSeconds };
  const gun = enemy.blackout && enemy.weapons.find(w => w.name === enemy.blackout!.weapon);
  if (!gun || enemy.hull <= 0) return;
  const until = (gun.cooldownSteps - gun.charge) * stepSeconds - (enemy.turned ? 0 : enemy.blackout!.seconds);
  return until > 0 && until <= 3 ? { in: until } : undefined;
}

function blackOut(state: BattleState, enemy: EnemyState): void {
  const { seconds } = enemy.blackout!;
  for (const reactor of [...state.reactors, enemy.reactor]) {
    limitOutput(reactor, { reduction: reactor.energyPerSecond / 2, seconds });
  }
  enemy.dark = steps(seconds);
  if (!enemy.turned) return;
  enemy.shieldPoints = 0;
  enemy.shieldCharge = 0;
  enemy.shieldPause = steps(seconds);
}

function darken(state: BattleState, enemy: EnemyState): void {
  if (enemy.dark && --enemy.dark === 0) delete enemy.dark;
  const gun = enemy.blackout && enemy.weapons.find(w => w.name === enemy.blackout!.weapon);
  if (!gun || enemy.hull <= 0 || enemy.turned || enemy.dimmed) return;
  if (gun.cooldownSteps - gun.charge > steps(enemy.blackout!.seconds) + epsilon) return;
  enemy.dimmed = true;
  blackOut(state, enemy);
}

function chargeEnemy(enemy: EnemyState): void {
  const faster = haste(enemy);
  if (enemy.faction?.rule.kind === "momentum") enemy.fought = (enemy.fought ?? 0) + 1;
  for (const gun of enemy.weapons) if (gun.precharged) gun.charge += chargeRate(gun);
  const users = enemy.weapons.filter(w => armed(w) && !w.stunLeft && !w.precharged);
  const power = chargeEnemyScreen(enemy, users.length);
  for (const weapon of users) {
    weapon.charge += power * chargeRate(weapon) * faster;
    if (weapon.launch && !weapon.droneHull && weapon.units && weapon.charge + epsilon >= weapon.cooldownSteps) {
      weapon.units--;
      weapon.droneHull = 2;
      weapon.charge = 0;
      weapon.cooldownSteps = steps(weapon.cooldownSeconds);
    }
  }
}

function turnBelowHalf(enemy: EnemyState): void {
  const rule = enemy.faction?.rule;
  if (rule?.kind === "paradeArmour" && !enemy.unarmoured && enemy.hull <= enemy.maxHull / 2) {
    enemy.unarmoured = true;
    enemy.plating = (enemy.plating ?? 0) - rule.plating;
  }
  if (enemy.blackout && !enemy.turned && enemy.hull <= enemy.maxHull / 2) {
    enemy.turned = true;
    enemy.note = enemy.blackout.note;
    return;
  }
  if (enemy.overdrive && !enemy.turned && enemy.hull <= enemy.maxHull / 2) {
    enemy.turned = true;
    delete enemy.shields;
    delete enemy.shieldStatus;
    enemy.shieldPoints = 0;
    enemy.shieldCharge = 0;
    const gun = enemy.overdrive;
    enemy.weapons = [{ ...gun, cooldownSteps: steps(gun.cooldownSeconds), charge: 0 }];
    enemy.note = gun.note;
    return;
  }
  if (!enemy.turned && enemy.hull > 0 && enemy.hull < enemy.maxHull / 2) {
    for (const gun of enemy.weapons) if (gun.launch?.reserve) {
      enemy.turned = true;
      gun.droneHull = 2;
      gun.cooldownSteps = steps(gun.cooldownSeconds);
      gun.charge = 0;
    }
  }
  const change = enemy.belowHalf;
  if (!change || enemy.turned || enemy.hull >= enemy.maxHull / 2) return;
  enemy.turned = true;
  for (const weapon of enemy.weapons) {
    if (weapon.name !== change.weapon) continue;
    if (change.shots) weapon.shots = change.shots;
    if (change.cooldownSeconds) {
      weapon.cooldownSeconds = change.cooldownSeconds;
      weapon.cooldownSteps = steps(change.cooldownSeconds);
    }
  }
}



function addHeat(target: Heat, stacks: number): void {
  if (stacks <= 0) return;
  if (!target.heat) target.heatWait = steps(1);
  target.heat += stacks;
}

/** Overheat goes straight to the hull: shields, plating and evasion don't stop it. */
function overheat(state: BattleState, on: "player" | "enemy", events: BattleEvent[], enemy = state.enemy): void {
  const target = on === "player" ? state : enemy;
  const controlled = on === "player" && state.devices.some((device) => device.running && device.job === "damageControl");
  if (!target.heat || --target.heatWait > 0) return;
  let damage = target.heat;
  target.heat = Math.max(0, target.heat - (controlled ? 2 : 1));
  target.heatWait = target.heat ? steps(1) : 0;
  if (on === "enemy") damage *= enemy.overheatFactor ?? 1;
  if (damage === 0) return;
  if (on === "player") state.damageTaken = (state.damageTaken ?? 0) + damage;
  target.hull -= damage;
  events.push({ type: "overheat", on, damage, ...(on === "enemy" && slot(state, enemy)) });
  if (on === "player") struck(state, events);
  else if (target.hull <= 0) destroyed(state, enemy);
}

/** Anything that stops damage before the hull. */
interface Layer {
  points: number;
  hardened?: boolean;
}

/**
 * Applies a shot that didn't miss. The layers take it in turn, unless it pierces, plating
 * takes from what reaches the hull, and overheat catches only once no shield is left.
 * `stopped` is the damage each layer took.
 */
function hit<T extends Layer>(
  attacker: Pick<Heat, "weakLeft"> & Pick<BattleState, "vulnerableFactor">,
  target: Heat & { hull: number },
  layers: readonly T[],
  plating: number,
  damage: number,
  { overheat: stacks = 0, piercing, breaker, vulnerableSeconds, weakSeconds, tender }:
    ShotTraits & { tender?: Extract<FactionRule, { kind: "slowCook" }> },
): { incoming: number; damage: number; absorbed: number; stopped: { layer: T; damage: number }[] } {
  // Weak on the attacker and Vulnerable on the target cancel.
  const factor = attacker.weakLeft ? (target.vulnerableLeft ? 1 : 0.75) : target.vulnerableLeft ? attacker.vulnerableFactor ?? 1.25 : 1;
  const incoming = Math.round(damage * factor);
  if (weakSeconds) target.weakLeft = (target.weakLeft ?? 0) + steps(weakSeconds);
  if (vulnerableSeconds) target.vulnerableLeft = (target.vulnerableLeft ?? 0) + steps(vulnerableSeconds);
  let left = incoming;
  let absorbed = 0;
  const stopped: { layer: T; damage: number }[] = [];
  for (const layer of layers) {
    if (left === 0) break;
    if (layer.points === 0 || (piercing && !layer.hardened)) continue;
    const perPoint = breaker && !layer.hardened ? 2 : 1;
    const taken = Math.min(layer.points, left * perPoint);
    // A point of damage that only half goes into a shield is spent all the same.
    const spent = Math.ceil(taken / perPoint);
    layer.points -= taken;
    absorbed += taken;
    left -= spent;
    stopped.push({ layer, damage: spent });
  }
  let through = left > 0 ? Math.max(1, left - plating) : 0;
  if (through && tender) through = Math.max(1, through - tender.less);
  target.hull -= through;
  if (layers.every((layer) => layer.points === 0)) {
    addHeat(target, stacks + (through && tender ? tender.overheat : 0));
  }
  return { incoming, damage: absorbed + through, absorbed, stopped };
}

const hampered = (enemy: EnemyState) =>
  enemy.reactor.brownouts !== undefined || enemyModules(enemy).some((module) => module.slowLeft || module.stunLeft);

export function volleyCost(state: BattleState, weapon: Pick<BattleWeapon, "ammoPerShot" | "freeEvery" | "volleys">): number {
  if (weapon.freeEvery && ((weapon.volleys ?? 0) + 1) % weapon.freeEvery === 0) return 0;
  if (weapon.ammoPerShot && state.hopper && (state.hopper.volleys + 1) % state.hopper.every === 0) return 0;
  const discount = state.breech && (state.breech.volleys + 1) % state.breech.every === 0;
  return Math.max(0, weapon.ammoPerShot - (discount ? 1 : 0));
}

function playerFires(state: BattleState, events: BattleEvent[]): void {
  for (const weapon of state.weapons) {
    // A volley under way finishes before the gun can start another.
    if (weapon.volley) {
      playerShot(state, weapon, events);
    } else {
      startVolley(state, weapon, events);
    }
    if (state.outcome) return;
  }
}

/** Pays for a volley, settles what it will do and lets the first shot go. */
function startVolley(state: BattleState, weapon: BattleWeapon, events: BattleEvent[]): void {
  const charged = weapon.energyPerShot === 0 ? weapon.cooldownSteps : weapon.energyPerShot;
  if (weapon.stunLeft || (weapon.release ? !weapon.releasing : weapon.charge < charged - epsilon)) return;
  // An Echo barrel holds its charge until there is something to repeat.
  if (weapon.echo && !takeEcho(state, weapon)) return;
  const volley = volleyOf(weapon);
  delete weapon.releasing;
  const cost = volleyCost(state, weapon);
  if (cost > state.ammo) {
    weapon.ramp = 0;
    if (weapon.second) weapon.second.ramp = 0;
    return;
  }
  state.ammo -= cost;
  const freeVolley = weapon.freeEvery && ((weapon.volleys ?? 0) + 1) % weapon.freeEvery === 0;
  if (weapon.freeEvery) weapon.volleys = (weapon.volleys ?? 0) + 1;
  // A volley that was free anyway advances no other counter.
  const hopped = !freeVolley && !!weapon.ammoPerShot && !!state.hopper && ++state.hopper.volleys % state.hopper.every === 0;
  if (state.breech && weapon.ammoPerShot && !freeVolley && !hopped) state.breech.volleys++;
  const shots = volley.shots + extraShots(state, weapon, weapon);
  const ramped = rampedDamage(weapon, volley.damage);
  weapon.charge = 0;
  jump(state, weapon);
  // A volley commits to one target. Remaining projectiles cannot spill onto the hull.
  weapon.volley = {
    left: shots,
    next: 0,
    damage: ramped,
    ...(volley.overheat && { overheat: volley.overheat }),
    enemyIndex: weapon.enemyIndex ?? 0,
    ...(weapon.targetDrone && weapon.droneIndex !== undefined && { droneIndex: weapon.droneIndex }),
  };
  if (!weapon.echo) state.lastVolley = echoOf(weapon, ramped, shots, volley.overheat);
  splinter(state, weapon, events);
  playerShot(state, weapon, events);
}

/** What was fired: the damage and shots it left with, so ramps and full stores aren't counted twice. */
function echoOf(weapon: BattleWeapon, damage: number, shots: number, overheat: number | undefined): Echoed {
  const { ammoPerShot, trait, firstHit, leech, slow, stun, brownout, vulnerableSeconds, weakSeconds, piercing, second } = weapon;
  const settled = trait?.kind === "ramp" || trait?.kind === "extraShotAtFullEnergy" ? undefined : trait;
  return {
    from: weapon.name,
    barrel: { name: weapon.name, damage, shots, ammoPerShot, trait: settled, firstHit, leech, slow, stun, brownout,
      vulnerableSeconds, weakSeconds, overheat, piercing, ramp: 0 },
    ...(second && { second: { ...second, ramp: 0 } }),
  };
}

/** Loads the Echo barrel with the last volley, under its own name. */
function takeEcho(state: BattleState, weapon: BattleWeapon): boolean {
  const last = state.lastVolley;
  if (!last) return false;
  const { name } = weapon;
  Object.assign(weapon, last.barrel, { name });
  if (last.second) weapon.second = { ...last.second, name };
  else delete weapon.second;
  return true;
}

/** A Splinter graft: half the volley's damage at once on every ship and drone that isn't aimed at. */
function splinter(state: BattleState, weapon: BattleWeapon, events: BattleEvent[]): void {
  if (!weapon.splinter) return;
  const volley = weapon.volley!;
  const half = Math.max(1, Math.floor(volleyDamage(weapon) / 2));
  opponents(state).forEach((enemy, index) => {
    if (enemy.hull <= 0) return;
    const aimed = index === volley.enemyIndex;
    enemy.weapons.forEach((drone, at) => {
      if (!drone.droneHull || (aimed && volley.droneIndex === at)) return;
      hitDrone(state, weapon, enemy, at, half, events);
    });
    if (aimed && volley.droneIndex === undefined) return;
    const up = enemyScreen(enemy);
    const screen = { points: up };
    const taken = hit(state, enemy, [screen], enemy.plating ?? 0, half, { piercing: weapon.piercing });
    enemy.shieldPoints -= up - screen.points;
    events.push({ type: "shot", ...slot(state, enemy), by: "player", name: weapon.name,
      damage: taken.damage, ...(taken.absorbed && { absorbed: taken.absorbed }) });
    if (enemy.hull <= 0) killed(state, weapon, enemy);
  });
}

/** A gun's own kill of a ship. */
function killed(state: BattleState, weapon: BattleWeapon, enemy: EnemyState): void {
  if (weapon.grows) grow(weapon);
  mendFromKill(state, weapon);
  destroyed(state, enemy);
}

function mendFromKill(state: BattleState, weapon: BattleWeapon): void {
  if (weapon.killRepair) state.hull = Math.min(state.maxHull, state.hull + weapon.killRepair);
}

/** A second of charge is what a gun gains in a second at full power. */
function jump(state: BattleState, from: BattleWeapon): void {
  for (const { uid, steps: gained } of from.jumps ?? []) {
    const gun = state.weapons.find((weapon) => weapon.uid === uid)!;
    load(gun, ((gun.energyPerShot || gun.cooldownSteps) / gun.cooldownSteps) * gained);
  }
}

/** Chain reaction: every kill loads every gun part of the way. */
function chain(state: BattleState): void {
  if (!state.chain) return;
  for (const gun of state.weapons) load(gun, (gun.energyPerShot || gun.cooldownSteps) * state.chain);
}

/** Charge that comes from elsewhere. A stunned or released gun takes none. */
function load(gun: BattleWeapon, charge: number): void {
  if (gun.stunLeft || gun.releasing) return;
  gun.charge = Math.min(gun.energyPerShot || gun.cooldownSteps, gun.charge + charge);
}

/** The shields that a slow gun's volley feeds get their points once it has all left. */
function endVolley(state: BattleState, weapon: BattleWeapon): void {
  delete weapon.volley;
  for (const shield of state.shields) {
    const trigger = shield.restores;
    if (typeof trigger === "object" && !shield.stunLeft && weapon.baseCooldownSeconds >= trigger.minCooldown) {
      shield.points = Math.min(shield.capacity, shield.points + trigger.points);
    }
  }
}

function playerShot(state: BattleState, weapon: BattleWeapon, events: BattleEvent[]): void {
  const volley = weapon.volley!;
  const enemy = opponents(state)[volley.enemyIndex]!;
  // Whatever is left of a volley at a wreck is lost.
  if (enemy.hull <= 0 || volley.left <= 0) return nextBarrel(state, weapon);
  const index = volley.next;
  weapon.volley = { ...volley, left: volley.left - 1, next: index + 1 };
  // A volley whose drone is already down takes the next live one, or the hull (T255).
  let target = volley.droneIndex === undefined ? undefined : enemy.weapons[volley.droneIndex];
  if (volley.droneIndex !== undefined && !target?.droneHull) {
    target = enemy.weapons.find(w => w.droneHull);
    if (target) weapon.volley.droneIndex = enemy.weapons.indexOf(target);
    else delete weapon.volley.droneIndex;
  }
  shootAt(state, weapon, enemy, target, index, events);
  if (weapon.volley!.left === 0 || enemy.hull <= 0) nextBarrel(state, weapon);
}

/** A fused gun's second volley follows the first, at the same target. */
function nextBarrel(state: BattleState, weapon: BattleWeapon): void {
  const volley = weapon.volley!;
  const { second } = weapon;
  if (!second || volley.second || opponents(state)[volley.enemyIndex]!.hull <= 0) return endVolley(state, weapon);
  const ramped = rampedDamage(second, second.damage);
  weapon.volley = {
    enemyIndex: volley.enemyIndex, ...(volley.droneIndex !== undefined && { droneIndex: volley.droneIndex }),
    ...(second.overheat && { overheat: second.overheat }),
    left: second.shots + extraShots(state, weapon, second), next: 0, damage: ramped, second: true,
  };
}

/** A ramping gun's damage for this volley, building it up for the next. */
function rampedDamage(gun: Pick<Barrel, "damage" | "trait" | "ramp">, damage: number): number {
  const { trait } = gun;
  if (trait?.kind !== "ramp") return damage;
  // An upgrade can put the first hit above where the ramp stops.
  const ramped = Math.max(gun.damage, Math.min(trait.max, gun.damage + gun.ramp));
  gun.ramp += trait.step;
  return ramped;
}

function extraShots(state: BattleState, weapon: BattleWeapon, gun: Pick<Barrel, "trait">): number {
  const reactor = state.reactors.find((candidate) => candidate.uid === weapon.reactorUid);
  const full = reactor !== undefined && reactor.energy >= reactor.energyCap - epsilon;
  return gun.trait?.kind === "extraShotAtFullEnergy" && full ? 1 : 0;
}

function shootAt(
  state: BattleState,
  weapon: BattleWeapon,
  enemy: EnemyState,
  target: EnemyState["weapons"][number] | undefined,
  index: number,
  events: BattleEvent[],
): void {
  const volley = weapon.volley!;
  const gun: Barrel = volley.second ? weapon.second! : weapon;
  const { trait } = gun;
  // A second volley's shots are counted on from the first's.
  const nth = index + (volley.second ? weapon.shots : 0);
  const hurt = enemy.hull < enemy.maxHull / 2;
  const open = enemyScreen(enemy) === 0;
  const holds =
    (trait?.kind === "bonusBelowHalfHull" && hurt) || (trait?.kind === "bonusNoShields" && open);
  let damage = volley.damage + (holds ? trait.damage : 0) + (index === 0 ? gun.firstHit ?? 0 : 0);
  if (trait?.kind === "bonusPerShieldPoint") damage += Math.min(trait.max, shieldPoints(state));
  if (trait?.kind === "bonusPerOverheat") damage += Math.min(trait.max, trait.damage * enemy.heat);
  weapon.fired = (weapon.fired ?? 0) + 1;
  for (const beat of state.rhythm ?? []) if (weapon.fired % beat.every === 0) damage += beat.damage;
  if (enemy.opening) damage += Math.ceil(damage / 2);
  damage += state.feint ?? 0;
  for (const device of state.devices) if (device.running && device.job === "targeting") damage += device.damage ?? 0;
  if (hampered(enemy)) damage += state.opportunity ?? 0;
  delete state.feint;
  // Rolled only on a ship that has the upgrade, so it changes no other fight.
  const crit = !!state.crit && roll(state, state.crit.chance);
  if (crit) damage *= state.crit!.factor;
  const event = { type: "shot", ...slot(state, enemy), by: "player", name: gun.name, ...(nth && { nth }),
    ...(crit && { crit: true as const }) } as const;
  if (target) {
    hitDrone(state, weapon, enemy, enemy.weapons.indexOf(target), damage, events, event);
    return;
  }
  if (roll(state, enemy.evasion ?? 0)) {
    events.push({ ...event, damage, missed: true });
    return;
  }
  const up = enemyScreen(enemy);
  const shielded = up > 0;
  const breaker = trait?.kind === "breaker" ? trait : undefined;
  const screen = { points: up };
  const traits = { ...gun, overheat: volley.overheat, breaker: breaker !== undefined };
  const taken = hit(state, enemy, [screen], enemy.plating ?? 0, damage, traits);
  if (state.gel && gun.overheat && !screen.points && ++state.gel.hits % state.gel.every === 0) {
    addHeat(enemy, state.gel.bonus);
  }
  if (state.focus && !gun.ammoPerShot && !gun.piercing && screen.points > 0) {
    const stripped = Math.min(screen.points, state.focus);
    screen.points -= stripped;
    taken.absorbed += stripped;
    taken.damage += stripped;
  }
  if (gun.slow) affectModules(state, enemyModules(enemy), gun.slow, "slowLeft");
  if (gun.stun) affectModules(state, enemyModules(enemy), gun.stun, "stunLeft");
  if (gun.brownout) limitOutput(enemy.reactor, gun.brownout);
  enemy.shieldPoints -= up - screen.points;
  if (breaker && shielded && screen.points === 0) enemy.shieldPause = steps(breaker.pauseSeconds);
  events.push({ ...event, damage: taken.damage, ...(taken.absorbed && { absorbed: taken.absorbed }) });
  // Only what got past the shields counts as hull damage.
  if (gun.leech && taken.damage > taken.absorbed) state.hull = Math.min(state.maxHull, state.hull + gun.leech);
  if (enemy.hull <= 0) killed(state, weapon, enemy);
}

/** A shot at a drone, and what follows if it brings it down. */
function hitDrone(state: BattleState, weapon: BattleWeapon, enemy: EnemyState, at: number, damage: number,
  events: BattleEvent[], shot?: Extract<BattleEvent, { type: "shot" }> | Omit<Extract<BattleEvent, { type: "shot" }>, "damage">): void {
  const target = enemy.weapons[at]!;
  const dealt = Math.min(target.droneHull!, Math.round(damage * (state.weakLeft ? 0.75 : 1)));
  target.droneHull! -= dealt;
  events.push({ ...(shot ?? { type: "shot", ...slot(state, enemy), by: "player", name: weapon.name }),
    damage: dealt, droneHit: true, droneIndex: at });
  if (target.droneHull) return;
  mendFromKill(state, weapon);
  chain(state);
  target.charge = 0;
  target.cooldownSteps = steps(target.launch!.seconds);
  // Guns aimed here, a volley's later shots included, take the next live drone, or the hull (T255).
  const next = enemy.weapons.find(w => w.droneHull);
  const place = opponents(state).indexOf(enemy);
  for (const aimed of state.weapons) {
    if ((aimed.enemyIndex ?? 0) === place && aimed.droneIndex !== undefined && enemy.weapons[aimed.droneIndex] === target) {
      if (next) aimed.droneIndex = enemy.weapons.indexOf(next);
      else {
        delete aimed.targetDrone;
        delete aimed.droneIndex;
      }
    }
  }
}

/** One more damage and one more second of cooldown, at the same draw of energy a second. */
function grow(weapon: BattleWeapon): void {
  const second = steps(1);
  weapon.kills = (weapon.kills ?? 0) + 1;
  weapon.damage++;
  weapon.energyPerShot += weapon.energyPerShot / weapon.cooldownSteps * second;
  weapon.cooldownSteps += second;
}

/** Compare sustained, fully powered damage. Seeded ties only consume randomness
 * when more than one live drone qualifies. */
function droneTarget(state: BattleState, weapon: EnemyWeapon) {
  const strongest = Math.max(0, ...state.weapons.map(w => volleyDamage(w) / (w.cooldownSteps * stepSeconds)));
  const drones = state.devices.flatMap(d => {
    const drone = d.drone;
    if (!drone?.active) return [];
    const attack = drone.action;
    return weapon.antiDrone || (d.running && attack.kind === "strike" && attack.damage / attack.seconds > strongest)
      ? [drone] : [];
  });
  return drones.length > 1 ? shuffled(state, drones)[0] : drones[0];
}

/** The escort picks the first ship still flying. Screens, plating and evasion work against it too. */
function allyFires(state: BattleState, events: BattleEvent[]): void {
  const { ally } = state;
  if (!ally || ally.hull <= 0 || ++ally.weapon.charge < ally.weapon.cooldownSteps) return;
  ally.weapon.charge = 0;
  const enemy = opponents(state).find(e => e.hull > 0)!;
  const { name, damage } = ally.weapon;
  const event = { type: "shot", ...slot(state, enemy), by: "player", ally: true, name } as const;
  if (roll(state, enemy.evasion ?? 0)) {
    events.push({ ...event, damage, missed: true });
    return;
  }
  const up = enemyScreen(enemy);
  const screen = { points: up };
  const taken = hit(state, enemy, [screen], enemy.plating ?? 0, damage, {});
  enemy.shieldPoints -= up - screen.points;
  events.push({ ...event, damage: taken.damage, ...(taken.absorbed && { absorbed: taken.absorbed }) });
  if (enemy.hull <= 0) destroyed(state, enemy);
}

/** The ally missing the most hull gets it back. A support ship can't repair itself. */
function mend(state: BattleState, healer: EnemyState, amount: number, events: BattleEvent[]): void {
  const missing = (ship: EnemyState) => ship.maxHull - ship.hull;
  const [ally] = opponents(state).filter(ship => ship !== healer && ship.hull > 0 && missing(ship) > 0)
    .sort((a, b) => missing(b) - missing(a));
  if (!ally) return;
  const restored = Math.min(amount, missing(ally));
  ally.hull += restored;
  events.push({ type: "mend", enemyIndex: opponents(state).indexOf(ally), amount: restored });
}

function enemyFires(state: BattleState, enemy: EnemyState, events: BattleEvent[]): void {
  for (const weapon of enemy.weapons) {
    // A volley under way finishes before the gun can start another.
    if (weapon.volley) enemyShot(state, enemy, weapon, events);
    else startEnemyVolley(state, enemy, weapon, events);
    if (state.outcome || enemy.hull <= 0) return;
  }
}

function startEnemyVolley(state: BattleState, enemy: EnemyState, weapon: EnemyState["weapons"][number], events: BattleEvent[]): void {
  if (weapon.stunLeft || weapon.charge + epsilon < weapon.cooldownSteps) return;
  weapon.charge = 0;
  if (enemy.blackout?.weapon === weapon.name) {
    delete enemy.dimmed;
    if (enemy.turned) blackOut(state, enemy);
  }
  if (weapon.mends) {
    mend(state, enemy, weapon.mends, events);
    return;
  }
  if (weapon.selfHeat) addHeat(enemy, weapon.selfHeat);
  if (weapon.followUpSeconds && !weapon.following) {
    weapon.following = true;
    weapon.cooldownSteps = steps(weapon.followUpSeconds);
  } else {
    weapon.following = false;
    weapon.cooldownSteps = steps(weapon.cooldownSeconds);
    if (weapon.openingSeconds) {
      enemy.opening = steps(weapon.openingSeconds) + 1;
      enemy.shieldPoints = 0;
      enemy.shieldCharge = 0;
    }
  }
  if (state.decoy) {
    delete state.decoy;
    weapon.volley = { left: weapon.shots, decoy: true };
  } else {
    // Some volleys go for the escort instead. Nothing is rolled without one.
    const ally = state.ally?.hull && roll(state, allyDraw) ? state.ally : undefined;
    const drone = ally ? undefined : droneTarget(state, weapon);
    const port = drone && state.devices.find(device => device.drone === drone);
    weapon.volley = { left: weapon.shots, ...(ally && { ally: true as const }), ...(port && { drone: port.uid }) };
  }
  enemyShot(state, enemy, weapon, events);
}

function enemyShot(state: BattleState, enemy: EnemyState, weapon: EnemyState["weapons"][number], events: BattleEvent[]): void {
  const volley = weapon.volley!;
  if (volley.left <= 1) delete weapon.volley;
  else weapon.volley = { ...volley, left: volley.left - 1 };
  if (volley.left <= 0) return;
  const ally = volley.ally ? state.ally : undefined;
  const target = volley.drone === undefined ? undefined : state.devices.find(device => device.uid === volley.drone)?.drone;
  // The rest of a volley at something already destroyed goes nowhere.
  if ((ally && !ally.hull) || (volley.drone !== undefined && !target?.active)) {
    delete weapon.volley;
    return;
  }
  const nth = Math.max(0, weapon.shots - volley.left);
  const event = { type: "shot", ...slot(state, enemy), by: "enemy", name: weapon.name, ...(nth && { nth }) } as const;
  if (volley.decoy) {
    events.push({ ...event, damage: weapon.damage, missed: true });
    return;
  }
  if (ally) {
    const damage = Math.min(ally.hull, Math.round(weapon.damage * (enemy.weakLeft ? 0.75 : 1)));
    ally.hull -= damage;
    events.push({ ...event, damage, ally: true });
    return;
  }
  if (target) {
    const damage = Math.min(target.hull, Math.round(weapon.damage * (enemy.weakLeft ? 0.75 : 1)));
    target.hull -= damage;
    events.push({ ...event, damage, droneHit: true });
    if (!target.hull) {
      target.active = false;
      target.charge = 0;
      target.elapsed = 0;
    }
    return;
  }
  if (state.chaff || roll(state, evasionOf(state))) {
    if (state.chaff) state.chaff--;
    chargeOnDodge(state);
    events.push({ ...event, damage: weapon.damage, missed: true });
    const feint = state.devices.find((drive) => drive.running && drive.feint)?.feint;
    if (feint) state.feint = feint;
    return;
  }
  const guard = state.devices.find(({ running, drone }) =>
    running && drone?.action.kind === "guard" && drone.elapsed >= steps(drone.action.seconds))?.drone;
  if (guard) {
    guard.elapsed = 0;
    events.push({ ...event, damage: weapon.damage, absorbed: weapon.damage });
    return;
  }
  // One of the shields that can stop it takes it first, and any rest goes to another.
  const working = state.shields.filter((shield) => !shield.stunLeft);
  const up = shuffled(state, working.filter((shield) => shield.points > 0 && (!weapon.piercing || shield.hardened)));
  // The upgrade's points are the last to go, and piercing shots skip them like any others.
  const plates = state.reactive && { points: state.reactive.points };
  const layers = [...up, ...(plates ? [plates as BattleShield] : []), ...working.filter((shield) => !up.includes(shield))];
  const rule = enemy.faction?.rule;
  const traits = rule?.kind === "slowCook" ? { ...weapon, tender: rule } : weapon;
  const taken = hit(enemy, state, layers, state.plating ?? 0, weapon.damage, traits);
  if (plates) state.reactive!.points = plates.points;
  let through = taken.damage - taken.absorbed;
  if (state.pads && through > 0) {
    const blocked = Math.min(state.pads.block, through);
    delete state.pads;
    state.padsSpent = true;
    state.hull += blocked;
    through -= blocked;
    taken.damage -= blocked;
  }
  if (through > 0) {
    state.damageTaken = (state.damageTaken ?? 0) + through;
    const { reactive } = state;
    if (reactive) reactive.points = Math.min(reactive.cap, reactive.points + reactive.gain);
  }
  if (rule?.kind === "itemised" && through > 0 && state.bill) {
    const amount = Math.min(rule.credits, state.bill.left);
    state.bill.left -= amount;
    state.bill.charged += amount;
  }
  events.push({ ...event, damage: taken.damage, ...(taken.absorbed && { absorbed: taken.absorbed }) });
  // The rest of the volley that set it off goes nowhere, or a second pellet would undo it at once.
  if (struck(state, events)) delete weapon.volley;
  if (state.outcome) return;
  if (state.counterclaim && through > 0) {
    enemy.hull -= through;
    events.push({ type: "shot", ...slot(state, enemy), by: "player", name: "Counterclaim", damage: through });
    if (enemy.hull <= 0) destroyed(state, enemy);
  }
  const charging = powered(state).filter(m => "energyPerShot" in m || !!m.drone || m.escapeStepsLeft !== undefined);
  if (weapon.slow) affectModules(state, charging, weapon.slow, "slowLeft");
  // Stun also stops modules that only pay upkeep.
  if (weapon.stun) affectModules(state, powered(state), weapon.stun, "stunLeft");
  if (weapon.brownout) for (const reactor of state.reactors) limitOutput(reactor, weapon.brownout);
  if (weapon.drain && taken.damage > taken.absorbed) {
    for (const reactor of state.reactors) reactor.energy -= Math.min(reactor.energy, weapon.drain);
  }
  shieldsAnswer(state, enemy, taken.incoming, taken.stopped.filter(({ layer }) => layer !== plates), events);
}

function advanceShield(shield: BattleShield, fraction: number) {
  const full = shield.energyPerShot || shield.cooldownSteps;
  shield.charge = Math.min(full, shield.charge + full * fraction);
}

function triggerFuse(shield: BattleShield) {
  if (shield.points || !shield.fuse) return;
  advanceShield(shield, shield.fuse);
  delete shield.fuse;
}

function chargeOnDodge(state: BattleState) {
  if (state.dynamo) {
    const room = (r: BattleReactor) => r.energyCap - r.energy;
    const emptiest = state.reactors.reduce<BattleReactor | undefined>((best, r) => (!best || room(r) > room(best) ? r : best), undefined);
    if (emptiest) emptiest.energy += Math.min(state.dynamo, room(emptiest));
  }
  for (const shield of state.shields) {
    const link = shield.slipstream;
    if (!link || shield.stunLeft || shield.points >= shield.capacity || state.step < (shield.nextDodgeCharge ?? 0)) continue;
    if (!state.devices.some(d => d.running && link.drives.includes(d.uid))) continue;
    advanceShield(shield, link.progress);
    shield.nextDodgeCharge = state.step + steps(link.seconds);
  }
}

/** What shields do with the damage they stopped. */
function shieldsAnswer(
  state: BattleState,
  enemy: EnemyState,
  damage: number,
  stopped: readonly { layer: BattleShield; damage: number }[],
  events: BattleEvent[],
): void {
  for (const { layer: shield, damage: took } of stopped) {
    triggerFuse(shield);
    const reactor = state.reactors.find((candidate) => candidate.uid === shield.reactorUid);
    if (shield.weakens && took > 0) enemy.weakLeft = (enemy.weakLeft ?? 0) + steps(shield.weakens);
    if (shield.siphon && reactor) reactor.energy = Math.min(reactor.energyCap, reactor.energy + shield.siphon * took);
    // The whole shot, so nothing went to another shield.
    if (shield.mirror && took === damage && enemy.hull > 0) {
      enemy.hull -= shield.mirror;
      events.push({ type: "shot", ...slot(state, enemy), by: "player", name: shield.name, damage: shield.mirror });
      if (enemy.hull <= 0) destroyed(state, enemy);
    }
    if (shield.bounce && took > 0 && enemy.hull > 0) {
      enemy.hull -= shield.bounce;
      events.push({ type: "shot", ...slot(state, enemy), by: "player", name: shield.name, damage: shield.bounce });
      if (enemy.hull <= 0) destroyed(state, enemy);
    }
  }
}

/** In an order picked by the seed. Nothing is drawn for one or none. */
function shuffled<T>(state: BattleState, entries: T[]): T[] {
  if (entries.length < 2) return entries;
  const rng = new Rng(state.rngState);
  for (let last = entries.length - 1; last > 0; last--) {
    const other = rng.int(0, last);
    [entries[last], entries[other]] = [entries[other]!, entries[last]!];
  }
  state.rngState = rng.state;
  return entries;
}

/** Rolls for a miss. Nothing is drawn without a chance, so those battles don't use the generator. */
function roll(state: BattleState, chance: number): boolean {
  if (chance === 0) return false;
  const rng = new Rng(state.rngState);
  const missed = rng.next() < chance;
  state.rngState = rng.state;
  return missed;
}

function deviceDemand(state: FlowState, drive: BattleDevice): number {
  if (drive.stunLeft || drive.allocation + epsilon < drive.upkeep) return 0;
  const drone = drive.drone;
  if (!drone) return drive.upkeep * stepSeconds;
  if (!drone.active) {
    if (!state.droneUnits) return 0;
    return Math.min((drone.launchEnergy - drone.charge) / chargeRate(drive), drive.upkeep * stepSeconds);
  }
  if (drone.action.kind === "repair" && drone.repairs >= drone.action.limit) return 0;
  return drive.upkeep * stepSeconds;
}

function canStrike(state: BattleState): boolean {
  return state.devices.some(({ drone, reactorUid, upkeep }) => {
    if (drone?.action.kind !== "strike" || (!drone.active && !state.droneUnits)) return false;
    const reactor = state.reactors.find(r => r.uid === reactorUid);
    if (!reactor) return false;
    const remaining = (steps(drone.action.seconds) - drone.elapsed) * stepSeconds * upkeep;
    const launch = drone.active ? 0 : drone.launchEnergy - drone.charge;
    return reactor.energy + reactor.fuelLeft + state.fuel * reactor.energyPerFuel + epsilon >= remaining + launch;
  });
}

function actDrones(state: BattleState, events: BattleEvent[]): void {
  for (const drive of state.devices) {
    const { drone, running, name } = drive;
    if (!running || !drone?.active) continue;
    const { action } = drone;
    const interval = steps(action.seconds);
    if (drone.elapsed < interval || action.kind === "guard") continue;
    drone.elapsed = 0;
    if (action.kind === "shield") {
      const shield = state.shields.find(s => s.points < s.capacity);
      if (shield) shield.points++;
      continue;
    }
    if (action.kind === "repair") {
      if (state.hull < state.maxHull) {
        state.hull++;
        drone.repairs++;
      }
      continue;
    }
    const enemy = opponents(state).find(e => e.hull > 0)!;
    const event = { type: "shot", ...slot(state, enemy), by: "player", name } as const;
    if (roll(state, enemy.evasion ?? 0)) {
      events.push({ ...event, damage: action.damage, missed: true });
      continue;
    }
    const up = enemyScreen(enemy);
    const screen = { points: up };
    const taken = hit(state, enemy, [screen], enemy.plating ?? 0, action.damage, action);
    if (state.gel && action.overheat && !screen.points && ++state.gel.hits % state.gel.every === 0) {
      addHeat(enemy, state.gel.bonus);
    }
    enemy.shieldPoints -= up - screen.points;
    events.push({ ...event, damage: taken.damage, absorbed: taken.absorbed });
    if (enemy.hull <= 0) {
      destroyed(state, enemy);
      if (state.outcome) return;
    }
  }
}

function canEverFire(state: BattleState, weapon: BattleWeapon): boolean {
  if (volleyCost(state, weapon) > state.ammo) return false;
  if (weapon.release && weapon.charge >= releaseMinimum - epsilon) return true;
  if (weapon.energyPerShot === 0 || weapon.freeRate) return true;
  const reactor = state.reactors.find((candidate) => candidate.uid === weapon.reactorUid);
  return reactor !== undefined && (reactor.energy > epsilon || reactor.fuelLeft > epsilon || state.fuel > 0);
}
