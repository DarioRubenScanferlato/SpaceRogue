/** Seeded builds of one enemy, so meeting it again is not the same fight (T162, D43). */
import type { Enemy } from "./battle";
import { Rng } from "./rng";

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
