import type { PartPlan } from "../game/parts";

/** What taking a part costs in ship space: what it replaces, and where the modules on it end up. */
export function replacement({ replaced, cells, lost, moved, packed }: PartPlan): string | undefined {
  if (!replaced) return;
  const leaving = [cells ? `${cells} deck cells` : "", lost ? `the ${lost}` : ""].filter(Boolean);
  return [
    leaving.length
      ? `Replaces ${replaced.name}: ${leaving.join(" and ")} leave${leaving.length === 1 && !cells ? "s" : ""}.`
      : `Replaces ${replaced.name}: its bonus leaves.`,
    moved.length ? `Moved to free cells: ${moved.join(", ")}.` : "",
    packed.length ? `Packed in cargo: ${packed.join(", ")}.` : "",
  ].filter(Boolean).join(" ");
}
