import type { Scene } from "phaser";
import type { Weapon, WeaponTrait } from "../game/ship";
import { colors } from "./theme";
import { addText } from "./ui";

// Seven-pixel pictograms remain distinct even without colour or an emoji font.
const icons = {
  hit: [8, 42, 28, 119, 28, 42, 8],
  shots: [0, 34, 17, 127, 17, 34, 0],
  time: [62, 73, 73, 79, 65, 65, 62],
  power: [12, 24, 48, 126, 12, 24, 48],
  ammo: [8, 28, 28, 62, 62, 62, 127],
  effect: [8, 28, 42, 73, 42, 28, 8],
};
const traits: Record<WeaponTrait["kind"], string> = {
  extraShotAtFullEnergy: "Extra shot at full power", bonusBelowHalfHull: "Bonus below half hull",
  bonusNoShields: "Exposed hull bonus", bonusPerShieldPoint: "Shield bonus",
  bonusPerOverheat: "Heat bonus", breaker: "Shield breaker", ramp: "Ramping damage",
};

export function weaponMetrics(w: Weapon) {
  const effects = [
    w.overheat && `+${w.overheat} Overheat`, w.piercing && "Piercing",
    w.slow && `Slow ${w.slow.seconds}s`, w.stun && `Stun ${w.stun.seconds}s`, w.weakSeconds && `Weak ${w.weakSeconds}s`, w.vulnerableSeconds && `Vulnerable ${w.vulnerableSeconds}s`,
    w.brownout && `Brownout −${w.brownout.reduction}/s · ${w.brownout.seconds}s`,
    w.trait && traits[w.trait.kind],
    w.release && "Hold, then release",
    w.loneFactor && `×${w.loneFactor} as the only gun`,
    w.exhaust && !w.overheat && `+${w.exhaust} Overheat beside jets`,
    w.grows && "Grows with each kill",
    w.second && `Then ${w.second.shots} × ${w.second.damage}`,
  ].filter(Boolean).join(" · ");
  const cost = w.ammoPerShot ? `${w.ammoPerShot} ammo` : `${w.energyPerShot} energy`;
  if (w.echo) return [
    { icon: "hit", label: "Repeats", color: 0xff6a4e },
    { icon: "shots", label: "Last volley", color: 0xffd76a },
    { icon: "time", label: `${w.cooldownSeconds}s cycle`, color: colors.route },
    { icon: "power", label: `${w.energyPerShot} energy`, color: colors.cost },
  ] as const;
  return [
    { icon: "hit", label: w.firstHit ? `${w.damage + w.firstHit} first` : `${w.release === "damage" ? "≤" : ""}${w.damage} / hit`, color: 0xff6a4e },
    { icon: "shots", label: `${w.release === "shots" ? "≤" : ""}${w.shots} shot${w.shots === 1 ? "" : "s"}`, color: 0xffd76a },
    { icon: "time", label: w.release ? `Full in ${w.cooldownSeconds}s` : `${w.cooldownSeconds}s cycle`, color: colors.route },
    { icon: w.ammoPerShot ? "ammo" : "power", label: cost, color: colors.cost },
    ...(effects ? [{ icon: "effect" as const, label: effects, color: colors.good }] : []),
  ] as const;
}

export function weaponStrip(scene: Scene, x: number, y: number, weapon: Weapon, card = false) {
  const g = scene.add.graphics();
  const offsets = [0, 80, 160, 253, 354];
  weaponMetrics(weapon).forEach(({ icon, label, color }, i) => {
    const left = x + (card ? i % 2 * 103 : offsets[i]!);
    const top = y + (card ? Math.floor(i / 2) * 23 : 0);
    g.fillStyle(color);
    icons[icon].forEach((bits, row) => {
      for (let col = 0; col < 7; col++) {
        if (bits & (64 >> col)) g.fillRect(left + 2 * col, top + 2 + 2 * row, 2, 2);
      }
    });
    const text = addText(scene, left + 20, top, label, 14);
    const width = i === 4 ? 176 : card ? 80 : offsets[i + 1]! - offsets[i]! - 23;
    if (text.width > width) text.setScale(width / text.width);
  });
}
