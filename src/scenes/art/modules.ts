/** A module's sprite: a plate that follows its shape, and a drawing of what it does. 32 pixels a cell. */
import { rotate, type Module, type Rotation, type Utility, type Weapon } from "../../game/ship";
import {
  any, arc, box, canvas, disc, glow, outline, paint, part, paste, poly, ramps, turn, without,
  type Pixels, type Ramp,
} from "./pixels";

export const cellPixels = 32;

const accents: Record<Module["type"], Ramp> = {
  reactor: "orange",
  weapon: "red",
  shield: "ice",
  cargoBay: "cyan",
  thrusters: "green",
  utility: "purple",
  booster: "orange",
  dronePort: "cyan",
};

type Cell = [x: number, y: number];
const cellsIn = (shape: readonly string[]): Cell[] =>
  shape.flatMap((row, y) => [...row].flatMap((ch, x): Cell[] => (ch === "#" ? [[x, y]] : [])));
const sizeOf = (shape: readonly string[]) => [Math.max(...shape.map((row) => row.length)), shape.length] as const;

/** The plate every module sits on: the grey of the ship's edge, with the type's colour round it. */
function plate(shape: readonly string[], accent: Ramp): Pixels {
  const cells = cellsIn(shape);
  const [columns, rows] = sizeOf(shape);
  const c = canvas(columns * 32, rows * 32);
  const has = (x: number, y: number) => cells.some(([cx, cy]) => cx === Math.floor(x / 32) && cy === Math.floor(y / 32));
  const inset = (n: number) => (x: number, y: number) =>
    [-n, 0, n].every((dy) => [-n, 0, n].every((dx) => has(x + dx, y + dy)));
  part(c, "steel", inset(1));
  paint(c, ramps[accent][1], without(inset(2), inset(4)));
  for (const [x, y] of cells) {
    for (const [dx, dy] of [[6, 6], [24, 6], [6, 24], [24, 24]] as const) {
      paint(c, ramps.steel[0], box(x * 32 + dx, y * 32 + dy, 2, 2));
    }
  }
  return c;
}

/** The row of the shape with the most cells, where the main part of the drawing goes. */
function mainRow(shape: readonly string[]) {
  const counts = shape.map((row) => [...row].filter((ch) => ch === "#").length);
  const y = counts.indexOf(Math.max(...counts));
  const x = shape[y]!.indexOf("#");
  const cells = counts[y]!;
  return { x, y, cells, left: x * 32, width: cells * 32, middle: y * 32 + 16, others: cellsIn(shape).filter(([, row]) => row !== y) };
}

/** What each weapon's shot looks like. A weapon not listed here gets the plain red one. */
const muzzles: Record<string, Ramp> = {
  "tar-launcher": "green", "leech-beam": "purple", "arc-net": "cyan", "painter-laser": "orange",
  "ember-needle": "orange", "split-beam": "ice",
  "ion-cannon": "cyan", "rail-driver": "yellow", "cascade-beam": "purple", "disruptor": "ice", "ward-hammer": "ice",
  "flash-boiler": "orange", "plasma-thrower": "orange", "needle-laser": "green",
};

function weapon(c: Pixels, module: Weapon): void {
  const row = mainRow(module.shape);
  const { left, width, middle, cells } = row;
  const kinetic = module.ammoPerShot > 0;
  const colour = muzzles[module.id] ?? (kinetic ? "yellow" : "red");
  const small = cells === 1;
  const thick = module.damage >= 8 ? 12 : module.damage >= 4 ? 9 : 7;
  const from = left + (small ? 12 : 22);
  const to = left + width - (small ? 7 : 8);
  // One barrel for each shot of a volley.
  const barrels = Math.min(module.shots, 4);
  const each = barrels > 1 ? Math.floor(18 / barrels) - 1 : thick;
  for (let i = 0; i < barrels; i++) {
    const y = middle + Math.round((i - (barrels - 1) / 2) * (each + 1)) - Math.ceil(each / 2);
    part(c, "hull", box(from, y, to - from, each, 1), { depth: 1 });
    if (!module.piercing && !module.trait) glow(c, to, y + each / 2, Math.min(5, each / 2 + 2), colour);
  }
  part(c, "steel", box(left + (small ? 5 : 6), middle - 10, small ? 12 : 20, 20, 4));
  glow(c, left + (small ? 11 : 16), middle, 4, colour);
  // Bands round the barrel: coils for energy, a single collar for ammo.
  if (barrels === 1 && !small) {
    for (let x = from + 8; x < to - 8; x += kinetic ? 64 : 9) {
      part(c, kinetic ? "brown" : colour, box(x, middle - Math.ceil(thick / 2) - 2, 4, thick + 4), { depth: 1 });
    }
  }
  if (module.piercing) part(c, "steel", poly([to - 8, middle - 6], [to + 6, middle], [to - 8, middle + 6]), { depth: 1 });
  else if (module.trait?.kind === "breaker") {
    for (const side of [-1, 1]) part(c, "steel", box(to - 6, middle + side * 7 - 2, 10, 5, 1), { depth: 1 });
    glow(c, to, middle, 4, colour);
  } else if (module.trait) glow(c, to, middle, module.damage >= 8 ? 7 : 6, colour);
  if (module.slow) {
    part(c, "hull", box(from + 16, middle - 9, 24, 18, 4));
    for (const dx of [20, 27, 34]) paint(c, ramps.green[1], box(from + dx, middle - 5, 3, 10));
  }
  if (module.brownout) {
    for (const dy of [-7, 7]) part(c, "purple", box(to - 20, middle + dy - 2, 22, 4, 1));
  }
  if (module.overheat) paint(c, ramps.yellow[2], poly([to - 2, middle - 3], [to + 7, middle], [to - 2, middle + 3]));
  // The rest of the shape feeds the gun: ammo for a kinetic one, a capacitor for an energy one.
  for (const [x, y] of row.others) {
    const [px, py] = [x * 32, y * 32];
    if (kinetic) {
      part(c, "brown", box(px + 7, py + 6, 18, 21, 2));
      for (const shell of [10, 14, 18]) paint(c, ramps.yellow[2], box(px + shell, py + 10, 2, 12));
    } else {
      part(c, "hull", box(px + 7, py + 7, 18, 18, 5));
      glow(c, px + 16, py + 16, 6, colour);
    }
  }
}

const cores: Record<string, Ramp> = {
  "overdrive-core": "orange", "lean-burner": "orange", "surge-core": "ice", "breeder-core": "green", "blast-core": "red", "deep-well-core": "purple",
};

function reactor(c: Pixels, module: Module): void {
  const row = mainRow(module.shape);
  const [columns, rows] = sizeOf(module.shape);
  const solid = cellsIn(module.shape).length === columns * rows;
  const centre: [number, number] = solid ? [columns * 16, rows * 16] : [row.left + row.width / 2, row.middle];
  const radius = solid && rows > 1 ? 23 : 13;
  const colour = cores[module.id] ?? "yellow";
  // Pipes from the core to every cell.
  for (const [x, y] of cellsIn(module.shape)) {
    const [px, py] = [x * 32 + 16, y * 32 + 16];
    part(c, "hull", box(Math.min(px, centre[0]) - 3, py - 3, Math.abs(px - centre[0]) + 6, 6, 2), { depth: 1 });
    part(c, "hull", disc(px, py, 5), { depth: 1 });
    glow(c, px, py, 3, colour);
  }
  if (module.id === "overdrive-core") {
    for (const x of [9, 73]) {
      part(c, "brown", box(x, 6, 14, 20, 3));
      for (const y of [9, 15, 21]) paint(c, ramps.orange[2], box(x + 2, y, 10, 2));
    }
    part(c, "steel", box(11, 22, 10, 32, 3));
    glow(c, 16, 48, 5, "red");
  }
  const rings = module.id === "twin-loop-core" ? [-19, 19] : [0];
  for (const offset of rings) {
    const [cx, cy] = [centre[0] + offset, centre[1]];
    part(c, "steel", disc(cx, cy, radius));
    part(c, "hull", disc(cx, cy, radius - 4), { depth: 1 });
    if (radius > 20) {
      for (const [dx, dy] of [[-3, -22], [-3, 16], [-22, -3], [16, -3]] as const) {
        part(c, "steel", box(cx + dx, cy + dy, 6, 6, 1), { depth: 1 });
      }
    }
    glow(c, cx, cy, radius - (radius > 20 ? 10 : 6), colour);
  }
}

function shield(c: Pixels, module: Extract<Module, { type: "shield" }>): void {
  const row = mainRow(module.shape);
  const { left, width, middle } = row;
  if (typeof module.restores === "object") {
    part(c, "hull", box(left + 6, middle - 5, width - 12, 10, 3));
    for (const x of [left + 16, left + 48, left + 80]) {
      part(c, "steel", disc(x, middle, 13));
      part(c, "hull", disc(x, middle, 10), { depth: 1 });
      paint(c, ramps.cyan[2], without(disc(x, middle, 9), disc(x, middle, 7)));
      glow(c, x, middle, 4, "ice");
    }
    return;
  }
  const colour: Ramp = module.mirror ? "ice"
    : module.siphon ? "green"
    : module.restores === "onFuel" ? "orange"
    : module.restores === "atStoreCap" ? "yellow"
    : module.emergency ? "red"
    : "cyan";
  for (const [x, y] of row.others) {
    part(c, "hull", disc(x * 32 + 16, y * 32 + 16, 8), { depth: 1 });
    glow(c, x * 32 + 16, y * 32 + 16, 5, colour);
  }
  if (module.restores === "never" && !module.emergency) {
    // Plates that are used up and don't come back.
    for (let x = left + 8; x < left + width - 8; x += 14) part(c, "hull", poly([x, middle - 11], [x + 10, middle - 8], [x + 10, middle + 8], [x, middle + 11]));
    return;
  }
  const emitter = left + 12;
  part(c, "hull", box(left + 6, middle - 11, 11, 22, 4));
  glow(c, emitter, middle, 6, colour);
  const reach = Math.min(width - 18, 44);
  const count = Math.max(1, Math.min(3, module.emergency ? 3 : module.capacity));
  const facing = (x: number, y: number) => x - emitter > Math.abs(y - middle) * 0.9;
  for (let i = 0; i < count; i++) {
    const r = Math.round((reach * (i + 1.4)) / (count + 0.4));
    paint(c, ramps[colour][2 - Math.min(i, 1)]!, arc(emitter, middle, r, facing, module.hardened ? 5 : 2.8));
    if (module.hardened) paint(c, outline, arc(emitter, middle, r, facing, 1.4));
  }
  // A lattice that gets stronger beside other shields.
  if (module.perOtherShield) {
    paint(c, ramps.ice[1], (x, y) => x > emitter + 12 && x < left + width - 7 && Math.abs(y - middle) < 10 && ((x + y) % 7 < 1.5 || (x - y + 700) % 7 < 1.5));
  }
  if (module.mirror) paint(c, "ffffff", poly([left + width - 20, middle - 10], [left + width - 14, middle - 10], [left + width - 22, middle + 10], [left + width - 28, middle + 10]));
  if (module.emergency) paint(c, ramps.red[1], any(box(emitter - 2, middle - 7, 4, 14), box(emitter - 7, middle - 2, 14, 4)));
}

function crate(c: Pixels, x: number, y: number, ramp: Ramp, strap: Ramp): void {
  part(c, ramp, box(x + 6, y + 6, 20, 20, 2));
  for (const dx of [10, 20]) paint(c, ramps[ramp][0], box(x + dx, y + 9, 2, 14));
  part(c, strap, box(x + 6, y + 14, 20, 5), { depth: 1 });
  paint(c, ramps.yellow[2], box(x + 14, y + 15, 4, 3));
}

function cargo(c: Pixels, module: Extract<Module, { type: "cargoBay" }>): void {
  for (const [column, line] of cellsIn(module.shape)) {
    const [x, y] = [column * 32, line * 32];
    switch (module.id) {
      case "fuel-bladder":
        part(c, "orange", box(x + 4, y + 6, 24, 20, 10), { depth: 3 });
        part(c, "hull", box(x + 13, y + 3, 6, 5, 1), { depth: 1 });
        paint(c, ramps.yellow[2], poly([x + 16, y + 11], [x + 20, y + 19], [x + 16, y + 22], [x + 12, y + 19]));
        break;
      case "ammo-magazine":
        part(c, "hull", box(x + 4, y + 5, 24, 22, 2));
        for (const dx of [7, 14, 21]) {
          part(c, "yellow", box(x + dx, y + 13, 4, 10), { depth: 1 });
          part(c, "brown", poly([x + dx, y + 13], [x + dx + 2, y + 8], [x + dx + 4, y + 13]), { depth: 1 });
        }
        break;
      case "armoured-hold":
        crate(c, x, y, "hull", "steel");
        break;
      case "compressed-hold":
        crate(c, x, y, "brown", "hull");
        for (const [dx, facing] of [[9, 1], [23, -1]] as const) {
          paint(c, "ffffff", poly([x + dx, y + 8], [x + dx + 4 * facing, y + 11], [x + dx, y + 14]));
        }
        break;
      default: {
        const straps: Record<string, Ramp> = { "trade-hold": "yellow", "cargo-rack": "hull", "bulk-hold": "cyan", "side-pod": "green" };
        crate(c, x, y, "brown", straps[module.id] ?? "steel");
      }
    }
  }
}

function thrusters(c: Pixels, module: Extract<Module, { type: "thrusters" }>): void {
  const flame: Ramp = module.onFuel ? "orange" : module.feint ? "purple" : module.upkeep === undefined ? "steel" : "cyan";
  const lines = module.shape.map((row, y) => ({ y, first: row.indexOf("#"), last: row.lastIndexOf("#") })).filter((l) => l.first >= 0);
  for (const { y, first, last } of lines) {
    const [left, width, top] = [first * 32, (last - first + 1) * 32, y * 32];
    if (module.upkeep === undefined && !module.onFuel) {
      // Fins: no engine, nothing to power.
      part(c, "hull", poly([left + 8, top + 25], [left + 19, top + 6], [left + 25, top + 6], [left + 22, top + 25]));
      continue;
    }
    for (const dy of [6, 18]) {
      part(c, "steel", box(left + 14, top + dy, width - 20, 8, 2), { depth: 1 });
      part(c, "hull", poly([left + 17, top + dy - 1], [left + 9, top + dy - 2], [left + 9, top + dy + 10], [left + 17, top + dy + 9]), { depth: 1 });
      paint(c, ramps[flame][1], poly([left + 9, top + dy], [left + 3, top + dy + 4], [left + 9, top + dy + 8]));
      paint(c, ramps[flame][2], poly([left + 9, top + dy + 2], [left + 5, top + dy + 4], [left + 9, top + dy + 6]));
    }
    part(c, "green", box(left + width - 15, top + 5, 6, 22, 1), { depth: 1 });
    if (module.onFuel?.repeats) part(c, "orange", disc(left + width / 2 + 6, top + 16, 5), { depth: 1 });
    if (module.perSmallModule) glow(c, left + width / 2 + 2, top + 16, 4, "ice");
  }
}

/** A utility's sign, drawn round the point it is given. */
const emblems: Record<string, (c: Pixels, x: number, y: number) => void> = {
  "hull-bracing": (c, x, y) => {
    part(c, "hull", any(box(x - 10, y - 10, 5, 20, 1), box(x + 5, y - 10, 5, 20, 1), box(x - 10, y - 2, 20, 5)));
    for (const dx of [-8, 8]) for (const dy of [-7, 7]) paint(c, "ffffff", box(x + dx - 1, y + dy - 1, 2, 2));
  },
  "capacitor-bank": (c, x, y) => {
    for (const dx of [-13, 2]) {
      part(c, "hull", box(x + dx, y - 9, 11, 19, 2));
      part(c, "steel", box(x + dx + 3, y - 12, 5, 4), { depth: 1 });
      paint(c, ramps.ice[1], box(x + dx + 3, y - 5, 5, 11));
    }
  },
  "fuel-recycler": (c, x, y) => {
    paint(c, ramps.green[2], arc(x, y, 9, (px, py) => !(px > x && py < y), 4));
    paint(c, ramps.green[2], poly([x, y - 13], [x + 8, y - 9], [x, y - 4]));
    glow(c, x, y, 4, "orange");
  },
  "shield-amplifier": (c, x, y) => {
    part(c, "hull", disc(x, y, 7));
    glow(c, x, y, 5, "ice");
    for (const r of [11, 14]) paint(c, ramps.cyan[r === 11 ? 2 : 1], arc(x, y, r, (px, py) => Math.abs(px - x) < Math.abs(py - y), 2));
  },
  "keel-frame": (c, x, y) => {
    part(c, "hull", any(box(x - 13, y - 3, 26, 6), poly([x - 10, y + 2], [x, y + 12], [x + 10, y + 2])));
    for (const dx of [-11, -1, 9]) part(c, "steel", box(x + dx, y - 10, 3, 8), { depth: 1 });
  },
  "salvage-arm": (c, x, y) => {
    part(c, "yellow", box(x - 3, y - 12, 6, 12, 2), { depth: 1 });
    part(c, "hull", poly([x - 2, y - 2], [x - 11, y + 7], [x - 6, y + 12], [x - 4, y + 10], [x - 6, y + 7], [x + 1, y + 1]), { depth: 1 });
    part(c, "hull", poly([x + 2, y - 2], [x + 11, y + 7], [x + 6, y + 12], [x + 4, y + 10], [x + 6, y + 7], [x - 1, y + 1]), { depth: 1 });
    part(c, "steel", disc(x, y, 4), { depth: 1 });
  },
  "kindling-injector": (c, x, y) => {
    part(c, "orange", poly([x, y - 13], [x + 8, y], [x + 6, y + 9], [x, y + 12], [x - 6, y + 9], [x - 8, y + 1], [x - 3, y - 3]));
    paint(c, ramps.yellow[2], poly([x, y - 2], [x + 4, y + 6], [x, y + 10], [x - 4, y + 6]));
  },
  "rhythm-counter": (c, x, y) => {
    for (const [i, height] of [8, 13, 22].entries()) part(c, i === 2 ? "red" : "hull", box(x - 12 + i * 9, y + 11 - height, 6, height, 1), { depth: 1 });
  },
  "emergency-vent": (c, x, y) => {
    part(c, "hull", box(x - 10, y - 9, 20, 19, 2));
    for (const dy of [-5, 0, 5]) paint(c, ramps.orange[2], box(x - 7, y + dy - 1, 14, 2));
  },
  "targeting-array": (c, x, y) => {
    part(c, "hull", disc(x, y, 12));
    paint(c, ramps.red[2], arc(x, y, 7, () => true, 2));
    paint(c, ramps.red[2], any(box(x - 14, y - 1, 8, 2), box(x + 6, y - 1, 8, 2), box(x - 1, y - 14, 2, 8), box(x - 1, y + 6, 2, 8)));
    glow(c, x, y, 3, "red");
  },
  "opportunist-targeter": (c, x, y) => {
    part(c, "hull", disc(x, y, 12));
    paint(c, ramps.purple[2], arc(x, y, 8, () => true, 2));
    paint(c, ramps.yellow[2], poly([x + 2, y - 10], [x - 6, y + 2], [x, y + 2], [x - 2, y + 10], [x + 6, y - 2], [x, y - 2]));
  },
  "damage-control": (c, x, y) => {
    part(c, "red", box(x - 7, y - 8, 14, 20, 5));
    part(c, "hull", box(x - 4, y - 12, 8, 5, 1), { depth: 1 });
    paint(c, "ffffff", any(box(x - 1.5, y - 2, 3, 10), box(x - 5, y + 1.5, 10, 3)));
  },
  "repair-gantry": (c, x, y) => {
    part(c, "hull", box(x - 13, y - 10, 26, 6, 2), { depth: 1 });
    part(c, "yellow", box(x - 6, y - 12, 12, 10, 2));
    part(c, "hull", box(x - 2, y - 3, 4, 10), { depth: 1 });
    glow(c, x, y + 9, 5, "yellow");
  },
  "ammo-fabricator": (c, x, y) => {
    part(c, "hull", box(x - 12, y - 11, 24, 22, 3));
    for (const dx of [-8, -2, 4]) {
      part(c, "yellow", box(x + dx, y - 1, 4, 9), { depth: 1 });
      part(c, "brown", poly([x + dx, y - 1], [x + dx + 2, y - 7], [x + dx + 4, y - 1]), { depth: 1 });
    }
  },
  "sensor-mast": (c, x, y) => {
    part(c, "hull", box(x - 2, y - 2, 4, 14), { depth: 1 });
    part(c, "steel", disc(x, y - 5, 9), { depth: 2 });
    glow(c, x, y - 5, 4, "green");
    paint(c, ramps.green[2], arc(x, y - 5, 12, (px, py) => py < y - 8 && px > x, 2));
  },
};

function utility(c: Pixels, module: Utility): void {
  const draw = emblems[module.id];
  if (!draw) throw new Error(`No drawing for ${module.id}`);
  const row = mainRow(module.shape);
  // The sign sits in the middle of the main row, on one cell of it or across two.
  draw(c, row.left + row.width / 2, row.middle);
  for (const [x, y] of row.others) {
    part(c, "hull", box(x * 32 + 8, y * 32 + 8, 16, 16, 4));
    glow(c, x * 32 + 16, y * 32 + 16, 4, "purple");
  }
}

function drawing(c: Pixels, module: Module): void {
  switch (module.type) {
    case "booster": {
      for (const [i, j] of cellsIn(module.shape)) {
        const x = i * 32 + 16, y = j * 32 + 16;
        const kind = module.boost.kind;
        const tint = kind === "salvage" || kind === "vanes" ? "green" : kind === "coil" ? "cyan" :
          kind === "governor" || kind === "spacer" || kind === "fuse" ? "ice" : "orange";
        part(c, "steel", box(x - 12, y - 11, 24, 22, 4));
        for (const d of [-1, 1]) {
          part(c, "hull", box(x + d * 11 - 2, y - 4, 4, 8, 1));
          part(c, tint, box(x - 4, y + d * 9 - 1, 8, 2, 0));
        }
        part(c, "hull", disc(x, y, 7));
        glow(c, x, y, 4, tint);
        if (kind === "spacer" || kind === "coil") {
          part(c, tint, disc(x, y, 7));
          part(c, "hull", disc(x, y, 5));
          glow(c, x, y, kind === "coil" ? 4 : 2, tint);
        } else if (kind === "vanes") {
          for (const d of [-4, 2]) for (let r = -5; r <= 5; r++)
            part(c, tint, box(x + d + 2 - Math.abs(r), y + r, 3, 1, 0));
        } else if (kind === "fuse" || kind === "braid") {
          for (const d of [-4, 4]) part(c, tint, box(x + d - 1, y - 6, 3, 12, 1));
          part(c, kind === "braid" ? tint : "steel", box(x - 3, y - 1, 7, 3, 1));
        } else {
          part(c, tint, box(x - 6, y - 1, 12, 3, 1));
          part(c, tint, box(x - 1, y - 6, 3, 12, 1));
        }
      }
      return;
    }
    case "dronePort": {
      const row = mainRow(module.shape);
      const x = row.left + row.width / 2, y = row.middle;
      const action = module.action;
      if (action.kind === "strike" && action.piercing) {
        part(c, "steel", box(7, 5, 18, 54, 4));
        for (const i of [15, 47]) {
          part(c, "hull", disc(16, i, 9));
          glow(c, 16, i, 5, "cyan");
        }
        part(c, "ice", box(14, 21, 4, 22, 1));
        return;
      }
      const tint = action.kind === "strike" ? (action.overheat ? "red" : "orange")
        : action.kind === "shield" ? "cyan" : action.kind === "guard" ? "ice" : "green";
      for (const dx of [-16, 16]) {
        part(c, "steel", box(x + dx - 5, y - 11, 10, 22, 3));
        glow(c, x + dx, y, 4, tint);
      }
      part(c, "hull", disc(x, y, 11));
      part(c, "steel", disc(x, y, 8));
      glow(c, x, y, 6, tint);
      if (action.kind === "shield") {
        part(c, "ice", box(x - 7, y - 2, 14, 4, 1));
        part(c, "ice", box(x - 2, y - 7, 4, 14, 1));
      }
      for (const [i, j] of row.others) part(c, "steel", box(i * 32 + 7, j * 32 + 7, 18, 18, 4));
      return;
    }
    case "weapon": return weapon(c, module);
    case "reactor": return reactor(c, module);
    case "shield": return shield(c, module);
    case "cargoBay": return cargo(c, module);
    case "thrusters": return thrusters(c, module);
    case "utility": return utility(c, module);
  }
}

/** The plate takes the turned shape, so it is always lit from the same side. The drawing on it is turned. */
export function moduleSprite(module: Module, rotation: Rotation = 0): Pixels {
  const sprite = plate(rotate(module.shape, rotation), accents[module.type]);
  const [columns, rows] = sizeOf(module.shape);
  const on = canvas(columns * 32, rows * 32);
  drawing(on, module);
  // Keeps the drawing inside the module's cells.
  const flat = turn(on, rotation);
  flat.data = flat.data.map((colour, at) => (sprite.data[at] ? colour : null));
  paste(sprite, flat, 0, 0);
  return sprite;
}
