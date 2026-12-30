/** Seeded builds of one enemy, so meeting it again is not the same fight (T162, D43). */
import type { Enemy } from "./battle";
import { Rng } from "./rng";
import { supportFleet } from "./support";

export interface EnemyBuild {
  id: string;
  /** What the player is told. It names how this build attacks. */
  note: string;
  drawing: readonly string[];
  /** Multiplies the enemy's hull, so that later acts scale every build alike. */
  hull: number;
  /** Multiplies every gun's damage, shots and cooldown. */
  damage: number;
  shots: number;
  cooldown: number;
}

/** A number from a text, the same every time. */
function seedOf(text: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) hash = Math.imul(hash ^ text.charCodeAt(i), 0x01000193);
  return hash >>> 0;
}

export function buildEnemy(enemy: Enemy, build: EnemyBuild): Enemy {
  return {
    ...enemy,
    build: build.id,
    note: build.note,
    drawing: build.drawing,
    hull: Math.round(enemy.hull * build.hull),
    weapons: enemy.weapons.map((weapon) => ({
      ...weapon,
      damage: Math.max(1, Math.round(weapon.damage * build.damage)),
      shots: weapon.shots * build.shots,
      cooldownSeconds: weapon.cooldownSeconds * build.cooldown,
    })),
  };
}

/**
 * The build waiting at this encounter. It depends only on the map and the node, both of which come from the run seed,
 * so it takes nothing from the run's generator and the player's actions can't re-roll it.
 */
export function encounterEnemy(enemy: Enemy, encounter: string): Enemy {
  if (!enemy.builds) return enemy;
  const rng = new Rng(seedOf(`${enemy.id} ${encounter}`));
  return buildEnemy(enemy, rng.pick(enemy.builds));
}

const factions = {
  "scrapper-tender": "Scrappers", "scrap-skiff": "Scrappers", "ore-crawler": "Scrappers",
  "static-wisp": "Arc", "bastion-picket": "Arc",
  "cinder-moth": "Pyre", "pyre-carrier": "Pyre",
  "corsair-cutter": "Corsairs", "corsair-support": "Corsairs",
  "lancer-interceptor": "Lancers",
} as const;

export interface FleetFrame {
  faction: typeof factions[keyof typeof factions];
  size: "Light" | "Line" | "Heavy";
  seed: number;
  output: number;
  barrels: number;
  /** A small escort, drawn at half the size (T200). */
  support?: true;
}

/** Roll the chassis and battery separately. A bigger frame buys armour at the cost of sustained power. */
export function generateEnemy(base: Enemy, seed: number): Enemy {
  if (!Object.hasOwn(factions, base.id) || base.overdrive) return base;
  const faction = factions[base.id as keyof typeof factions];
  const rng = new Rng(seed);
  const mass = rng.int(-1, 1);
  const size = mass < 0 ? "Light" : mass > 0 ? "Heavy" : "Line";
  const output = base.weapons.length - (mass === 1 ? 0.1 : 0);
  const weapons = base.weapons.map(gun => {
    if (gun.launch) return gun;
    // Split only plain even hits. Never multiply a status effect or change the half-hull trigger.
    const split = gun.damage % 2 === 0 && !gun.overheat && !gun.drain && rng.next() < 0.5;
    const tempo = rng.int(-1, 1);
    return {
      ...gun, damage: split ? gun.damage / 2 : gun.damage, shots: split ? gun.shots * 2 : gun.shots,
      cooldownSeconds: gun.cooldownSeconds + tempo * 0.5 + (mass === -1 ? -0.5 : 0),
      ...(gun.followUpSeconds && { followUpSeconds: gun.followUpSeconds - tempo * 0.5 }),
    };
  });
  const barrels = weapons[0]!.shots;
  const width = Math.min(9, Math.max(5, base.drawing[0]!.length + mass + rng.int(-1, 1)));
  const height = Math.min(7, Math.max(4, base.drawing.length + mass + rng.int(-1, 1)));
  const drawing = Array.from({ length: height }, (_, i) => {
    const distance = Math.abs(i - (height - 1) / 2);
    const gun = barrels > 1 ? distance >= 1 && distance < 2 : i === Math.floor(height / 2);
    const inset = Math.min(width - 2, Math.floor(distance * (faction === "Lancers" ? 2 : 1)));
    return gun ? "WW" + "#".repeat(width - 2) : ".".repeat(inset) + "#".repeat(width - inset);
  });
  return {
    ...base, drawing, weapons, build: `fleet-${seed}`,
    frame: { faction, size, seed, output, barrels },
    hull: Math.round(base.hull * (1 + mass * 0.1)),
    ...(base.shields && { shields: { ...base.shields, restoreSeconds: base.shields.restoreSeconds - mass } }),
    ...(base.evasion && { evasion: (Math.round(base.evasion * 100) - mass * 5) / 100 }),
  };
}

/** T199. Use the existing node seed so changing the formation never consumes a run draw. */
export function encounterFleet(base: Enemy, node: { enemySeed: number; layer: number; elite?: boolean }) {
  const lead = generateEnemy(base, node.enemySeed);
  const roll = new Rng(node.enemySeed ^ 0x199).int(0, 9);
  if (node.layer <= 1 || node.elite || !lead.frame) return [lead] as const;
  if (roll < 4 && canSplit(lead)) return splitFleet(lead, roll === 0 ? 3 : 2);
  if (roll === 4 || roll === 5) return supportFleet(lead, roll === 4 ? "repair" : "jammer");
  return [lead] as const;
}

export function canSplit(lead: Enemy): boolean {
  return !!lead.frame && ["scrap-skiff", "ore-crawler", "lancer-interceptor", "bastion-picket", "corsair-support"].includes(lead.id);
}

/** Spread one encounter's hull budget across smaller ships. Focus fire removes guns
 * during the fight, so size each battery for the average number still afloat. */
export function splitFleet(lead: Enemy, count: 2 | 3): [Enemy, ...Enemy[]] {
  const frame = lead.frame!;
  const ship = (index: number): Enemy => {
    const weapons = lead.weapons.map(gun => {
      const volley = gun.damage * gun.shots;
      const damage = Math.max(1, Math.round(volley * 2 / (count + 1)));
      const scale = damage / volley * (count + 1) / 2;
      const stagger = 1 + (index - (count - 1) / 2) * 0.12;
      return {
        ...gun, damage, shots: 1,
        cooldownSeconds: Math.round(gun.cooldownSeconds * scale * stagger * 10) / 10,
        ...(gun.launch && { launch: { ...gun.launch, units: 1, seconds: gun.launch.seconds + (count === 3 ? 1.5 : 0) } }),
      };
    });
    return {
      ...lead, weapons, build: `${lead.build}-wing-${index}`,
      frame: { ...frame, seed: (frame.seed + index) >>> 0, barrels: 1 },
      hull: Math.floor(lead.hull / count) + Number(index < lead.hull % count),
      ...(lead.shields && { shields: {
        capacity: Math.ceil(lead.shields.capacity / count),
        restoreSeconds: lead.shields.restoreSeconds * count,
      } }),
    };
  };
  return [ship(0), ship(1), ...(count === 3 ? [ship(2)] : [])];
}
