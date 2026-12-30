/** T258. The player hull's shape, shared by the deck rules and the drawing, so a cell that is
 * legal is also inside the picture. All numbers are pixels of the 76 by 48 hull sheet. */
import { type Deck, hashString, HullRng, MID, clamp, pressureHull, starterGenes } from "./hull";

export function playerFrame(seed: number) {
  const hull = pressureHull(seed, starterGenes(seed));
  const { tailX, noseX, bodyLen, baseHW, hullHW, genes } = hull;
  // One bell at the stern is all a starter has. The deck begins just ahead of it.
  const rear = Math.max(1, tailX - 3);
  const engine = { rear, front: rear + 5, half: 2 };
  // The same draws as the cockpit drawing, so the deck stops short of its aft end.
  const rng = new HullRng((seed ^ hashString("bridge" + genes.bridge)) >>> 0);
  const bx = clamp(noseX - Math.round(bodyLen * rng.range(0.08, 0.24)), tailX + 2, noseX - 1);
  const width = Math.max(1, hullHW[bx] || Math.round(baseHW * 0.6));
  const reach = [
    () => Math.min(2, Math.max(1, Math.round(width * 0.5))),
    () => 0,
    () => rng.int(4, 7) - 1,
    () => 1,
    () => 2,
  ][genes.bridge]!();
  // The generator roughens its outline by a pixel here and there. A starter's plating is whole,
  // or each nick would bite a cell out of the deck.
  const near = (values: number[], x: number) => values.slice(Math.max(0, x - 2), x + 3);
  const grown = hullHW.map((_, x) => Math.max(...near(hullHW, x)));
  const half = hullHW.map((width, x) => width && Math.max(width, Math.min(...near(grown, x))));
  return { ...hull, half, engine, aft: engine.front + 1, fore: bx - reach };
}

export type Frame = ReturnType<typeof playerFrame>;

/** True when a cell lies on the hull, between the engine and the cockpit, with `spare` pixels to the edge. */
export function insideFrame(frame: Frame, left: number, top: number, pitch: number, spare = 0): boolean {
  if (left < frame.aft || left + pitch > frame.fore) return false;
  const radius = Math.max(MID - top, top + pitch - MID);
  for (let x = left; x < left + pitch; x++) if ((frame.half[x] ?? 0) < radius + spare) return false;
  return true;
}

/** True for a cell of a starting weapon bay, out on a wing spar. */
export function insideBay({ seed, pitch }: Deck, left: number, top: number): boolean {
  const { bay } = pressureHull(seed, starterGenes(seed));
  return !!bay && pitch === 4 && (top === 4 || top === 40)
    && left >= bay.centre - 2 * bay.cells && left + 4 <= bay.centre + 2 * bay.cells;
}
