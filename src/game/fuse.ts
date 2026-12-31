import { Rejected } from "./rejected";
import { baseModule, cellsOf, combineBarrels, maxHull, type InstalledModule, type Ship, type Weapon } from "./ship";

/** A Foundry twin keeps the larger gun's footprint (T296). */
export const fusedId = "fused-gun";

/** Guns a foundry can join. Held charges, growing guns, lone guns and twins don't share a trigger. A borrowed gun isn't yours to cut up. */
function fusable({ module, loan }: InstalledModule): boolean {
  return module.type === "weapon" && loan === undefined && !module.release && !module.grows && !module.loneFactor && !module.barrels && !module.echo;
}

/** Every two fitted guns that can become one, the one with more cells first. */
export function fusablePairs(ship: Ship): [InstalledModule, InstalledModule][] {
  const guns = ship.installed.filter(fusable);
  const size = (gun: InstalledModule) => cellsOf(gun.module.shape).length;
  return guns.flatMap((a, i) => guns.slice(i + 1).map((b): [InstalledModule, InstalledModule] => size(b) > size(a) ? [b, a] : [a, b]));
}

/** The gun two make. It can't be upgraded: each half keeps the rank it had. */
export function fusedGun(first: InstalledModule, second: InstalledModule): Weapon {
  const barrel = (owned: InstalledModule): Weapon => {
    const { rank, ...module } = baseModule(owned) as Weapon;
    // A Glass gunner's doubling stays with the half that had it.
    return owned.doubled ? { ...module, damage: module.damage * 2 } : module;
  };
  const one = barrel(first), two = barrel(second);
  const fused: Weapon = { ...one, id: fusedId, name: `${one.name} + ${two.name}`, price: one.price + two.price, barrels: [one, two] };
  return combineBarrels(fused, one, two);
}

export function fuseGuns(ship: Ship, firstUid: number, secondUid: number): Ship {
  const pair = fusablePairs(ship).find(([a, b]) =>
    (a.uid === firstUid && b.uid === secondUid) || (a.uid === secondUid && b.uid === firstUid));
  if (!pair) throw new Rejected("Those two guns can't be fused");
  const [first, second] = pair;
  const { doubled, kills, ...kept } = first;
  // A graft on either half stays with the pair.
  const graft = first.graft ?? second.graft;
  const installed = ship.installed.filter(owned => owned.uid !== second.uid)
    .map(owned => owned.uid === first.uid ? { ...kept, ...(graft && { graft }), module: fusedGun(first, second), upgrades: 0 } : owned);
  const after = { ...ship, installed };
  return { ...after, hull: ship.hull + maxHull(after) - maxHull(ship) };
}
