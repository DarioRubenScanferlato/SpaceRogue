import { hashString, HullRng } from "../../game/hull";
import { cellsOf, rotate, type Module, type Rotation } from "../../game/ship";
import { moduleMarks } from "./moduleMarks";
import { canvas, get, ramps, set, turn } from "./pixels";
import { PALETTES } from "./shipPalettes";

export const panelSize = 8;

/** The colour round a part's mark says what type it is. */
const frames: Record<Module["type"], string> = {
  weapon: ramps.red[1], reactor: ramps.orange[1], cargoBay: ramps.brown[1], shield: ramps.cyan[1],
  thrusters: ramps.green[2], utility: ramps.purple[1], booster: ramps.yellow[2], dronePort: ramps.steel[2],
};

/** Fitted parts inherit metal and paint from their host. Rotate the machinery,
 * then light the panel edges from above in ship coordinates. */
export function installedSprite(module: Module, rotation: Rotation, seed: number) {
  const palette = PALETTES[seed % PALETTES.length]!.c;
  const rng = new HullRng(seed ^ hashString(module.id));
  const size = panelSize;
  const parts = canvas(Math.max(...module.shape.map(row => row.length)) * size, module.shape.length * size);
  const cells = cellsOf(module.shape);
  const spine = module.shape.map(row => row.split("#").length - 1);
  const main = spine.indexOf(Math.max(...spine));
  const first = module.shape[main]!.indexOf("#");
  const inMain = cells.filter(cell => cell.y === main);
  // A gun carries its mark at the breech, everything else in the middle.
  const marked = module.type === "weapon" ? inMain[0]! : inMain[Math.floor((inMain.length - 1) / 2)]!;
  const mark = moduleMarks[module.id];
  if (!mark) throw new Error(`No drawing for ${module.id}`);
  const [ramp, glyph] = mark;
  const inks: Record<string, string> = { "*": ramps[ramp][1], "+": ramps[ramp][2], "#": ramps.steel[1] };
  for (const cell of cells) {
    const put = (x: number, y: number, paint: string) =>
      set(parts, cell.x * size + x, cell.y * size + y, paint.slice(1));
    const box = (x: number, y: number, w: number, h: number, paint: string) => {
      for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) put(i, j, paint);
    };
    const { mech, metal, trim, glow, glowHi, shadow, deep, light, accent } = palette;
    // Recesses, vents and diagnostic lamps on support cells.
    box(1, 2, 6, 4, mech);
    for (let j = 2; j < 6; j += 2) box(2, j, rng.int(3, 5), 1, metal);
    put(rng.int(2, 5), 5, trim);
    switch (module.type) {
      case "weapon": {
        if (cell.y !== main) break;
        box(0, 2, 8, 4, mech);
        const barrels = module.shots > 1 ? [2, 5] : [3];
        for (const y of barrels) {
          box(0, y, 8, 1, light);
          if (!module.ammoPerShot) for (const x of [2, 5]) box(x, y, 1, 2, trim);
          if (cell.x === first + spine[main]! - 1) box(6, y, 1, 2, glowHi);
        }
        break;
      }
      case "reactor":
        if (module.hullDamageSeconds && cell.y === main && cell.x !== first + 1) {
          for (const y of [1, 3, 5]) box(2, y, 4, 1, glow);
          break;
        }
        if (module.hullDamageSeconds ? cell.y === main && cell.x === first + 1 : cell === cells[Math.floor(cells.length / 2)]) {
          box(2, 1, 4, 6, mech);
          box(2, 3, 4, 2, glow);
          box(3, 2, 2, 4, glow);
          box(3, 3, 2, 2, glowHi);
        }
        break;
      case "cargoBay":
        box(1, 1, 6, 6, deep);
        box(2, 2, 4, 4, metal);
        box(3, 2, 1, 4, shadow);
        box(2, 3, 4, 1, trim);
        break;
      case "shield":
        if (typeof module.restores === "object") {
          box(1, 2, 6, 4, glow);
          box(2, 1, 4, 6, glow);
          box(2, 2, 4, 4, deep);
          box(3, 3, 2, 2, glowHi);
          break;
        }
        box(2, 1, 4, 6, mech);
        for (let j = 0; j < 3; j++) {
          put(2 + j, 2 + j, glowHi);
          put(2 + j, 5 - j, glow);
        }
        break;
      case "thrusters":
        box(1, 1, 2, 6, deep);
        box(1, 2, 1, 4, glow);
        box(2, 3, 3, 2, glowHi);
        break;
      case "booster":
        box(1, 1, 6, 6, deep);
        switch (module.boost.kind) {
          case "spacer":
          case "coil":
            box(1, 2, 6, 4, trim);
            box(2, 1, 4, 6, trim);
            box(2, 2, 4, 4, deep);
            box(3, 3, 2, 2, glowHi);
            break;
          case "fuse":
          case "braid":
            for (const x of [2, 5]) {
              box(x, 1, 1, 6, trim);
              box(x, 3, 1, 2, glowHi);
            }
            if (module.boost.kind === "braid") box(3, 3, 2, 2, accent);
            break;
          case "vanes":
            for (let i = 0; i < 3; i++) box(2 + i, 1 + i, 2, 6 - i * 2, i === 2 ? glowHi : trim);
            break;
          case "punch":
            box(1, 3, 6, 2, trim);
            box(3, 1, 2, 6, trim);
            box(3, 3, 2, 2, glowHi);
            break;
          case "governor":
            box(1, 3, 6, 2, metal);
            box(2, 1, 4, 6, trim);
            box(3, 2, 2, 4, deep);
            put(3, 3, glowHi);
            break;
          case "salvage":
            for (const x of [1, 3, 5]) {
              box(x, 2, 1, 4, trim);
              put(x, 1, light);
              put(x, 5, glow);
            }
            break;
          case "siege":
            box(1, 2, 6, 4, metal);
            box(2, 2, 4, 4, accent);
            box(3, 3, 2, 2, glowHi);
            break;
        }
        break;
      case "dronePort":
        box(2, 1, 4, 6, deep);
        for (const x of [2, 5]) box(x, 2, 1, 4, glow);
        box(3, 3, 2, 2, light);
        break;
      case "utility":
        box(3, 1, 2, 6, accent);
        box(3, 3, 2, 2, glowHi);
        break;
    }
    if (cell === marked) {
      box(1, 1, 6, 6, `#${frames[module.type]}`);
      box(2, 2, 4, 4, deep);
      glyph.split("/").forEach((row, y) => [...row].forEach((ink, x) => {
        if (inks[ink]) put(2 + x, 2 + y, `#${inks[ink]}`);
      }));
    }
    // A fitted rail on the first refit, a matched pair with bright contacts on the second.
    if (module.rank) {
      for (const y of module.rank === 1 ? [1] : [1, 6]) {
        box(1, y, 6, 1, module.rank === 1 ? trim : accent);
        put(1, y, light);
        put(6, y, glowHi);
      }
    }
  }
  const image = turn(parts, rotation);
  const shape = rotate(module.shape, rotation);
  const has = (x: number, y: number) => shape[Math.floor(y / size)]?.[Math.floor(x / size)] === "#";
  for (const { x, y } of cellsOf(shape)) {
    const base = rng.chance(0.25) ? palette.metal : palette.mid;
    for (let j = y * size; j < (y + 1) * size; j++) {
      for (let i = x * size; i < (x + 1) * size; i++) {
        const rim = !has(i, j - 1) || !has(i - 1, j) ? palette.light :
          !has(i, j + 1) || !has(i + 1, j) ? palette.outline : undefined;
        if (rim) set(image, i, j, rim.slice(1));
        else if (!get(image, i, j)) set(image, i, j, (i % size && j % size ? base : palette.shadow).slice(1));
      }
    }
  }
  return image;
}
