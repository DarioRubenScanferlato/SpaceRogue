import { hashString, HullRng } from "../../game/hull";
import { cellsOf, rotate, type Module, type Rotation } from "../../game/ship";
import { moduleMarks } from "./moduleMarks";
import { canvas, get, ramps, set, turn, type Ramp } from "./pixels";
import { PALETTES } from "./shipPalettes";

export const panelSize = 8;
const size = panelSize;

/** The colour of each type's machinery, so a module's job shows before its mark does. */
const trims: Record<Module["type"], Ramp> = {
  weapon: "red", reactor: "orange", cargoBay: "brown", shield: "cyan",
  thrusters: "green", utility: "purple", booster: "yellow", dronePort: "steel",
};

type Point = { x: number; y: number };

/** The roomiest filled block, where the module's main part sits. Ties go to the one nearest the middle. */
function hubOf(shape: readonly string[], cells: Point[]) {
  const full = (x: number, y: number, w: number, h: number) =>
    Array.from({ length: w * h }, (_, i) => shape[y + Math.floor(i / w)]?.[x + (i % w)] === "#").every(Boolean);
  const mean = { x: cells.reduce((n, c) => n + c.x, 0) / cells.length, y: cells.reduce((n, c) => n + c.y, 0) / cells.length };
  for (const [w, h] of [[2, 2], [2, 1], [1, 2], [1, 1]] as const) {
    const blocks = cells.filter(c => full(c.x, c.y, w, h));
    const off = (c: Point) => Math.hypot(c.x + (w - 1) / 2 - mean.x, c.y + (h - 1) / 2 - mean.y);
    blocks.sort((a, b) => off(a) - off(b));
    if (blocks[0]) return { ...blocks[0], w, h };
  }
  throw new Error("A module needs a cell");
}

/** Which cell each cell is fed from, stepping outwards from the hub. */
function feeds(cells: Point[], hub: ReturnType<typeof hubOf>): [Point, Point][] {
  const reached = cells.filter(c => c.x >= hub.x && c.x < hub.x + hub.w && c.y >= hub.y && c.y < hub.y + hub.h);
  const links: [Point, Point][] = [];
  for (let i = 0; i < reached.length; i++) {
    const from = reached[i]!;
    for (const to of cells) {
      if (reached.includes(to) || Math.abs(to.x - from.x) + Math.abs(to.y - from.y) !== 1) continue;
      reached.push(to);
      links.push([from, to]);
    }
  }
  return links;
}

/** One machine filling the module's shape, in its host's paint. Draw the machinery,
 * turn it, then lay the body under it and light its outer edges from above. */
export function installedSprite(module: Module, rotation: Rotation, seed: number) {
  const palette = PALETTES[seed % PALETTES.length]!.c;
  const rng = new HullRng(seed ^ hashString(module.id));
  const width = Math.max(...module.shape.map(row => row.length)) * size;
  const height = module.shape.length * size;
  const parts = canvas(width, height);
  const cells = cellsOf(module.shape);
  // A fused gun wears the marking of the gun whose footprint it kept.
  const mark = moduleMarks[module.type === "weapon" && module.barrels ? module.barrels[0].id : module.id];
  if (!mark) throw new Error(`No drawing for ${module.id}`);
  const [ramp, glyph] = mark;
  const inks: Record<string, string> = { "*": ramps[ramp][1], "+": ramps[ramp][2], "#": ramps.steel[1] };
  const [dark, face, bright] = ramps[trims[module.type]];
  const { mech, metal, trim, glow, glowHi, shadow, deep, light, accent } = palette;

  const has = (x: number, y: number) => module.shape[Math.floor(y / size)]?.[Math.floor(x / size)] === "#";
  /** How many pixels clear of the module's outer edge, up to `reach`. */
  const inside = (x: number, y: number, reach: number) => has(x, y)
    && [[reach, 0], [-reach, 0], [0, reach], [0, -reach], [reach, reach], [-reach, -reach], [reach, -reach], [-reach, reach]]
      .every(([dx, dy]) => has(x + dx!, y + dy!));
  const put = (x: number, y: number, paint: string) => {
    if (has(x, y)) set(parts, x, y, paint.replace("#", ""));
  };
  const box = (x: number, y: number, w: number, h: number, paint: string) => {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) put(i, j, paint);
  };
  const disc = (cx: number, cy: number, radius: number, paint: string) => {
    for (let y = Math.floor(cy - radius); y < cy + radius; y++) {
      for (let x = Math.floor(cx - radius); x < cx + radius; x++) {
        if (Math.hypot(x + .5 - cx, y + .5 - cy) <= radius) put(x, y, paint);
      }
    }
  };
  /** A pipe two pixels thick along the row, then down the column. */
  const pipe = (from: Point, to: Point, paint: string, under: string) => {
    const at = (c: Point) => ({ x: c.x * size + 3, y: c.y * size + 3 });
    const a = at(from), b = at(to);
    const run = (x: number, y: number, w: number, h: number) => {
      box(x, y, w, h, under);
      box(x, y, w > h ? w : 1, w > h ? 1 : h, paint);
    };
    if (a.y === b.y) run(Math.min(a.x, b.x), a.y, Math.abs(a.x - b.x) + 2, 2);
    else run(a.x, Math.min(a.y, b.y), 2, Math.abs(a.y - b.y) + 2);
  };
  /** The module's own mark, centred, twice the size where there is room. */
  const stamp = (cx: number, cy: number, scale: number) => glyph.split("/").forEach((row, y) =>
    [...row].forEach((ink, x) => {
      if (inks[ink]) box(Math.round(cx) + (x - 2) * scale, Math.round(cy) + (y - 2) * scale, scale, scale, inks[ink]!);
    }));

  const hub = hubOf(module.shape, cells);
  const links = feeds(cells, hub);
  const cx = (hub.x + hub.w / 2) * size, cy = (hub.y + hub.h / 2) * size;
  const big = hub.w === 2 && hub.h === 2;
  const radius = big ? 7 : 4;

  switch (module.type) {
    case "reactor": {
      // One vessel, with coolant run out to a tank in every other cell.
      for (const [from, to] of links) pipe(from, to, module.hullDamageSeconds ? glowHi : bright, dark);
      for (const [, to] of links) {
        const x = to.x * size + 4, y = to.y * size + 4;
        disc(x, y, 3.2, metal);
        disc(x, y, 2.2, deep);
        box(x - 1, y - 1, 2, 2, glow);
      }
      disc(cx, cy, radius + .5, face);
      disc(cx, cy, radius - .7, metal);
      disc(cx, cy, radius - 1.6, deep);
      if (big) for (const [dx, dy] of [[-8, -8], [6, -8], [-8, 6], [6, 6]] as const) box(cx + dx, cy + dy, 2, 2, bright);
      stamp(cx, cy, big ? 2 : 1);
      break;
    }
    case "shield": {
      // A coil round the whole footprint, feeding one emitter dome.
      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          if (inside(x, y, 1) && !inside(x, y, 2)) put(x, y, (x + y) % 4 < 2 ? face : bright);
        }
      }
      for (const [from, to] of links) pipe(from, to, glow, dark);
      disc(cx, cy, radius, typeof module.restores === "object" ? glow : metal);
      disc(cx, cy, radius - 1.2, deep);
      stamp(cx, cy, big ? 2 : 1);
      if (big) box(cx - 2, cy - radius, 4, 1, glowHi);
      break;
    }
    case "cargoBay": {
      // One container, ribbed from end to end, in its own paint, with a single hatch.
      const [low, paint, high] = ramps[ramp];
      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          if (inside(x, y, 1)) put(x, y, x % 4 === 1 ? low : x % 4 === 2 ? high : paint);
          if (inside(x, y, 1) && (y % 16 === 3 || (height === size && y === 2))) put(x, y, ramps.steel[0]);
        }
      }
      box(cx - 4, cy - 3, 8, 6, shadow);
      box(cx - 3, cy - 2, 6, 4, deep);
      stamp(cx, cy, 1);
      break;
    }
    case "thrusters": {
      // Bells on every rear face, joined by one fuel manifold to the pump.
      for (const [from, to] of links) pipe(from, to, metal, mech);
      for (const cell of cells) {
        if (module.shape[cell.y]![cell.x - 1] === "#") continue;
        const x = cell.x * size, y = cell.y * size;
        // Clear of the body's lit edge: flame, throat, then the flared bell.
        box(x + 1, y + 2, 1, 4, glowHi);
        box(x + 2, y + 2, 1, 4, glow);
        box(x + 3, y + 1, 1, 6, deep);
        box(x + 4, y + 2, 1, 4, metal);
      }
      const x = Math.min(cx, width - 4);
      box(x - 3, cy - 3, 7, 6, mech);
      box(x - 3, cy - 3, 7, 1, face);
      box(x - 3, cy + 2, 7, 1, face);
      stamp(x, cy, 1);
      break;
    }
    case "weapon": {
      const spine = module.shape.map(row => row.split("#").length - 1);
      const row = spine.indexOf(Math.max(...spine));
      const first = module.shape[row]!.indexOf("#");
      const end = (first + spine[row]!) * size;
      const top = row * size;
      // Everything off the barrel is one feed: rounds for ammo guns, cells for energy guns.
      const feed = module.ammoPerShot ? ramps.yellow[1] : glow;
      for (let y = 0; y < height; y++) {
        if (Math.floor(y / size) === row) continue;
        for (let x = 0; x < width; x++) {
          if (inside(x, y, 1)) put(x, y, inside(x, y, 2) ? (y % 3 === 0 ? feed : deep) : mech);
        }
      }
      // And it runs into the breech.
      const breech = { x: first, y: row };
      for (const cell of cells) if (cell.y !== row) pipe(breech, cell, feed, mech);
      box(first * size + 7, top + 2, end - first * size - 8, 4, mech);
      for (const y of module.shots > 1 ? [2, 5] : [3]) {
        box(first * size + 7, top + y, end - first * size - 7, 1, light);
        if (!module.ammoPerShot) for (let x = first * size + 11; x < end - 3; x += 5) box(x, top + y, 1, 2, trim);
        box(end - 2, top + y, 1, 2, glowHi);
      }
      box(first * size + 1, top + 1, 6, 6, face);
      box(first * size + 2, top + 2, 4, 4, deep);
      stamp(first * size + 4, top + 4, 1);
      break;
    }
    case "dronePort": {
      // One hangar mouth with launch rails.
      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          if (!inside(x, y, 2)) continue;
          put(x, y, y % size === 2 || y % size === 5 ? ramps.steel[0] : deep);
          if (!inside(x, y, 3) && (x + y) % 3 === 0) put(x, y, ramps.yellow[1]);
        }
      }
      box(cx - 3, cy - 3, 6, 6, deep);
      stamp(cx, cy, 1);
      break;
    }
    case "utility": {
      // A cabinet: cables from every cell into one console.
      for (const [from, to] of links) pipe(from, to, bright, dark);
      for (const [, to] of links) {
        const x = to.x * size, y = to.y * size;
        box(x + 1, y + 1, 6, 6, metal);
        for (let j = 2; j < 6; j += 2) box(x + 2, y + j, rng.int(2, 4), 1, shadow);
        put(x + 5, y + 5, bright);
      }
      box(cx - 4, cy - 4, 8, 8, face);
      box(cx - 3, cy - 3, 6, 6, deep);
      stamp(cx, cy, 1);
      break;
    }
    case "booster": {
      for (const cell of cells) {
        const at = (x: number, y: number, w: number, h: number, paint: string) =>
          box(cell.x * size + x, cell.y * size + y, w, h, paint);
        at(1, 1, 6, 6, deep);
        switch (module.boost.kind) {
          case "spacer":
          case "coil":
            at(1, 2, 6, 4, trim);
            at(2, 1, 4, 6, trim);
            at(2, 2, 4, 4, deep);
            break;
          case "fuse":
          case "braid":
            for (const x of [1, 6]) at(x, 1, 1, 6, module.boost.kind === "braid" ? accent : trim);
            break;
          case "vanes":
            for (let i = 0; i < 3; i++) at(1 + i, 1 + i, 1, 6 - i * 2, trim);
            break;
          case "punch":
            at(1, 3, 6, 2, trim);
            at(3, 1, 2, 6, trim);
            break;
          case "governor":
            at(1, 1, 6, 1, metal);
            at(1, 6, 6, 1, metal);
            break;
          case "salvage":
            for (const x of [1, 3, 5]) at(x, 1, 1, 2, light);
            break;
          case "siege":
            at(1, 1, 6, 6, accent);
            at(2, 2, 4, 4, deep);
            break;
        }
        stamp(cell.x * size + 4, cell.y * size + 4, 1);
      }
      break;
    }
  }

  // A fitted rail on the first refit, a matched pair with bright contacts on the second.
  if (module.rank) {
    for (const cell of cells) {
      for (const y of module.rank === 1 ? [1] : [1, 6]) {
        box(cell.x * size + 1, cell.y * size + y, 6, 1, module.rank === 1 ? trim : accent);
        put(cell.x * size + 1, cell.y * size + y, light);
        put(cell.x * size + 6, cell.y * size + y, glowHi);
      }
    }
  }

  const image = turn(parts, rotation);
  const shape = rotate(module.shape, rotation);
  const covers = (x: number, y: number) => shape[Math.floor(y / size)]?.[Math.floor(x / size)] === "#";
  // The body is one plate: no seams between its cells, one seeded panel tone.
  const base = rng.chance(0.25) ? palette.metal : palette.mid;
  for (const cell of cellsOf(shape)) {
    for (let j = cell.y * size; j < (cell.y + 1) * size; j++) {
      for (let i = cell.x * size; i < (cell.x + 1) * size; i++) {
        const open = (dx: number, dy: number) => !covers(i + dx, j + dy);
        if (open(0, 1) || open(1, 0)) set(image, i, j, palette.outline.slice(1));
        else if (open(0, -1) || open(-1, 0)) set(image, i, j, palette.light.slice(1));
        else if (!get(image, i, j)) set(image, i, j, (open(0, 2) || open(2, 0) ? palette.shadow : base).slice(1));
      }
    }
  }
  return image;
}
