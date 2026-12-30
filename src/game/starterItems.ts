/** D47: each offer brings one item. Sometimes it suits the ship's gun; when it doesn't, the hull makes up for it. */
import type { Rng } from "./rng";
import { cargoOverflow, cellsOf, maxHull, moduleOnShip, type Effect, type Item, type Ship } from "./ship";

/** Extra hull for a ship whose item works no better on it than on any other. */
export const compensation = 3;

const modulesOf = (ship: Ship) => ship.installed.map((owned) => moduleOnShip(ship, owned));

/** Whether the effect does anything with what the ship starts with. */
function helps(ship: Ship, effect: Effect): boolean {
  const modules = modulesOf(ship);
  switch (effect.kind) {
    case "harmonizer": return modules.some(m => m.type === "shield");
    case "charts": return modules.some(m => m.type === "weapon" && !!m.vulnerableSeconds);
    case "trace": return modules.some(m => m.type === "weapon" && !!(m.vulnerableSeconds || m.slow || m.stun || m.brownout || m.weakSeconds));
    case "microCharge": return modules.some(m => m.type === "weapon" && m.energyPerShot > 0 && cellsOf(m.shape).length === 1);
    case "focus": return modules.some(m => m.type === "weapon" && !m.ammoPerShot);
    case "gel": return modules.some(m => m.type === "weapon" && !!m.overheat);
    case "breech":
    case "kineticWeapons": return modules.some((m) => m.type === "weapon" && m.ammoPerShot > 0);
    case "energyWeapons": return modules.some((m) => m.type === "weapon" && m.energyPerShot > 0);
    case "overheatStacks": return modules.some((m) => m.type === "weapon" && !!m.overheat);
    case "shieldCapacity": return modules.some((m) => m.type === "shield");
    case "largeReactor": return modules.some((m) => m.type === "reactor" && cellsOf(m.shape).length >= effect.cells);
    case "largeHull": return modules.some((m) => cellsOf(m.shape).length >= effect.cells);
    case "dynamo": return modules.some((m) => m.type === "thrusters");
    // A starting ship carries no Scrap.
    case "pads": return false;
    default: return true;
  }
}

/** Whether the item works especially well with the starting gun or reactor. */
function suits(ship: Ship, item: Item): boolean {
  const slow = modulesOf(ship).some((m) => m.type === "weapon" && m.cooldownSeconds >= 5);
  return item.effects.some((effect) =>
    effect.kind === "overheatStacks" || effect.kind === "largeReactor" || (effect.kind === "precharge" && slow));
}

/** Gives each offer a different item from the pool, drawn with the seed. */
export function addStarterItems(offers: readonly Ship[], pool: readonly Item[], fuel: number, rng: Rng): Ship[] {
  const taken = new Set<string>();
  return offers.map((ship) => {
    const fits = pool.filter((item) => !taken.has(item.id) &&
      // A part the item can't act on rules it out, and so does a hold too small for the starting fuel.
      item.effects.every((effect) => effect.kind === "maxHull" || helps(ship, effect)) &&
      !cargoOverflow({ ...ship, items: [{ uid: ship.nextUid, item }] }, { fuel, ammo: 0, goods: [] }));
    if (!fits.length) return ship;
    const item = rng.pick(fits as [Item, ...Item[]]);
    taken.add(item.id);
    const extra = suits(ship, item) ? 0 : compensation;
    const given: Ship = {
      ...ship,
      design: { ...ship.design, maxHull: ship.design.maxHull + extra },
      items: [{ uid: ship.nextUid, item }],
      nextUid: ship.nextUid + 1,
    };
    return { ...given, hull: maxHull(given) };
  });
}
