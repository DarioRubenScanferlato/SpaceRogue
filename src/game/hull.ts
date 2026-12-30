/** Geometry adapted from tools/pixel-art-spaceship-generator.zip.
 * Deck cells need structural support from the keel or a reinforced wing mount. */
import { Rng } from "./rng";

export class HullRng extends Rng {
  range(min: number, max: number) { return min + this.next() * (max - min); }
  chance(p: number) { return this.next() < p; }
  weighted<T>(items: readonly [T, number][]): T {
    let pick = this.next() * items.reduce((sum, [, weight]) => sum + weight, 0);
    for (const [value, weight] of items) {
      pick -= weight;
      if (pick < 0) return value;
    }
    return items[items.length - 1]![0];
  }
}

/** Deterministic hashing + PRNG helpers. Every ship derives from a single string seed. */

export function hashString(str: string): number {
  let h = 1779033703 ^ str.length;
  for (let i = 0; i < str.length; i++) {
    h = Math.imul(h ^ str.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return (h ^ (h >>> 16)) >>> 0;
}

export const paintCount = 12;
export const GRID_W = 76;
export const GRID_H = 48;
export const MID = GRID_H / 2; // rows MID-1 and MID straddle the centre axis

export type GeneKey = "hull" | "wing" | "drive" | "bridge" | "livery";
export type Genes = Record<GeneKey, number>;

export const GENE_LABELS: Record<GeneKey, string[]> = {
  hull: [
    "Needle spine",
    "Planar wedge",
    "Barge box",
    "Hunchback",
    "Twin boom",
    "Saucer",
    "Catamaran",
    "Spear",
    "Blockloader",
  ],
  wing: [
    "Delta plane",
    "Swept wing",
    "Straight bar",
    "Cranked wing",
    "Tapered plate",
    "Boom pylons",
    "Gull wing",
    "Forward canard",
    "Tail fins",
    "Bare hull",
  ],
  drive: [
    "Single bell",
    "Twin nacelle",
    "Triad stack",
    "Quad rack",
    "Rail array",
    "Twin stubs",
    "Split manifold",
  ],
  bridge: [
    "Blister dome",
    "Canopy strip",
    "Bridge block",
    "Sensor bulb",
    "Twin pods",
  ],
  livery: [
    "Bare plating",
    "Race stripes",
    "Panel wash",
    "Hazard chevrons",
    "Faction sigil",
    "Weathered",
    "Chrome edge",
    "Gunline",
  ],
};

/** Every silhouette a starter can have. The first of them are the generator's own, which enemies
 * and the studies share; the rest were added for starting ships (T266). */
export const starterHullLabels = [...GENE_LABELS.hull, "Hammerhead", "Dumbbell", "Ziggurat", "Teardrop"];

export const GENE_COUNTS: Record<GeneKey, number> = {
  hull: GENE_LABELS.hull.length,
  wing: GENE_LABELS.wing.length,
  drive: GENE_LABELS.drive.length,
  bridge: GENE_LABELS.bridge.length,
  livery: GENE_LABELS.livery.length,
};

export const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);

const HULL_PROFILES: [number, number][][] = [
  [
    [0, 0.5],
    [0.25, 0.95],
    [0.55, 1],
    [0.78, 0.62],
    [1, 0.06],
  ],
  [
    [0, 1],
    [0.5, 1],
    [1, 0.12],
  ],
  [
    [0, 0.95],
    [0.08, 1],
    [0.86, 1],
    [1, 0.84],
  ],
  [
    [0, 0.6],
    [0.28, 1.15],
    [0.62, 1],
    [1, 0.16],
  ],
  [
    [0, 0.85],
    [0.35, 1],
    [1, 0.35],
  ],
  [
    [0, 0.34],
    [0.16, 0.44],
    [0.44, 1.2],
    [0.74, 1.1],
    [1, 0.3],
  ],
  [
    [0, 1],
    [0.3, 1],
    [0.7, 0.9],
    [1, 0.46],
  ],
  [
    [0, 1.15],
    [0.18, 0.5],
    [0.72, 0.46],
    [1, 0.08],
  ],
  [
    [0, 1],
    [0.06, 1],
    [0.94, 1],
    [1, 0.95],
  ],
  // T266. Starting hulls only, in the order of starterHullLabels.
  // Hammerhead: a slim body under a broad, square head.
  [[0, 0.7], [0.6, 0.7], [0.66, 1.4], [0.9, 1.4], [1, 0.85]],
  // Dumbbell: two heavy ends and a waist.
  [[0, 1.3], [0.24, 1.3], [0.36, 0.55], [0.56, 0.55], [0.68, 1.25], [0.86, 1.25], [1, 0.4]],
  // Ziggurat: three square steps down to the bow.
  [[0, 1.4], [0.32, 1.4], [0.34, 1.05], [0.62, 1.05], [0.64, 0.7], [0.9, 0.7], [0.92, 0.3], [1, 0.3]],
  // Teardrop: a thin tail and a round, heavy bow.
  [[0, 0.2], [0.2, 0.35], [0.5, 0.8], [0.7, 1.35], [0.86, 1.3], [1, 0.55]],
];

function profileAt(pts: [number, number][], t: number): number {
  if (t <= pts[0]![0]) return pts[0]![1];
  for (let i = 1; i < pts.length; i++) {
    if (t <= pts[i]![0]) {
      const [x0, y0] = pts[i - 1]!;
      const [x1, y1] = pts[i]!;
      const k = (t - x0) / (x1 - x0 || 1);
      return y0 + (y1 - y0) * k;
    }
  }
  return pts[pts.length - 1]![1];
}

/** A starter's genes: the seed's, except that some hulls take one of the added silhouettes. The
 * choice has its own draw, so a seed that keeps a generator hull keeps the same ship. */
export function starterGenes(seedNum: number): Genes {
  const genes = genesFromSeed(seedNum);
  const hull = new HullRng((seedNum ^ hashString("starter hull")) >>> 0).int(0, starterHullLabels.length - 1);
  return hull < GENE_COUNTS.hull ? genes : { ...genes, hull };
}

export function genesFromSeed(seedNum: number): Genes {
  const r = new HullRng(seedNum ^ 0x9e3779b9);
  return {
    hull: r.int(0, GENE_COUNTS.hull - 1),
    wing: r.int(0, GENE_COUNTS.wing - 1),
    drive: r.int(0, GENE_COUNTS.drive - 1),
    bridge: r.int(0, GENE_COUNTS.bridge - 1),
    livery: r.int(0, GENE_COUNTS.livery - 1),
  };
}

const ADJ = [
  "Iron", "Gallows", "Ninefold", "Hollow", "Pale", "Cinder", "Quiet", "Salt", "Blackwater", "Gilded",
  "Rust", "Thistle", "Winter", "Broken", "Nine", "Halcyon", "Vesper", "Marrow", "Static", "Tallow",
  "Briar", "Onyx", "Kindred", "Sundered", "Gristle", "Azure", "Harrow", "Plumb", "Cobalt", "Rime",
  "Sable", "Whisper", "Anvil", "Kestrel", "Ember", "Fathom", "Nomad", "Ossian", "Pellucid", "Umbral",
] as const;

const NOUN = [
  "Vane", "Dove", "Harpoon", "Lantern", "Meridian", "Pike", "Requiem", "Sable", "Talons", "Vellum",
  "Wharf", "Yawl", "Crow", "Halyard", "Keel", "Loom", "Mast", "Nadir", "Orbit", "Prow",
  "Quoin", "Rigging", "Spur", "Tide", "Ulna", "Verge", "Wake", "Axle", "Bell", "Claw",
  "Drift", "Elbow", "Foundry", "Grist", "Husk", "Isle", "Juncture", "Knot", "Lattice", "Maw",
] as const;

const SECOND = [
  "Debt", "Promise", "Hymn", "Verdict", "Errand", "Bargain", "Omen", "Grievance", "Wager", "Refusal",
  "Appetite", "Covenant", "Thesis", "Reckoning", "Passage", "Salvage", "Charter", "Fugue", "Ledger", "Ashes",
] as const;

/** Procedural hull name, e.g. "Gallows Vane's Debt" */
export function shipName(rng: Rng): string {
  const a = rng.pick(ADJ);
  const n = rng.pick(NOUN);
  const style = rng.int(0, 3);
  if (style === 0) return `${a} ${n}`;
  if (style === 1) return `${a} ${n}'s ${rng.pick(SECOND)}`;
  if (style === 2) return `${n} of ${rng.pick(SECOND)}`;
  return `${a} ${n}-${rng.int(2, 9)}${rng.pick(["A", "B", "X", "R", "K"])}`;
}

export function pressureHull(seedNum: number, genes = genesFromSeed(seedNum)) {
  const size = new HullRng(seedNum).range(0.68, 0.96);
  const dims = new HullRng((seedNum ^ 0x1f2e3d) + Math.round(size * 997) >>> 0);
  const L = Math.round(20 + size * 45 + dims.int(-2, 2));
  const noseX = GRID_W - 3 - dims.int(0, 2);
  const tailX = Math.max(1, noseX - L + 1);
  const bodyLen = noseX - tailX + 1;
  const twinHull = genes.hull === 4 || genes.hull === 6;
  const bulk = genes.hull === 2 || genes.hull === 8 ? 1.22 : genes.hull === 1 || genes.hull === 7 ? 0.82 : 1;
  const baseHW = clamp(
    Math.round((L * dims.range(0.075, 0.125) + size * 2.5) * bulk * dims.range(0.92, 1.08)),
    2,
    11,
  );

  const hullRng = new HullRng((seedNum ^ hashString("hull" + genes.hull)) >>> 0);
  const pts = HULL_PROFILES[genes.hull] ?? HULL_PROFILES[0]!;
  // Straight spars and forward canards can support a pair of gun pods.
  const bay = genes.wing === 2 || genes.wing === 7
    ? { centre: tailX + Math.round(bodyLen * (genes.wing === 7 ? 0.53 : 0.38)), cells: genes.wing === 7 ? 2 : 3 }
    : undefined;
  const hullHW: number[] = new Array(GRID_W).fill(0);

  for (let x = tailX; x <= noseX; x++) {
    const t = (x - tailX) / Math.max(1, bodyLen - 1);
    const w = profileAt(pts, t);
    const jitter = hullRng.chance(0.12) ? 1 : 0;
    // Keep the generator's bow and stern profiles. Only widen the load-bearing
    // midsection of narrow hulls, leaving the space between the booms open.
    const beam = Math.max(9, baseHW + 2);
    const keel = t >= 0.22 && t <= 0.71 ? 7 : 0;
    const profile = twinHull ? (t >= 0.16 && t <= 0.78 ? 8 : 2) : Math.round(w * beam) - jitter;
    hullHW[x] = Math.max(keel, profile);
  }
  return { seedNum, size, genes, L, tailX, noseX, bodyLen, twinHull, baseHW, hullHW, bay };
}

export interface Deck {
  seed: number;
  /** Position in the 76 × 48 hull coordinate system. */
  x: number;
  y: number;
  pitch: number;
  /** True when the first and last rows of the grid are weapon bays out on the wings. */
  bays?: boolean;
}
