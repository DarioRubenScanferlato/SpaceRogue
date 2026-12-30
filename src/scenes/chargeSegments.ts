/** Energy each mark of a charge bar stands for (T260). */
export const segmentEnergy = 0.5;

export interface Segment {
  /** Where it starts and how long it is, as parts of the whole cost. */
  from: number;
  size: number;
  /** How much of it is lit, 0 to 1. */
  lit: number;
}

/** A module's charge cost in half units, the last one shorter if something is left over. */
export function chargeSegments(cost: number, charge: number): Segment[] {
  if (cost <= 0) return [];
  const count = Math.ceil(cost / segmentEnergy - 1e-9);
  return Array.from({ length: count }, (_, i) => {
    const start = i * segmentEnergy;
    const length = Math.min(segmentEnergy, cost - start);
    return { from: start / cost, size: length / cost, lit: Math.max(0, Math.min(1, (charge - start) / length)) };
  });
}

/** How much of one cell of a module is lit, when the module fills from left to right. */
export const litOfCell = (fraction: number, columns: number, column: number) =>
  Math.max(0, Math.min(1, fraction * columns - column));
