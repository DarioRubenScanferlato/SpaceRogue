/**
 * T256 experiment, not part of the game: the player ship generator at twice the width and height.
 * A copy of src/scenes/art/generatedShip.ts. Curves (hull profile, wing envelope) are sampled at 2x
 * and the outline, rim shading and seams are one pixel of the finer grid. Hardware is made of
 * rectangles, which are the same at either resolution.
 */
import { type Genes, HullRng as Rng, pressureHull, GRID_W, GRID_H, MID, clamp, hashString } from "../../src/game/hull";
import { type Palette, M, SHADE, PALETTES, materialColor } from "../../src/scenes/art/shipPalettes";
import { canvas, set, type Pixels } from "../../src/scenes/art/pixels";

export type Thruster = { x: number; y: number; len: number };

/** Twice the size. `get` and `set` take the generator's own coordinates; `f…` take fine pixels. */
class Grid {
  data: Uint8Array;
  readonly fw: number;
  readonly fh: number;
  /** Once set, coarse painting only repaints what is there, so it can't square off a curve. */
  clip = false;
  constructor(public w: number, public h: number) {
    this.fw = w * 2;
    this.fh = h * 2;
    this.data = new Uint8Array(this.fw * this.fh);
  }
  fget(x: number, y: number): number {
    if (x < 0 || y < 0 || x >= this.fw || y >= this.fh) return M.EMPTY;
    return this.data[y * this.fw + x]!;
  }
  fset(x: number, y: number, m: number) {
    if (x < 0 || y < 0 || x >= this.fw || y >= this.fh) return;
    this.data[y * this.fw + x] = m;
  }
  get(x: number, y: number): number {
    for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
      const found = this.fget(x * 2 + dx!, y * 2 + dy!);
      if (found) return found;
    }
    return M.EMPTY;
  }
  set(x: number, y: number, m: number) {
    for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
      if (!this.clip || this.fget(x * 2 + dx!, y * 2 + dy!)) this.fset(x * 2 + dx!, y * 2 + dy!, m);
    }
  }
}


export const generatedSprite = (seed: number): Pixels => build(seed).image;

/** Where the hull's exhausts are, in the sprite's pixels. */
export const generatedNozzles = (seed: number): readonly Thruster[] => build(seed).thrust;

interface FleetArt {
  genes: Genes;
  palette: Palette;
  barrels: number;
}

export function opponentSprite(seed: number, art: FleetArt): Pixels {
  const { image } = build(seed, art);
  // Flip horizontally so overhead lighting stays consistent on both ships.
  for (let y = 0; y < image.height; y++) {
    const row = y * image.width;
    for (let x = 0; x < image.width / 2; x++) {
      const other = row + image.width - 1 - x;
      const colour = image.data[other]!;
      image.data[other] = image.data[row + x]!;
      image.data[row + x] = colour;
    }
  }
  return image;
}

function build(seed: number, fleet?: FleetArt): { image: Pixels; thrust: Thruster[] } {
  const { seedNum, genes, size, L, tailX, noseX, bodyLen, twinHull, baseHW, hullHW, bay } = pressureHull(seed, fleet?.genes);
  const density = 0.65;
  const g = new Grid(GRID_W, GRID_H);
  const thrust: Thruster[] = [];
  /** write a cell and its mirror across the centre axis */
  const putSym = (x: number, d: number, m: number) => {
    g.set(x, MID - 1 - d, m);
    g.set(x, MID + d, m);
  };
  const spanSym = (x: number, d0: number, d1: number, m: number) => {
    for (let d = d0; d <= d1; d++) putSym(x, d, m);
  };
  const rectSym = (x0: number, x1: number, d0: number, d1: number, m: number) => {
    for (let x = x0; x <= x1; x++) spanSym(x, d0, d1, m);
  };
  /** repaint an existing surface cell only — never invent pixels in open space */
  const inkSym = (x: number, d: number, m: number) => {
    if (d < 0 || d > MID - 2) return;
    if (g.get(x, MID - 1 - d) === M.EMPTY || g.get(x, MID + d) === M.EMPTY) return;
    putSym(x, d, m);
  };


  for (let x = tailX; x <= noseX; x++) {
    const hw = hullHW[x]!;
    for (const sub of [0, 1]) {
      const beside = hullHW[x + (sub ? 1 : -1)] || hw;
      const fine = Math.round(2 * hw + (beside - hw) / 2) + 1;
      for (let d = 0; d <= fine; d++) {
        g.fset(x * 2 + sub, MID * 2 - 1 - d, M.HULL);
        g.fset(x * 2 + sub, MID * 2 + d, M.HULL);
      }
    }
    if (twinHull) {
      const off = genes.hull === 4 ? 12 : 14;
      rectSym(x, x, off, off + (genes.hull === 4 ? 2 : 4), M.HULL);
    }
  }

  if (twinHull) {
    for (const t of [0.26, 0.62]) {
      const x = tailX + Math.round(bodyLen * t);
      rectSym(x - 2, x + 2, 7, 14, M.MECH);
    }
  }

  // squared-off nose cap / probe base for boxy hulls
  if (genes.hull === 2 || genes.hull === 8) {
    rectSym(noseX - 1, noseX, 0, Math.max(1, Math.round(baseHW * 0.5)), M.HULL);
  }

  // ---- container modules (freighter look) ---------------------------
  const modRng = new Rng((seedNum ^ hashString("modules" + genes.hull)) >>> 0);
  const moduleCount = genes.hull === 8 ? modRng.int(3, 6) : genes.hull === 2 ? modRng.int(1, 3) : 0;
  for (let i = 0; i < moduleCount; i++) {
    const mw = modRng.int(4, 8);
    const mx = tailX + 2 + Math.round((bodyLen - mw - 4) * ((i + modRng.range(0.1, 0.5)) / moduleCount));
    const mh = modRng.int(2, 5);
    rectSym(mx, mx + mw, 0, mh, M.HULL);
    rectSym(mx, mx, 0, mh, M.MECH);
    rectSym(mx + mw, mx + mw, 0, mh, M.MECH);
    if (modRng.chance(0.6)) rectSym(mx + 1, mx + mw - 1, mh, mh, M.TRIM);
  }

  // ---- wings --------------------------------------------------------
  const wingRng = new Rng((seedNum ^ hashString("wing" + genes.wing + size.toFixed(2))) >>> 0);
  const boomRow = { d: 0 };
  let wingSpan = 0;
  if (genes.wing < 9) {
    const forward = genes.wing === 7;
    const rootT = forward ? wingRng.range(0.62, 0.78) : genes.wing === 8 ? wingRng.range(0.04, 0.16) : wingRng.range(0.34, 0.56);
    const rootX = tailX + Math.round(bodyLen * rootT);
    const narrow = genes.wing === 2 || genes.wing === 4;
    const atRoot = Math.max(hullHW[rootX] ?? baseHW, 1);
    const room = MID - 3;
    const spanBias = genes.wing === 8 ? 0.42 : genes.wing === 7 ? 0.55 : narrow ? 0.85 : 1;
    const target = Math.round(L * wingRng.range(0.28, 0.6) * spanBias);
    wingSpan = clamp(Math.max(target, atRoot + 4), 4, room);
    const chordRaw = Math.max(Math.round(wingSpan * (narrow ? 0.8 : 1.15)), Math.round(bodyLen * wingRng.range(0.14, 0.3)));
    const chord = Math.min(chordRaw, Math.max(3, rootX - tailX + 5));
    const tipX = forward ? Math.min(noseX - 1, rootX + chord) : Math.max(0, rootX - chord);

    const shape = (u: number) => {
      switch (genes.wing) {
        case 0:
          return Math.pow(u, 0.72);
        case 1:
          return Math.pow(u, 1);
        case 2:
          return u < 0.82 ? 1 : 1 - (u - 0.82) / 0.24;
        case 3:
          return u < 0.45 ? u * 1.15 : 0.52 + (u - 0.45) * 0.88;
        case 4:
          return 0.34 + 0.66 * Math.min(1, u * 1.7);
        case 5:
          return Math.min(1, 0.25 + u * 1.15);
        case 6:
          return 0.18 + 0.82 * Math.sin(Math.min(1, u * 1.05) * Math.PI * 0.62) * 1.25;
        case 7:
          return Math.pow(u, 0.85);
        case 8:
          return Math.pow(u, 0.5);
        default:
          return u;
      }
    };

    const x0 = Math.min(rootX, tipX);
    const x1 = Math.max(rootX, tipX);
    for (let x = x0; x <= x1; x++) {
      const u = Math.abs(x - rootX) / Math.max(1, Math.abs(rootX - tipX));
      const outer = Math.min(MID - 3, Math.round(atRoot * 0.25 + (wingSpan - atRoot * 0.25) * shape(u)));
      if (outer <= 0) continue;
      const inner = Math.max(0, (hullHW[x] ?? 0) - 1);
      for (const sub of [0, 1]) {
        const fineU = Math.min(1, Math.abs(x + sub / 2 - 0.25 - rootX) / Math.max(1, Math.abs(rootX - tipX)));
        const edge = Math.min(MID * 2 - 5, Math.round(2 * (atRoot * 0.25 + (wingSpan - atRoot * 0.25) * shape(fineU)))) + 1;
        for (let d = inner * 2; d <= edge; d++) {
          g.fset(x * 2 + sub, MID * 2 - 1 - d, M.WING);
          g.fset(x * 2 + sub, MID * 2 + d, M.WING);
        }
      }
      if (genes.wing === 5 && u > 0.9) boomRow.d = outer;
      // trailing-edge control surface: a 1px break along the rear of the plank
      if (x === tipX && outer - inner >= 2) {
        for (let d = inner + 1; d <= outer; d++) putSym(x, d, M.MECH);
      }
      if (outer - inner > 4 && x !== tipX) {
        putSym(x, outer - 2, M.TRIM);
        if (x % 3 !== 0) putSym(x, inner + 2, M.MECH);
      }
    }

    // twin boom pylons: rails running rearward from the wingtips
    if (genes.wing === 5) {
      const back = Math.max(0, tailX - wingRng.int(2, 9));
      rectSym(back, x0 + 1, Math.max(0, boomRow.d - 1), boomRow.d + 1, M.WING);
      rectSym(back, x0 + 1, boomRow.d, boomRow.d, M.MECH);
    }
    // gull-wing kink: outboard plate bends further out
    if (genes.wing === 6) {
      const kx = Math.round(x0 + (x1 - x0) * 0.55);
      rectSym(kx - 1, kx + 1, wingSpan, wingSpan + 2, M.WING);
    }

    // wingtip hardware: gun pods / fuel tanks / nav lights
    const tipXw = forward ? x1 : x0;
    let tipOuter = MID - 3;
    while (tipOuter > 1 && g.get(tipXw, MID + tipOuter) === M.EMPTY) tipOuter--;
    if (wingRng.chance(0.7)) {
      const podW = wingRng.int(2, 4);
      rectSym(tipXw, tipXw + podW, Math.max(0, tipOuter - 2), tipOuter, M.METAL);
      if (wingRng.chance(0.55)) {
        rectSym(tipXw + podW, tipXw + podW, tipOuter - 1, tipOuter, M.GLOW);
        thrust.push({
          x: tipXw - 1,
          y: MID - 1 - (tipOuter - 1),
          len: wingRng.int(3, 7),
        });
        thrust.push({
          x: tipXw - 1,
          y: MID + tipOuter - 1,
          len: wingRng.int(3, 7),
        });
      } else {
        rectSym(tipXw, tipXw + 1, tipOuter, tipOuter, M.SIGNATURE);
      }
    }
  }

  if (bay) {
    const { centre, cells } = bay;
    for (let d = 5; d <= 18; d++) {
      const x = centre - (genes.wing === 7 ? 18 - d : 0);
      rectSym(x - 3, x + 3, d, d, M.WING);
      putSym(x - 2, d, M.TRIM);
    }
    const half = cells * 2;
    rectSym(centre - half - 2, centre + half + 2, 15, 20, M.HULL);
    rectSym(centre - half - 2, centre + half + 2, 20, 20, M.TRIM);
    rectSym(centre + half + 2, centre + half + 6, 17, 18, M.MECH);
    putSym(centre + half + 6, 17, M.SIGNATURE);
  }

  // ---- drives -------------------------------------------------------
  const driveRng = new Rng((seedNum ^ hashString("drive" + genes.drive + size.toFixed(2))) >>> 0);
  const hullAtTail = Math.max(1, hullHW[tailX] || Math.round(baseHW * 0.6));
  const onBooms = genes.wing === 5 && boomRow.d > 0;
  const ht = Math.max(2, hullAtTail);
  let dW = clamp(Math.round(1 + size * 3), 1, 4);
  let bellLen = driveRng.int(3, 6) + Math.round(size * 3);
  let offsets: number[];
  switch (genes.drive) {
    case 0:
      offsets = [0];
      dW += 1;
      break;
    case 1:
      offsets = [Math.max(1, Math.round(ht * 0.5))];
      break;
    case 2:
      offsets = [0, ht + driveRng.int(2, 4)];
      dW = Math.max(1, dW - 1);
      break;
    case 3:
      offsets = [Math.max(1, Math.round(ht * 0.35)), ht + driveRng.int(3, 6)];
      dW = Math.max(1, dW - 1);
      break;
    case 4:
      offsets = [Math.max(2, ht + driveRng.int(0, 2))];
      dW += 2;
      bellLen += 4;
      break;
    case 5:
      offsets = [Math.max(1, Math.round(ht * 0.45))];
      dW = 1;
      bellLen = driveRng.int(2, 3);
      break;
    default:
      offsets = [Math.max(1, Math.round(ht * 0.3)), ht + 1];
      dW = Math.max(1, dW - 1);
      break;
  }
  if (onBooms) offsets = [Math.max(2, boomRow.d), 0];
  offsets = Array.from(new Set(offsets.map((o) => clamp(o, 0, MID - 3 - dW))));
  for (const off of offsets) {
    const rear = Math.max(4, tailX - (genes.drive === 4 ? driveRng.int(2, 6) : driveRng.int(0, 3)));
    const front = Math.min(GRID_W - 4, rear + bellLen);
    const d0 = off;
    const d1 = off + dW - 1;
    rectSym(rear, front, d0, d1, M.METAL);
    rectSym(rear + 1, front - 1, d0, d1, genes.drive === 4 ? M.MECH : M.METAL);
    rectSym(rear, rear, d0, d1, M.GLOW);
    if (dW >= 3) rectSym(rear + 1, rear + 1, d0 + 1, d1 - 1, M.GLOW);
    if (dW >= 2) rectSym(front, front, d0, d1, M.MECH);
    const pLen = clamp(driveRng.int(4, 10) + Math.round(size * 7), 3, Math.max(3, rear - 1));
    const rows = dW === 1 ? [d0] : dW === 2 ? [d0, d1] : [d0, Math.round((d0 + d1) / 2), d1];
    for (const d of rows) {
      thrust.push({
        x: rear - 1,
        y: MID - 1 - d,
        len: pLen,
      });

      thrust.push({
        x: rear - 1,
        y: MID + d,
        len: pLen,
      });
    }
  }

  // ---- bridge / cockpit ---------------------------------------------
  const bridgeRng = new Rng((seedNum ^ hashString("bridge" + genes.bridge)) >>> 0);
  const bx = clamp(noseX - Math.round(bodyLen * bridgeRng.range(0.08, 0.24)), tailX + 2, noseX - 1);
  const hwAtBx = Math.max(1, hullHW[bx] || Math.round(baseHW * 0.6));
  const paintGlass = (x: number, d: number) => {
    putSym(x, d, M.GLASS);
  };
  switch (genes.bridge) {
    case 0: {
      const r = Math.min(2, Math.max(1, Math.round(hwAtBx * 0.5)));
      for (let dx = -r; dx <= r; dx++) {
        const h = Math.max(0, r - Math.abs(dx));
        for (let d = 0; d <= h; d++) paintGlass(bx + dx, d);
      }
      putSym(bx + 1, 0, M.GLASS_HI);
      g.set(bx + 1, MID - 1, M.GLASS_HI);
      break;
    }
    case 1: {
      const len = bridgeRng.int(3, 6);
      for (let i = 0; i < len; i++) {
        putSym(bx + i, 0, M.GLASS);
        putSym(bx + i, 1, M.GLASS);
      }
      putSym(bx + len - 1, 0, M.GLASS_HI);
      break;
    }
    case 2: {
      const w = bridgeRng.int(4, 7);
      rectSym(bx - w + 1, bx, 1, Math.max(2, Math.round(hwAtBx * 0.8)), M.HULL);
      rectSym(bx - w + 1, bx, 0, 0, M.GLASS);
      rectSym(bx - 1, bx, 2, 2, M.GLASS_HI);
      rectSym(bx - w + 1, bx - w + 1, 1, Math.max(2, Math.round(hwAtBx * 0.8)), M.MECH);
      break;
    }
    case 3: {
      putSym(noseX, 0, M.SIGNATURE);
      putSym(noseX - 1, 0, M.GLASS);
      rectSym(bx - 1, bx + 1, Math.max(1, hwAtBx - 1), Math.max(1, hwAtBx - 1), M.METAL);
      putSym(bx, Math.max(1, hwAtBx), M.GLASS);
      break;
    }
    default: {
      const off = Math.max(2, Math.round(hwAtBx * 0.55));
      rectSym(bx - 2, bx + 1, off, off + 1, M.GLASS);
      rectSym(bx + 1, bx + 1, off, off + 1, M.GLASS_HI);
      break;
    }
  }

  // cabin windows along the flanks
  // cabin windows: short lit runs along the flanks, never touching the outline
  const winRng = new Rng((seedNum ^ hashString("windows")) >>> 0);
  if (baseHW >= 3) {
    const wd = Math.max(2, Math.round(baseHW * winRng.range(0.3, 0.55)));
    let x = tailX + 4 + winRng.int(0, 4);
    while (x < noseX - 4) {
      const run = winRng.int(1, 3);
      for (let i = 0; i < run && x + i < noseX - 2; i++) {
        if (g.get(x + i, MID - 1 - wd) !== M.EMPTY && g.get(x + i + 1, MID - 1 - wd) !== M.EMPTY) {
          putSym(x + i, wd, M.GLASS);
        }
      }
      x += run + winRng.int(4, 10);
    }
  }

  // ---- nose probe / antenna mast ------------------------------------
  const junkRng = new Rng((seedNum ^ hashString("greebles" + density.toFixed(2))) >>> 0);
  if (!fleet && junkRng.chance(0.55)) {
    const pl = junkRng.int(2, 6);
    for (let i = 1; i <= pl; i++) putSym(noseX + i, 0, M.METAL);
    putSym(noseX + pl + 1, 0, junkRng.chance(0.5) ? M.SIGNATURE : M.GLOW);
  }

  // ---- turrets + hardpoints -----------------------------------------
  const hpRng = new Rng((seedNum ^ hashString("hardpoints" + density.toFixed(2))) >>> 0);
  const turretCount = clamp(Math.round(size * 4 * (0.4 + density)), 0, 5);
  for (let i = 0; i < turretCount; i++) {
    const tx = tailX + 2 + hpRng.int(0, Math.max(0, bodyLen - 6));
    const td = Math.max(1, Math.round((hullHW[tx] || baseHW) * 0.5));
    if (g.get(tx, MID - 1 - td) === M.EMPTY) continue;
    const ring = (x: number, d: number) => putSym(x, d, M.MECH);
    ring(tx, td);
    ring(tx - 1, td);
    ring(tx + 1, td);
    ring(tx, td - 1);
    ring(tx, td + 1);
    putSym(tx, td, M.SIGNATURE);
    putSym(tx + 1, td, M.METAL);
  }

  // ---- greebles: structured stamps of plating, vents and pods -------
  const stampCount = Math.round((3 + density * 10) * (0.4 + size));
  for (let i = 0; i < stampCount; i++) {
    const sx = tailX + junkRng.int(1, Math.max(2, bodyLen - 4));
    const sd = junkRng.int(1, Math.max(1, baseHW));
    const mat = junkRng.weighted<number>([
      [M.MECH, 4],
      [M.METAL, 4],
      [M.ACCENT, 2],
      [M.TRIM, 2],
    ]);
    const gw = junkRng.int(2, 5);
    const gh = junkRng.int(1, 2);
    let clean = true;
    for (let a = 0; a < gw; a++) {
      for (let b = 0; b < gh; b++) {
        const nd = sd + b;
        if (nd >= MID - 2) clean = false;
        const c = g.get(sx + a, MID - 1 - nd);
        if (c !== M.HULL && c !== M.WING) clean = false;
      }
    }
    if (!clean) continue;
    rectSym(sx, sx + gw - 1, sd, sd + gh - 1, mat);
  }

  g.clip = true;

  // ---- shading pass: flat plating becomes a top-lit hull -----------
  const open = (m: number) => m === M.EMPTY;
  for (let y = 0; y < g.fh; y++) {
    for (let x = 0; x < g.fw; x++) {
      const cur = g.fget(x, y);
      if (cur !== M.HULL && cur !== M.WING) continue;
      const upE = open(g.fget(x, y - 1));
      const rtE = open(g.fget(x + 1, y));
      const dnE = open(g.fget(x, y + 1));
      const lfE = open(g.fget(x - 1, y));
      let out: number;
      if (y < MID * 2) {
        // lit half: top + forward faces catch the dock lights
        if (upE && dnE) out = SHADE.MID;
        else if (upE || rtE) out = SHADE.LIGHT;
        else if (lfE) out = SHADE.MID;
        else out = cur === M.WING && x % 12 === 0 ? SHADE.DARK : SHADE.MID;
      } else {
        // shaded half: the underside rolls away from the lights
        if (upE && dnE) out = SHADE.DARK;
        else if (dnE || lfE) out = SHADE.DEEP;
        else if (upE) out = SHADE.MID;
        else out = SHADE.DARK;
      }
      g.fset(x, y, out);
    }
  }

  // ---- dorsal spine: the keel ridge catches the dock lights ----------
  const plate = (m: number) => m >= SHADE.LIGHT && m <= SHADE.DEEP;
  for (let x = 0; x < g.fw; x++) {
    if (plate(g.fget(x, MID * 2 - 1))) g.fset(x, MID * 2 - 1, SHADE.LIGHT);
    if (plate(g.fget(x, MID * 2))) g.fset(x, MID * 2, SHADE.DARK);
  }

  // ---- structural panel seams --------------------------------------
  const isPlate = (m: number) => m >= SHADE.LIGHT && m <= SHADE.DEEP;
  const seamRng = new Rng((seedNum ^ hashString("seams" + density.toFixed(2))) >>> 0);
  const seamCount = 1 + Math.round(density * 5);
  for (let i = 0; i < seamCount; i++) {
    const sx = tailX + 1 + seamRng.int(0, Math.max(0, bodyLen - 3));
    const strong = seamRng.chance(0.42);
    for (let y = 1; y < g.fh - 1; y++) {
      const cur = g.fget(sx * 2, y);
      if (!isPlate(cur)) continue;
      if (y === MID * 2 - 1 || y === MID * 2) {
        if (strong) g.fset(sx * 2, y, M.MECH);
        continue;
      }
      if (seamRng.chance(0.2)) continue;
      g.fset(sx * 2, y, strong ? M.MECH : SHADE.DEEP);
    }
  }

  // ---- livery pass --------------------------------------------------
  const liveryRng = new Rng((seedNum ^ hashString("livery" + genes.livery)) >>> 0);
  /** outermost filled row-offset for each column (upper half) */
  const outerD: number[] = new Array(GRID_W).fill(-1);
  for (let x = 0; x < GRID_W; x++) for (let d = 0; d < MID; d++) if (g.get(x, MID - 1 - d) !== M.EMPTY) outerD[x] = d;

  switch (genes.livery) {
    case 1: {
      // race stripes: a line tracking the silhouette + a spine stripe
      for (let x = 0; x < GRID_W; x++) {
        const od = outerD[x]!;
        if (od >= 3 && isPlate(g.get(x, MID - 1 - (od - 1)))) inkSym(x, od - 1, M.TRIM);
        if (baseHW >= 5 && isPlate(g.get(x, MID - 1))) inkSym(x, 0, M.TRIM);
      }
      break;
    }
    case 2: {
      // panel wash: horizontal grime streaks along the plate runs
      const streaks = 5 + Math.round(density * 9);
      for (let i = 0; i < streaks; i++) {
        const sx = tailX + liveryRng.int(0, Math.max(1, bodyLen - 6));
        const sd = liveryRng.int(1, Math.max(1, baseHW));
        const len = liveryRng.int(3, 10);
        const grime = liveryRng.chance(0.75) ? SHADE.DARK : M.ACCENT;
        for (let a = 0; a < len; a++) {
          const y = MID - 1 - sd;
          if (isPlate(g.get(sx + a, y))) g.set(sx + a, y, grime);
          const y2 = MID + sd;
          if (isPlate(g.get(sx + a, y2))) g.set(sx + a, y2, grime === SHADE.DARK ? SHADE.DEEP : grime);
        }
      }
      break;
    }
    case 3: {
      // hazard banding: vertical caution bars across the forward hull
      const bandX0 = noseX - Math.max(4, Math.round(bodyLen * liveryRng.range(0.16, 0.3)));
      for (let x = bandX0; x <= noseX; x++) {
        if ((x - bandX0) % 2 !== 0) continue;
        for (let d = 0; d <= baseHW + 1; d++) inkSym(x, d, M.TRIM);
      }
      for (let x = bandX0 - 3; x <= bandX0 - 2; x++) for (let d = 0; d <= baseHW; d++) inkSym(x, d, M.ACCENT);
      break;
    }
    case 4: {
      const gx = tailX + Math.round(bodyLen * liveryRng.range(0.3, 0.6));
      const gd = Math.max(1, Math.round(baseHW * 0.45));
      const sigil: [number, number][] = [
        [0, 0],
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
        [0, 2],
        [2, 0],
        [-2, 0],
      ];
      for (const [ox, oy] of sigil) inkSym(gx + ox, Math.max(0, gd + oy), M.SIGNATURE);
      if (wingSpan > 4) {
        const wx = tailX + Math.round(bodyLen * 0.4);
        inkSym(wx, Math.min(MID - 2, wingSpan), M.SIGNATURE);
        inkSym(wx + 1, Math.min(MID - 2, wingSpan), M.SIGNATURE);
      }
      break;
    }
    case 5: {
      // weathered: rust blooms and chipped paint
      const blobs = 2 + Math.round(density * 5);
      for (let i = 0; i < blobs; i++) {
        const cx = liveryRng.int(tailX, noseX);
        const cy = liveryRng.int(2, GRID_H - 3);
        const r = liveryRng.int(2, 4);
        for (let x = cx - r; x <= cx + r; x++)
          for (let y = cy - r; y <= cy + r; y++) {
            if (!isPlate(g.get(x, y))) continue;
            const manhattan = Math.abs(x - cx) + Math.abs(y - cy);
            if (manhattan > r || !liveryRng.chance(0.45)) continue;
            g.set(x, y, manhattan <= 1 ? M.MECH : SHADE.DEEP);
          }
      }
      break;
    }
    case 6: {
      for (let y = 0; y < GRID_H; y++)
        for (let x = 0; x < GRID_W; x++) if (g.get(x, y) === SHADE.LIGHT && liveryRng.chance(0.55)) g.set(x, y, M.METAL);
      break;
    }
    case 7: {
      // gunline: spine stripe, painted leading edges, vent blocks
      for (let x = 0; x < GRID_W; x++) if (isPlate(g.get(x, MID - 1))) inkSym(x, 0, M.TRIM);
      for (let x = 0; x < GRID_W; x++) {
        const od = outerD[x]!;
        if (od > 0 && g.get(x, MID - 1 - od) === SHADE.LIGHT) g.set(x, MID - 1 - od, M.ACCENT);
      }
      for (let i = 0; i < 4; i++) {
        const vx = tailX + liveryRng.int(2, Math.max(3, bodyLen - 4));
        const vd = liveryRng.int(1, Math.max(1, baseHW - 1));
        if (isPlate(g.get(vx, MID - 1 - vd))) rectSym(vx, vx + 1, vd, vd, M.METAL);
      }
      break;
    }
    default:
      break;
  }

  // Armour belts follow the actual keel, leaving the wing paint legible.
  for (let x = tailX + 2; x < noseX - 3; x++) {
    const edge = hullHW[x]!;
    if (edge < 4) continue;
    for (const sign of [-1, 1]) {
      const at = (depth: number) => sign < 0 ? MID - depth - 1 : MID + depth;
      const panel = (depth: number, colour: number) => {
        if (isPlate(g.get(x, at(depth)))) g.set(x, at(depth), colour);
      };
      panel(edge - 2, sign < 0 ? SHADE.DARK : SHADE.DEEP);
      if ((x - tailX) % 10 < 7) panel(edge - 1, sign < 0 ? SHADE.LIGHT : SHADE.MID);
      if ((x - tailX) % 10 === 7) panel(edge - 1, M.MECH);
      if ((x - tailX) % 16 === 5) panel(edge - 2, M.GLOW);
    }
  }
  // Heat sinks on each engine casing.
  for (const off of offsets) {
    for (let i = 1; i < 7; i++) {
      const x = tailX + i;
      const d = off + Math.floor(dW / 2);
      if (g.get(x, MID + d) === M.EMPTY) continue;
      inkSym(x, d, i % 2 ? M.MECH : M.METAL);
      if (i < 6) inkSym(x, d + 1, M.ACCENT);
    }
  }

  // Recessed machinery uses the same eight-pixel pitch as fitted player
  // modules. Clip to the actual keel, especially on narrow interceptors.
  if (fleet) {
    const start = tailX + Math.floor((bodyLen - 24) / 2);
    for (let i = 0; i < 24; i++) {
      const x = start + i;
      const col = i % 8;
      const depth = Math.min(3, hullHW[x]! - 2);
      for (let d = 0; d <= depth; d++) {
        const rim = col === 0 || col === 7 || d === depth;
        if (rim) {
          putSym(x, d, SHADE.DEEP);
          if (col !== 7) g.set(x, MID - 1 - d, SHADE.LIGHT);
        } else {
          putSym(x, d, M.MECH);
          if (i < 8 && col % 2 && d < 2) putSym(x, d, M.METAL);
          if (i >= 8 && i < 16) {
            if (col >= 2 && col <= 5 && d < 2) putSym(x, d, M.TRIM);
            if ((col === 3 || col === 4) && !d) putSym(x, d, M.GLOW);
          }
          if (i >= 16 && d === (fleet.barrels > 1 ? 1 : 0)) putSym(x, d, M.METAL);
        }
      }
    }
  }

  // Mount the battery into the bow before outlining it. Paired barrels
  // share an armoured yoke so narrow noses can carry them too.
  if (fleet) {
    const d = fleet.barrels > 1 ? 3 : 0;
    rectSym(noseX - 7, noseX - 4, 0, d + 1, M.MECH);
    rectSym(noseX - 6, noseX - 5, 0, d + 1, M.ACCENT);
    rectSym(noseX - 7, GRID_W - 2, d, d, M.METAL);
    putSym(noseX - 3, d, M.TRIM);
    putSym(GRID_W - 2, d, M.GLOW);
  }

  // ---- silhouette outline, one fine pixel -------------------------
  {
    const marks: number[] = [];
    for (let y = 0; y < g.fh; y++) {
      for (let x = 0; x < g.fw; x++) {
        if (g.fget(x, y) === M.EMPTY && (g.fget(x - 1, y) || g.fget(x + 1, y) || g.fget(x, y - 1) || g.fget(x, y + 1))) marks.push(y * g.fw + x);
      }
    }
    for (const i of marks) g.data[i] = M.OUTLINE;
  }

  const palette = fleet?.palette ?? PALETTES[seedNum % PALETTES.length]!;
  const image = canvas(g.fw, g.fh);
  const colors = new Map<number, string>();
  g.data.forEach((mat, i) => {
    if (!mat) return;
    if (!colors.has(mat)) colors.set(mat, materialColor(mat, palette).slice(1));
    image.data[i] = colors.get(mat)!;
  });
  for (const jet of thrust) {
    for (let i = 0; i < Math.min(jet.len, 5); i++) {
      const colour = i < 2 ? palette.c.glowHi : palette.c.glow;
      for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) set(image, (jet.x - i) * 2 + dx!, jet.y * 2 + dy!, colour.slice(1));
    }
  }
  return { image, thrust };
}
