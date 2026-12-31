/** T303. Ship parts: what a station or an encounter adds to the hull. A ship holds at most one of
 * each type, and another of the same type replaces it (D64). The part's cells and bonus leave with
 * it, and whatever stood on those cells moves to free ones, or else into cargo. */
import { attachPerk, attachReward } from "./refit";
import { Rejected } from "./rejected";
import {
  baseModule, cargoPerModuleCell, cargoRoom, cellsOf, coveredCells, firstPlacement, maxHull, removeDeckCells,
  type Fitting, type Hold, type InstalledModule, type Module, type OwnedModule, type Perk, type Ship,
} from "./ship";

export type PartType = Exclude<Fitting, "pod">;

export const partNames: Record<PartType, string> = { wing: "Wings", drive: "Thrusters", mount: "Weapon racks" };

/** A part on offer: one that brings a module on new cells, or one that is an upgrade to the ship. */
export type PartOffer = { module: Module } | { perk: Perk };

export const typeOf = (offer: PartOffer): PartType => ("perk" in offer ? offer.perk.fitting : offer.module.fitting!);

/** The part of one type the ship holds, if any. Selling its module leaves the part on the hull. */
export function heldPart(ship: Ship, type: PartType, stationModules: readonly Module[]): { id: string; name: string } | undefined {
  const perk = ship.perks?.find(held => held.fitting === type);
  if (perk) return perk;
  const from = ship.design.parts?.find(part => part.kind === type && part.from && !part.fixed)?.from;
  return stationModules.find(module => module.id === from);
}

/** What taking a part would do. */
export interface PartPlan {
  /** The ship with the new part. A module that fits nowhere is left off it. */
  ship: Ship;
  replaced?: { id: string; name: string };
  /** Deck cells that leave with the replaced part. */
  cells: number;
  /** The replaced part's own module, which is its bonus and leaves with it. */
  lost?: string;
  /** Modules that stood on its cells: moved to free cells, or packed in cargo. */
  moved: string[];
  packed: string[];
  /** Why it can't be taken. */
  refusal?: string;
}

export function planPart(ship: Ship, offer: PartOffer, hold: Hold, stationModules: readonly Module[]): PartPlan {
  const type = typeOf(offer);
  const attach = (to: Ship) => ("perk" in offer ? attachPerk(to, offer.perk) : attachReward(to, offer.module));
  const replaced = heldPart(ship, type, stationModules);
  if (!replaced) return { ship: attach(ship), cells: 0, moved: [], packed: [] };

  const { deck, parts = [] } = ship.design;
  const leaving = parts.filter(part => part.kind === type && part.from);
  const onGrid = new Set(cellsOf(ship.design.grid).map(key));
  const cells = !deck ? [] : leaving.filter(part => !part.fixed).flatMap(part => part.cells)
    .map(c => ({ x: (c.x - deck.x) / deck.pitch, y: (c.y - deck.y) / deck.pitch }));
  const gone = new Set(cells.map(key));
  const lost = [...ship.installed, ...ship.stowed].filter(owned => owned.module.id === replaced.id);
  const stays = (owned: OwnedModule) => !lost.includes(owned);
  const aside = ship.installed.filter(owned => stays(owned) && coveredCells(owned).some(c => gone.has(key(c))));
  const kept: Ship = {
    ...ship,
    installed: ship.installed.filter(owned => stays(owned) && !aside.includes(owned)),
    stowed: ship.stowed.filter(stays),
    ...(ship.perks && { perks: ship.perks.filter(perk => perk.id !== replaced.id) }),
    design: { ...ship.design, parts: parts.filter(part => !leaving.includes(part)) },
  };

  let after = attach(removeDeckCells(kept, cells));
  const moved: string[] = [], packed: string[] = [], stranded: string[] = [];
  const size = (owned: InstalledModule) => cellsOf(owned.module.shape).length;
  // The largest first, while there is still room in one piece.
  for (const owned of [...aside].sort((a, b) => size(b) - size(a))) {
    const { x, y, rotation, ...loose } = owned;
    const { name } = baseModule(owned);
    // It was already fitted, so the vow has nothing to say about where it goes.
    const spot = firstPlacement({ ...after, vow: undefined }, owned.module);
    if (spot) {
      after = { ...after, installed: [...after.installed, { ...loose, ...spot }] };
      moved.push(name);
    } else if (cargoRoom(after, hold, "other") >= size(owned) * cargoPerModuleCell) {
      after = { ...after, stowed: [...after.stowed, loose] };
      packed.push(name);
    } else {
      stranded.push(name);
    }
  }

  const reactors = [...after.installed, ...after.stowed].some(owned => owned.module.type === "reactor");
  const refusal = lost.some(owned => owned.uid === ship.vow) ? "Your vow keeps that gun fitted"
    : stranded.length ? `No room on the deck or in cargo for ${stranded.join(" and ")}`
    : !reactors && lost.some(owned => owned.module.type === "reactor") ? `The ${replaced.name} is your only reactor`
    : ship.hull + maxHull(after) - maxHull(ship) <= 0 ? "Your hull would not survive without it"
    : undefined;
  return {
    ship: after, replaced, moved, packed, ...(lost[0] && { lost: baseModule(lost[0]).name }),
    cells: cells.filter(c => onGrid.has(key(c))).length,
    ...(refusal && { refusal }),
  };
}

export function takePart(ship: Ship, offer: PartOffer, hold: Hold, stationModules: readonly Module[]): Ship {
  const plan = planPart(ship, offer, hold, stationModules);
  if (plan.refusal) throw new Rejected(plan.refusal);
  return plan.ship;
}

const key = ({ x, y }: { x: number; y: number }) => `${x},${y}`;
