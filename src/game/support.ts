/** T200. A small ship that flies with a main enemy and helps it, at the price of some of the leader's hull. */
import type { Enemy } from "./battle";

export type SupportRole = "repair" | "jammer";

const roles = {
  repair: {
    id: "repair-tender", name: "Repair tender", note: "Support • Repairs its escort. Kill it first or outpace it.",
    /** Share of the leader's hull the leader keeps, and the size of the support ship against it. */
    lead: 0.75, hull: 0.25,
    weapon: { name: "Welding arm", damage: 0, shots: 1, cooldownSeconds: 8, mends: 2 },
  },
  jammer: {
    id: "jammer-picket", name: "Jammer picket", note: "Support • Its pulses cut your reactor output for a while.",
    lead: 0.72, hull: 0.22,
    weapon: { name: "Static lance", damage: 1, shots: 1, cooldownSeconds: 8, brownout: { reduction: 1, seconds: 3 } },
  },
} as const;

/** The leader, slimmed down to make room in the fight's budget, and its escort in the same fleet's colours. */
export function supportFleet(lead: Enemy, role: SupportRole): [Enemy, Enemy] {
  const { lead: share, hull, weapon, id, name, note } = roles[role];
  const frame = lead.frame!;
  const support: Enemy = {
    id, name, note, challenge: lead.challenge, rewards: lead.rewards,
    hull: Math.max(4, Math.round(lead.hull * hull)),
    drawing: ["..#", "###", "..#"],
    build: `${lead.build}-${role}`,
    weapons: [{ ...weapon }],
    frame: { faction: frame.faction, size: "Light", seed: (frame.seed + 1) >>> 0, output: 1, barrels: 1, support: true },
  };
  return [{ ...lead, hull: Math.round(lead.hull * share) }, support];
}
