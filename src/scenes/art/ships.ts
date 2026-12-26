import { fleetSprite } from "./fleet";
/** The player's hulls and the enemy ships. */
import type { Enemy } from "../../game/battle";
import type { ShipDesign } from "../../game/ship";
import {
  any, arc, box, canvas, disc, glow, outline, paint, part, poly, ramps, without, type Pixels, type Ramp, type Shape,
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

/** Heavy ships have recessed weapons and a broad armoured deck. */
function fromDrawing(drawing: readonly string[], skin: Ramp, lamp: Ramp, detail: (c: Pixels, body: Shape) => void): Pixels {
  const c = canvas(Math.max(...drawing.map(row => row.length)) * 32, drawing.length * 32);
  const mid = c.height / 2;
  const aft = c.width - 22;
  const beam = mid - 24;
  for (const side of [-1, 1]) {
    const y = mid + side * (beam - 14);
    part(c, "hull", box(aft - 71, y - 14, 78, 28, 8));
    for (const dy of [-6, 0, 6]) paint(c, ramps[lamp][2], box(aft + 6, y + dy - 1, 10, 3));
  }
  for (const [row, line] of drawing.entries()) {
    if (!line.includes("W")) continue;
    const y = row * 32 + 16;
    part(c, "hull", box(9, y - 4, 56, 8, 2));
    paint(c, ramps[lamp][2], box(9, y - 2, 5, 4));
  }
  const body = poly([14, mid], [49, mid - beam * 0.65], [aft - 48, mid - beam], [aft, mid - beam + 25],
    [aft, mid + beam - 25], [aft - 48, mid + beam], [49, mid + beam * 0.65]);
  part(c, skin, body, { depth: 5 });
  for (const side of [-1, 1]) {
    const y = mid + side * (beam - 10);
    part(c, "steel", poly([50, mid + side * 33], [aft - 54, y - side * 8], [aft - 31, y], [aft - 52, y + side * 5]));
    for (const offset of [26, 34, 42]) paint(c, outline, box(aft - offset, mid + side * 32 - 6, 4, 12));
  }
  detail(c, body);
  return c;
}

function skiff(drawing: readonly string[]): Pixels {
  // Every build shares the standard shape, stretched to its size. Its guns tell them apart.
  const width = Math.max(...drawing.map((row) => row.length)) * 32;
  const height = drawing.length * 32;
  if (width === 192 && height === 160) return standardSkiff();
  const c = canvas(width, height);
  const at = ([x, y]: [number, number]): [number, number] => [Math.round(x * width / 192), Math.round(y * height / 160)];
  const mid = height / 2;
  const heavy = height > 160;
  const shape = (ramp: Ramp, points: [number, number][], depth = 1) => part(c, ramp, poly(...points.map(at)), { depth });
  const both = (ramp: Ramp, points: [number, number][], depth = 1) => {
    shape(ramp, points, depth);
    shape(ramp, points.map(([x, y]): [number, number] => [x, 160 - y]), depth);
  };
  both("steel", [[104, 62], [160, 4], [186, 4], [176, 24], [156, 62]], 2);
  both("red", [[150, 14], [162, 4], [186, 4], [182, 12]]);
  // One thick barrel on the heavy build, two thin ones on the light.
  for (const y of heavy ? [mid - 8] : [mid - 20, mid + 14]) {
    const thick = heavy ? 16 : 6;
    part(c, "hull", box(2, y, width / 2, thick));
    part(c, "red", box(2, y - 1, heavy ? 18 : 10, thick + 2));
  }
  shape("steel", [[34, 80], [90, 62], [110, 52], [168, 54], [182, 68], [182, 92], [168, 106], [110, 108], [90, 98]], 4);
  shape("hull", [[116, 68], [168, 68], [168, 92], [116, 92]]);
  shape("cyan", [[50, 80], [72, 71], [98, 74], [104, 80], [98, 86], [72, 89]]);
  for (const y of heavy ? [50, 80, 110] : [80]) {
    const [x, at_] = at([174, y]);
    part(c, "hull", box(x - 8, at_ - 7, 18, 14, 2), { depth: 1 });
    glow(c, x + 11, at_, 6, "orange");
  }
  return c;
}

/** The two the owner saw in the samples (D24) are drawn by hand. */
function standardSkiff(): Pixels {
  const c = canvas(192, 160);
  const both = (ramp: Ramp, points: [number, number][], depth = 1) => {
    part(c, ramp, poly(...points), { depth });
    part(c, ramp, poly(...points.map(([x, y]): [number, number] => [x, 160 - y])), { depth });
  };
  both("steel", [[104, 62], [160, 4], [186, 4], [176, 24], [156, 62]], 2);
  both("red", [[150, 14], [162, 4], [186, 4], [182, 12]]);
  both("hull", [[2, 66], [96, 66], [96, 72], [2, 72]]);
  both("red", [[2, 65], [14, 65], [14, 73], [2, 73]]);
  part(c, "steel", poly([34, 80], [90, 62], [110, 52], [168, 54], [182, 68], [182, 92], [168, 106], [110, 108], [90, 98]), { depth: 4 });
  part(c, "hull", box(116, 68, 52, 24, 4));
  for (const x of [124, 138, 152]) paint(c, outline, box(x, 72, 6, 16));
  part(c, "cyan", poly([50, 80], [72, 71], [98, 74], [104, 80], [98, 86], [72, 89]));
  paint(c, "ffffff", poly([60, 79], [74, 74], [82, 75], [68, 79]));
  for (const y of [62, 98]) {
    part(c, "hull", box(166, y - 7, 18, 14, 2), { depth: 1 });
    glow(c, 185, y, 6, "orange");
  }
  return c;
}

function wisp(): Pixels {
  const c = canvas(192, 160);
  for (const [r, colour] of [[76, "124e89"], [68, "0099db"]] as const) {
    paint(c, colour, arc(108, 80, r, (x, y) => Math.abs(y - 80) > 14 && Math.floor(Math.atan2(y - 80, x - 108) * 9) % 3 !== 0, 3.2));
  }
  for (const [x, y] of [[138, 22], [170, 56], [170, 104], [138, 138]] as const) {
    part(c, "purple", poly([108, 80], [x - 8, y], [x, y - 8], [x + 8, y]), { depth: 1 });
    glow(c, x, y, 7, "cyan");
  }
  part(c, "hull", box(8, 72, 72, 16, 3));
  part(c, "steel", box(4, 68, 14, 24, 3));
  glow(c, 10, 80, 5, "cyan");
  part(c, "purple", disc(108, 80, 42), { depth: 4 });
  part(c, "steel", without(disc(108, 80, 32), disc(108, 80, 24)), { depth: 1 });
  part(c, "hull", disc(108, 80, 24));
  glow(c, 102, 80, 15, "cyan");
  return c;
}

// Port and starboard share a plan. Coordinates measure distance from the centreline.
type Plan = [number, number][];
function fighter(drawing: readonly string[], skin: Ramp, wing: Plan, trim: Plan, engine: number, nose: number): Pixels {
  const c = canvas(Math.max(...drawing.map(row => row.length)) * 32, drawing.length * 32);
  const mid = c.height / 2;
  const tail = c.width - 26;
  const light = skin === "purple" ? "ice" : "orange";
  for (const side of [-1, 1]) {
    const panel = (ramp: Ramp, points: Plan) =>
      part(c, ramp, poly(...points.map(([x, y]): [number, number] => [x, mid + side * y])), { depth: 2 });
    panel("hull", wing);
    panel(skin, trim);
    const y = mid + side * engine;
    part(c, "hull", box(tail - 47, y - 10, 55, 20, 6));
    part(c, "steel", box(tail - 42, y - 8, 34, 16, 5));
    for (const x of [tail - 28, tail - 22, tail - 16]) paint(c, outline, box(x, y - 5, 3, 10));
    paint(c, ramps[light][1], poly([tail + 7, y - 6], [c.width - 2, y], [tail + 7, y + 6]));
    glow(c, tail + 8, y, 4, light);
    const gun = mid + side * 11;
    part(c, "hull", box(nose - 15, gun - 3, 40, 6, 1), { depth: 1 });
    paint(c, ramps[light][2], box(nose - 15, gun - 2, 4, 4));
  }
  part(c, "steel", poly([nose, mid], [nose + 38, mid - 17], [tail - 48, mid - 24], [tail, mid - 10],
    [tail, mid + 10], [tail - 48, mid + 24], [nose + 38, mid + 17]), { depth: 3 });
  part(c, skin, poly([nose + 20, mid], [tail - 54, mid - 15], [tail - 4, mid], [tail - 54, mid + 15]));
  part(c, "hull", box(tail - 45, mid - 8, 34, 16, 5));
  for (const x of [tail - 38, tail - 30, tail - 22]) paint(c, ramps[light][2], box(x, mid - 4, 3, 8));
  part(c, "cyan", poly([nose + 9, mid], [nose + 40, mid - 9], [nose + 54, mid - 5],
    [nose + 54, mid + 5], [nose + 40, mid + 9]));
  paint(c, "dceef2", poly([nose + 21, mid - 1], [nose + 39, mid - 6], [nose + 45, mid - 5]));
  return c;
}

const enemies: Record<string, (drawing: readonly string[]) => Pixels> = {
  "scrap-skiff": skiff,
  "static-wisp": wisp,
  "cinder-moth": drawing => fighter(drawing, "brown",
    [[46, 8], [28, 62], [44, 75], [126, 62], [160, 38], [134, 8]],
    [[54, 18], [36, 60], [48, 69], [122, 54], [88, 46], [110, 22]], 36, 19),
  "ore-crawler": drawing => {
    const c = fighter(drawing, "brown",
      [[35, 10], [49, 56], [84, 69], [169, 69], [191, 46], [173, 10]],
      [[58, 52], [88, 63], [164, 63], [174, 53], [97, 52]], 38, 29);
    for (const y of [42, 118]) {
      for (const x of [58, 84, 110]) {
        part(c, "steel", box(x, y - 14, 24, 28, 4));
        part(c, "hull", box(x + 4, y - 10, 16, 20, 2));
        paint(c, ramps.yellow[2], box(x + 7, y - 6, 10, 3));
      }
    }
    return c;
  },
  "corsair-support": drawing => fighter(drawing, "red",
    [[52, 12], [81, 77], [168, 94], [210, 89], [190, 33], [111, 8]],
    [[60, 16], [89, 68], [167, 84], [195, 79], [155, 32], [110, 22]], 47, 21),
  "corsair-cutter": drawing => fighter(drawing, "red",
    [[47, 10], [127, 48], [206, 106], [230, 99], [196, 35], [157, 8]],
    [[69, 17], [134, 42], [208, 99], [220, 96], [178, 39], [130, 23]], 39, 24),
  "lancer-interceptor": drawing => fighter(drawing, "purple",
    [[42, 7], [230, 75], [278, 75], [218, 27], [168, 9]],
    [[97, 20], [232, 69], [259, 69], [196, 33]], 44, 17),
  "bastion-picket": (drawing) =>
    fromDrawing(drawing, "hull", "cyan", (c) => {
      const [x, y] = [c.width / 2 + 12, c.height / 2];
      part(c, "steel", disc(x, y, 44), { depth: 3 });
      part(c, "hull", disc(x, y, 34));
      glow(c, x, y, 18, "cyan");
      for (const dy of [-66, 66]) {
        part(c, "steel", box(x - 26, y + dy - 10, 52, 20, 6));
        glow(c, x - 14, y + dy, 7, "ice");
      }
    }),
  dreadnought: drawing => fromDrawing(drawing, "hull", "orange", c => {
    const mid = c.height / 2;
    for (const side of [-1, 1]) {
      const y = mid + side * 32;
      part(c, "steel", box(32, y - 10, 248, 20, 7), { depth: 3 });
      part(c, "hull", box(42, y - 5, 120, 10, 4));
      for (let x = 56; x < 145; x += 16) paint(c, ramps.orange[2], box(x, y - 2, 8, 4));
      part(c, "steel", poly([86, y], [238, mid + side * 93], [300, mid + side * 87], [252, y]));
      for (const x of [198, 218, 238]) part(c, "red", box(x, mid + side * 55 - 8, 10, 16, 2));
    }
    part(c, "steel", disc(168, mid, 47), { depth: 4 });
    part(c, "hull", disc(168, mid, 39));
    part(c, "red", disc(168, mid, 31));
    glow(c, 168, mid, 21, "orange");
    for (const x of [246, 268, 290]) part(c, "hull", box(x, mid - 18, 14, 36, 3));
  }),
  "wooden-frigate": (drawing) =>
    fromDrawing(drawing, "brown", "yellow", (c, body) => {
      // Planks, a sail on its mast and portholes to look out of.
      paint(c, outline, (x, y) => body(x, y) && body(x - 4, y) && body(x + 4, y) && Math.floor(y) % 14 === 0);
      part(c, "steel", poly([104, 34], [164, 42], [172, 96], [164, 150], [104, 158], [120, 96]), { depth: 2 });
      paint(c, ramps.red[1], poly([132, 72], [156, 96], [132, 120], [124, 96]));
      part(c, "brown", box(100, 28, 10, 136, 2), { depth: 1 });
      for (const x of [186, 208]) part(c, "yellow", disc(x, c.height / 2, 6), { depth: 1 });
    }),
  "pyre-carrier": (drawing) =>
    fromDrawing(drawing, "red", "orange", (c, body) => {
      paint(c, ramps.hull[0], (x, y) => body(x, y) && body(x - 8, y) && body(x + 8, y) && Math.abs(y - c.height / 2) < 30);
      for (const x of [96, 136, 176]) {
        part(c, "steel", box(x - 14, c.height / 2 - 18, 28, 36, 6));
        glow(c, x, c.height / 2, 11, "orange");
        glow(c, x, c.height / 2 + 2, 5, "yellow");
      }
      for (const y of [46, c.height - 60]) part(c, "hull", box(102, y, 92, 12, 3));
    }),
};

export function enemySprite(enemy: Pick<Enemy, "id" | "drawing" | "frame">): Pixels {
  if (enemy.frame) return fleetSprite(enemy.frame);
  const draw = enemies[enemy.id];
  if (!draw) throw new Error(`No drawing for ${enemy.id}`);
  return draw(enemy.drawing);
}
