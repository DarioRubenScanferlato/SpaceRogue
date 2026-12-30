/** The hulls of fixed, ungenerated player designs. Enemies are drawn by `fleet.ts`. */
import type { ShipDesign } from "../../game/ship";
import {
  any, box, canvas, outline, paint, part, poly, ramps, type Pixels, type Ramp,
} from "./pixels";

/** Where the grid's first cell sits in a hull picture. */
export const hullMargin = { left: 30, right: 56, top: 14, bottom: 14 };

const stripes: Record<string, Ramp> = { bulwark: "green", pathfinder: "cyan", hauler: "orange", kestrel: "yellow", manta: "purple" };

/** A hull round the grid: engines behind, a nose in front, and a dark slot for every cell. */
export function hullSprite(design: Pick<ShipDesign, "id" | "grid">): Pixels {
  const { left, right, top, bottom } = hullMargin;
  const columns = Math.max(...design.grid.map((row) => row.length));
  const rows = design.grid.length;
  const c = canvas(columns * 32 + left + right, rows * 32 + top + bottom);
  const cells = design.grid.flatMap((row, y) =>
    [...row].flatMap((ch, x): [number, number][] => (ch === "#" ? [[left + x * 32, top + y * 32]] : [])),
  );
  const last = Math.max(...cells.map(([x]) => x)) + 32;
  const middle = top + rows * 16;
  const height = rows * 32;
  for (const y of [middle - height / 4, middle + height / 4]) {
    part(c, "hull", box(left - 16, y - 8, 22, 16, 2));
    paint(c, ramps.cyan[1], poly([left - 16, y - 5], [1, y], [left - 16, y + 5]));
    paint(c, ramps.cyan[2], poly([left - 16, y - 3], [left - 24, y], [left - 16, y + 3]));
    paint(c, "ffffff", box(left - 20, y - 1, 4, 2));
  }
  // Trace the outside corners of each row. Armour bridges the gaps between rows.
  const bow = last + right - 5;
  const stripe = stripes[design.id] ?? "green";
  type Point = [number, number];
  const stern: Point[] = [];
  const prow: Point[] = [];
  for (const [i, row] of design.grid.entries()) {
    if (!row.includes("#")) continue;
    const y = top + i * 32;
    const back = left + row.indexOf("#") * 32 - 7;
    const front = left + (row.lastIndexOf("#") + 1) * 32 + 7;
    stern.push([back, y - 5], [back, y + 37]);
    prow.push([front, y - 5], [front, y + 37]);
  }
  // Drop inward turns on each side so a recessed row never cuts into the hull.
  function edge(points: Point[]): Point[] {
    const result: Point[] = [];
    for (const point of points) {
      while (result.length >= 2) {
        const a = result[result.length - 2]!;
        const b = result[result.length - 1]!;
        if ((b[0] - a[0]) * (point[1] - a[1]) < (b[1] - a[1]) * (point[0] - a[0])) break;
        result.pop();
      }
      result.push(point);
    }
    return result;
  }
  const armour = poly(...edge(stern), ...edge(prow.reverse()));
  const half = ({ hauler: 62, bulwark: 49, kestrel: 33, manta: 54 } as Record<string, number>)[design.id] ?? 38;
  const nose = poly([last - 40, middle - half], [last + 5, middle - half + 10],
    [bow, middle - 7], [bow, middle + 7], [last + 5, middle + half - 10], [last - 40, middle + half]);
  part(c, "steel", any(armour, nose, box(left - 9, middle - height / 4 - 10, 52, height / 2 + 20, 7)), { depth: 3 });
  for (const side of [-1, 1]) {
    const y = middle + side * (height / 2 + 5);
    const edge = side < 0 ? design.grid[0]! : design.grid[rows - 1]!;
    if (edge.includes("#")) {
      const start = left + edge.indexOf("#") * 32;
      const end = left + (edge.lastIndexOf("#") + 1) * 32;
      part(c, "hull", box(start, y - 4, end - start, 8, 3), { depth: 1 });
      paint(c, ramps[stripe][2], box(start + 5, y - 1, end - start - 10, 2));
      for (let x = start + 13; x < end - 6; x += 32) paint(c, outline, box(x, y - 3, 3, 6));
    }
    const engine = middle + side * height / 4;
    part(c, "hull", box(left - 13, engine - 11, 12, 22, 3));
    for (const dy of [-6, 0, 6]) paint(c, ramps.ice[1], box(left - 12, engine + dy - 1, 7, 2));
    part(c, stripe, poly([last + 3, middle + side * 4], [last + 3, middle + side * (half - 12)],
      [last + 12, middle + side * (half - 19)], [last + 12, middle + side * 4]), { depth: 1 });
  }
  part(c, "hull", poly([last + 14, middle - 14], [bow - 6, middle - 5], [bow - 6, middle + 5], [last + 14, middle + 14]));
  part(c, "cyan", poly([last + 18, middle - 9], [bow - 10, middle - 3], [bow - 10, middle + 3], [last + 18, middle + 9]), { depth: 1 });
  paint(c, ramps.ice[2], box(last + 23, middle - 4, 6, 2));
  for (const [x, y] of cells) part(c, "hull", box(x + 1, y + 1, 30, 30, 2), { depth: 1 });
  return c;
}

export { fleetSprite as enemySprite } from "./fleet";
