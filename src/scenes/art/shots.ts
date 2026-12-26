/** What a weapon's shot looks like in a fight. Only a picture: it changes nothing about the fight. */

export type ShotKind = "beam" | "slug" | "needles" | "lance" | "flare" | "ring";

export interface ShotLook {
  kind: ShotKind;
  colour: number;
}

interface Weapon {
  name: string;
  shots: number;
  ammoPerShot?: number;
  overheat?: number;
  piercing?: boolean;
  trait?: { kind: string };
}

/** Weapons whose traits don't say enough. */
const named: Record<string, ShotLook> = {
  "Pulse laser": { kind: "beam", colour: 0xe43b44 },
  "Ion cannon": { kind: "beam", colour: 0x2ce8f5 },
  "Rail driver": { kind: "slug", colour: 0xfee761 },
  "Cascade beam": { kind: "beam", colour: 0xb55088 },
  "Needle laser": { kind: "beam", colour: 0x63c74d },
  "Siege lance": { kind: "lance", colour: 0xf6757a },
  "Rivet gun": { kind: "slug", colour: 0xc0cbdc },
  "Arc emitter": { kind: "beam", colour: 0x2ce8f5 },
  "Mining laser": { kind: "beam", colour: 0xf77622 },
  "Split beam": { kind: "beam", colour: 0x87edff },
  "Tar launcher": { kind: "slug", colour: 0xa2e967 },
  "Leech beam": { kind: "beam", colour: 0xc98fff },
  "Twin autogun": { kind: "needles", colour: 0xfeae34 },
  "Pulse emitter": { kind: "ring", colour: 0x2ce8f5 },
};

export function lookOf(weapon: Weapon): ShotLook {
  const own = named[weapon.name];
  if (own) return own;
  if (weapon.piercing) return { kind: "lance", colour: 0xffffff };
  if (weapon.overheat || weapon.trait?.kind === "bonusPerOverheat") return { kind: "flare", colour: 0xf77622 };
  if (weapon.trait?.kind === "breaker" || weapon.trait?.kind === "bonusPerShieldPoint") return { kind: "ring", colour: 0x2ce8f5 };
  if (weapon.ammoPerShot) return { kind: weapon.shots > 1 ? "needles" : "slug", colour: 0xfeae34 };
  return { kind: "beam", colour: 0xe43b44 };
}
