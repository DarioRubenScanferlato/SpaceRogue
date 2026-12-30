/** T201. A rescued ship that flies with the player: about as strong as a support ship, and on its own. */

/** Who is flying with the player. It repairs between fights, so only its identity is saved. */
export interface Escort {
  name: string;
  seed: number;
}

export interface AllyState extends Escort {
  hull: number;
  maxHull: number;
  weapon: { name: string; damage: number; cooldownSteps: number; charge: number };
}

const names = ["Tern", "Sandpiper", "Petrel", "Dunlin", "Kittiwake"] as const;
/** Chance that an enemy volley goes for the escort while it is alive. */
export const allyDraw = 0.2;

export function newEscort(seed: number): Escort {
  return { name: names[seed % names.length]!, seed };
}

export function newAlly(escort: Escort): AllyState {
  return { ...escort, hull: 6, maxHull: 6, weapon: { name: `${escort.name}'s gun`, damage: 1, cooldownSteps: 50, charge: 0 } };
}
