// T244. Study only. Coordinates relative to the stock hull's midline and longitudinal centre.
import { HullRng, pressureHull } from "../../src/game/hull";
import { generatedSprite } from "../../src/scenes/art/generatedShip";
import { PALETTES, type PaletteColors } from "../../src/scenes/art/shipPalettes";

type Ink = keyof PaletteColors;
type Section = [distance: number, aft: number, fore: number];
export const routes = ["Interceptor", "Gunship", "Freighter", "Cruiser", "Carrier", "Scout"];

export function grow(seed: number, stage: number, route: number) {
  const { genes, tailX, noseX, baseHW, bodyLen, hullHW } = pressureHull(seed);
  const c = PALETTES[seed % PALETTES.length]!.c;
  const stock = generatedSprite(seed);
  const width = 144,
    height = 100;
  const pixels = Array<string | null>(width * height).fill(null);
  const mid = Math.floor((tailX + noseX) / 2);
  const index = (x: number, y: number) => {
    if (Math.abs(x) >= width / 2 || Math.abs(y + 0.5) >= height / 2)
      throw Error(`Outside hull sheet: ${seed}, ${stage}, ${route}, ${x}, ${y}`);
    return (y + height / 2) * width + x + width / 2;
  };
  const put = (x: number, y: number, ink: Ink) => {
    pixels[index(x, y)] = c[ink];
  };
  function original(core: boolean) {
    stock.data.forEach((v, i) => {
      if (!v) return;
      const x = (i % stock.width) - mid,
        y = Math.floor(i / stock.width) - stock.height / 2;
      if (core && (Math.abs(y + 0.5) > 6 || v === c.outline.slice(1))) return;
      pixels[index(x, y)] = "#" + v;
    });
  }
  original(false);
  if (!stage) return { width, height, pixels };
  const rng = new HullRng(seed ^ 0x31a50);
  const t = stage - 1;
  const span = 27 + rng.int(-2, 3) + t * (10 + (genes.wing % 4));
  const root = Math.round(bodyLen / 2);
  // Find the centre of the stock wing or boom beyond the pressure hull.
  // Its position carries through to the tips, spars and engine placement.
  let mass = 0,
    moment = 0;
  for (let x = tailX; x <= noseX; x++) {
    for (let d = hullHW[x]! + 1; d < stock.height / 2; d++) {
      if (!stock.data[(stock.height / 2 + d) * stock.width + x]) continue;
      mass += d;
      moment += (x - mid) * d;
    }
  }
  const anchor = mass ? Math.round(moment / mass) : 0;
  const tip = Math.max(-7, Math.min(7, Math.round(anchor * 0.55) + rng.int(-3, 3)));
  const beam = Math.max(8, baseHW);
  const rib = rng.int(7, 12);
  const flare = genes.drive === 4 ? 1 : 0;
  const offset = genes.wing === 7 ? 6 : genes.wing === 1 ? -5 : 0;

  // Loft a shell between cross sections. Draw the upper and lower halves
  // with the same structure but a fixed overhead light.
  function shell(rows: Section[], stripe = 0) {
    const last = rows.at(-1)![0];
    for (let d = rows[0]![0]; d <= last; d++) {
      const n = rows.findIndex(([at]) => at >= d);
      const [a, l, r] = rows[Math.max(0, n - 1)]!,
        [b, L, R] = rows[n]!;
      const u = (d - a) / Math.max(1, b - a);
      const left = Math.round(l + (L - l) * u),
        right = Math.round(r + (R - r) * u);
      for (const sign of [-1, 1]) {
        const y = sign < 0 ? -d - 1 : d;
        const lit = sign < 0;
        for (let x = left; x <= right; x++) {
          const back = x - left,
            front = right - x;
          const depth = (d - rows[0]![0]) / (last - rows[0]![0]);
          const seam = (front + Math.floor(d * 0.38)) % rib;
          let k: Ink = lit ? "mid" : "shadow";
          if (depth < 0.22) k = lit ? "shadow" : "mid";
          if (depth > 0.81) k = lit ? "light" : "deep";
          if (seam === 0 && d % 9 > 1) k = lit ? "shadow" : "deep";
          if (seam === 1 && d % 9 > 1 && lit) k = "light";
          if (genes.livery === 3 && front < 10 && (front + d) % 4 < 2) k = "trim";
          if (genes.livery === 1 && d % 13 === 0 && front > 6) k = "accent";
          if (seam === 2 && d % 9 === 4 && back > 4) k = "metal";
          if (seam === 2 && d % 9 === 5 && back > 4) k = "mech";
          if (back < 3) k = back === 1 ? "metal" : "mech";
          if (front === stripe + 3 || front === stripe + 4) k = "trim";
          if (front === 1) k = "light";
          if (!front || !back || d === last) k = lit ? "deep" : "mech";
          put(x, y, k);
        }
      }
    }
  }

  // Paired components use distance from the keel. Light still comes from above.
  function pair(x: number, d: number, upper: Ink, lower: Ink = upper) {
    put(x, -1 - d, upper);
    put(x, d, lower);
  }

  // Vary the cross section along the length of a raised fairing. Rivets and
  // inspection breaks follow the panel, including where its sides slope.
  function fairing(a: number, b: number, d: number, h: number, sweep = 0, inset = false) {
    const pitch = rib + ((d + genes.livery) % 4);
    for (let x = a; x <= b; x++) {
      const u = (x - a) / (b - a);
      const at = d + Math.round(sweep * u);
      const rad = Math.min(at, Math.round(h * Math.min(1, 0.48 + u * 3.4, 0.15 + (1 - u) * 2.1)));
      const split = (x - a + (seed % 5)) % pitch;
      for (let j = -rad; j <= rad; j++) {
        const edge = rad - Math.abs(j);
        let top: Ink = "mid",
          bot: Ink = "mid";
        if (edge === 0) {
          top = "mech";
          bot = "mech";
        } else if (inset) {
          top = bot = edge === 1 ? "deep" : "mech";
          if (split % 3 === 0 && edge > 1) {
            top = "metal";
            bot = "shadow";
          }
        } else if (edge === 1) {
          top = j > 0 ? "light" : "shadow";
          bot = j > 0 ? "deep" : "light";
        } else if (split === 0) {
          top = "shadow";
          bot = "deep";
        } else if (j > 0) {
          top = "mid";
          bot = "shadow";
        } else if (j < 0) {
          top = "shadow";
          bot = "mid";
        }
        if (!inset && edge > 1 && (x - a === 4 || x - a === 5 || (j === 0 && u > 0.7))) top = bot = "trim";
        if (edge > 0 && split === 2 && j === rad - 2) top = bot = "glassHi";
        pair(x, at + j, top, bot);
      }
    }
  }

  function drive(x: number, d: number, h: number, length: number) {
    for (let j = -h; j <= h; j++) {
      const edge = h - Math.abs(j);
      const reach = 2 + Math.round(length * (edge / h) ** 0.7);
      const split = genes.drive === 3 && h > 2 && j === 0;
      for (let i = 1; i <= reach; i++) {
        if (!split) pair(x - i, d + j, i < reach * 0.55 ? "glowHi" : "glow");
      }
      for (let i = 0; i < 7; i++) {
        const k = !edge ? "mech" : i === 0 ? "glow" : i % 3 === 1 ? "metal" : "deep";
        pair(x + i, d + j, k);
      }
    }
  }

  function rail(start: number, end: number, d: number) {
    for (let x = start; x <= end; x++) {
      const collar = x < start + 6 || end - x === 3 || end - x === 4;
      const h = collar ? 2 : 1;
      pair(x, d + h, "metal", "mech");
      pair(x, d - h, "mech", "metal");
      pair(x, d, x === end ? "glowHi" : collar ? "trim" : "deep");
      if (collar) {
        pair(x, d + 1, "shadow", "deep");
        pair(x, d - 1, "deep", "mid");
      }
    }
  }
  const stern = -root - 4 - 7 * t;
  const bow = root + 3 + 8 * t;

  const shoulder = tip + (genes.wing % 5);
  if (route === 0) {
    // Swept delta. Concave trailing edge, with the drives buried in the roots.
    const end = -32 - 10 * t + tip + offset;
    shell([
      [3, -root, root + 6 * t],
      [beam, -root + 2, root - 4],
      [16, -18 + tip, 5 + 3 * t],
      [span - 7, end + 7, -10 - 9 * t],
      [span, end, end + 6],
    ]);
    shell([
      [4, stern + 6, bow],
      [9, stern + 3, root - 5],
      [15, -21, 0],
      [18 + 3 * t, -23, -13],
    ]);
    fairing(stern, 11 + tip, 12, 6, -3);
    drive(stern - 3, 12, 3 + flare, 7 + 5 * t);
    fairing(stern + 9, tip, 12, 3, -2, true);
    fairing(end - 2, end + 13, span - 2, 2, -3);
    if (t) {
      fairing(-20, 17, 20, 4, -12);
      rail(12, 35 + tip, 9);
      drive(end - 3, span - 2, 1, 6);
    }
  } else if (route === 2) {
    // Each hold spans the full depth between an inner rail and a chamfered rim.
    const edge = span - 4;
    shell(
      [
        [3, stern, bow],
        [10, stern - 3, bow + 2],
        [edge - 6, stern + 5, bow - 6],
        [edge, stern + 14, bow - 14],
      ],
      2,
    );
    const count = 3 + t + (genes.drive % 2),
      x0 = stern + 10;
    for (let i = 0; i < count; i++) {
      const x = x0 + Math.round((i * (bow - 10 - x0)) / count);
      const w = Math.round(((i + 1) * (bow - 10 - x0)) / count) + x0 - x;
      const stop = edge - 2 - rng.int(0, 3) - (i === 0 || i === count - 1 ? 2 : 0);
      shell(
        [
          [8, x + 1, x + w - 2],
          [12, x, x + w - 1],
          [stop - 3, x, x + w - 1],
          [stop, x + 3, x + w - 4],
        ],
        w,
      );
      for (let j = 12; j < stop - 2; j++) {
        pair(x + 2, j, "metal", "shadow");
        if ((j + seed) % 7 === 0) for (let k = 3; k < w - 2; k++) pair(x + k, j, "shadow", "deep");
      }
      for (let k = 3; k < w - 3; k++) pair(x + k, stop - 3, "trim");
      pair(x + 4, 13, "glassHi");
    }
    fairing(stern - 1, bow + 2, 8, 3);
    fairing(stern - 4, stern + 16, 16, 6, 1);
    drive(stern - 6, 16, 3, 7 + 3 * t);
    fairing(bow - 15, bow + 5, 13, 6, -4);
    if (t) {
      fairing(stern + 6, bow - 7, edge - 1, 4);
      drive(stern + 3, edge - 1, 2, 6);
      fairing(stern + 15, tip + 10, edge - 1, 2, 0, true);
    }
  } else if (route === 1) {
    // A broad root carries the main rail, tapering to a fork outboard.
    const gun = span - 6;
    shell([
      [4, stern, bow - 5],
      [11, stern + 3, bow - 8],
      [gun - 5, -20 + tip, 16 + shoulder],
      [gun, tip - 15, 23 + shoulder],
      [span, tip - 9, 6 + shoulder],
    ]);
    fairing(stern - 1, 20, 10, 5);
    drive(stern - 4, 10, 3, 8 + t * 4);
    fairing(-16 + tip, 29 + tip, gun, 6);
    rail(15 + tip, 42 + tip + 12 * t, gun);
    fairing(-9 + tip, 13 + tip, gun, 3, 0, true);
    if (t) {
      fairing(-27, 35, 17, 6, -4);
      rail(24, 40 + tip, 14);
      fairing(-22, 0, 17, 3, -2, true);
      drive(-28, 17, 2, 6);
    }
  } else if (route === 3) {
    // Radial armour laps over a recessed circular track. Cut the rim into
    // sectors with navigation lights on the joins.
    const radius = span - 1,
      cx = tip;
    const rx = radius + 3 + (genes.hull % 5);
    for (let d = 3; d <= radius; d++) {
      for (let x = cx - rx; x <= cx + rx; x++) {
        const u = (x - cx) / rx,
          v = d / radius;
        const h = Math.hypot(u, v);
        const theta = Math.atan2(v, u);
        const sector = (theta * (6 + (genes.wing % 4))) / Math.PI;
        const f = sector % 1;
        const seam = f < 0.055 || f > 0.945;
        if (h > 1 || (h > 0.65 && (theta < 0.29 || theta > 2.82))) continue;
        let a: Ink = "mid",
          b: Ink = "shadow";
        if (h > 0.96) {
          a = "light";
          b = "deep";
        } else if (h > 0.91) a = b = "trim";
        else if (h > 0.87 || seam) {
          a = "shadow";
          b = "deep";
        } else if (h > 0.81 && f < 0.17) a = b = "glassHi";
        else if (h > 0.74) {
          a = "light";
          b = "mid";
        } else if (h > 0.65) {
          a = b = seam ? "metal" : f < 0.45 ? "glow" : "mech";
        } else if (h > 0.58) {
          a = "shadow";
          b = "deep";
        } else if (h > 0.49) {
          a = "light";
          b = "mid";
        }
        pair(x, d, a, b);
      }
    }
    fairing(stern + 1, bow, 9, 5, 0);
    drive(stern - 2, 9, 3, 7 + 6 * t);
    fairing(stern + 10, tip + 3, 9, 3, 0, true);
    if (t) {
      fairing(cx - 17, cx + 20, 19, 4, -2);
      rail(cx + 19, bow + 7, 17);
    }
  } else if (route === 4) {
    // Open truss between the original keel and a pair of launch decks.
    const flight = span - 6;
    for (const x of [-18 + tip, 11 + tip]) {
      shell(
        [
          [4, x - 10, x + 12],
          [flight - 6, x - 5, x + 4],
          [flight, x - 6, x + 6],
        ],
        1,
      );
    }
    const rear = stern - 5,
      front = bow + 8 + tip;
    shell([
      [flight - 8, rear + 8, front - 14],
      [flight - 5, rear, front - 6],
      [flight + 3, rear + 3, front],
      [flight + 7, rear + 11, front - 8],
    ]);
    fairing(rear + 3, front - 6, flight - 5, 3);
    fairing(rear + 10, front, flight + 5, 3, -2);
    for (let x = rear + 5; x < front - 7; x++) {
      for (let y = -2; y <= 2; y++) pair(x, flight + y, "mech");
      const u = x - rear;
      if (u % 8 < 4) pair(x, flight, "metal");
      if (u % 5 === 1) pair(x, flight - 2, "glowHi");
      if (front - x < 15) pair(x, flight + (u % 3), "trim");
    }
    drive(rear - 3, flight, 4, 8 + t * 4);
    fairing(stern, bow - 6, 8, 4);
    if (t) {
      fairing(-21, 10 + tip, 14, 4, -3);
      drive(-23, 14, 2, 6);
      rail(10, 38, 11);
      fairing(rear + 18, tip + 14, flight + 6, 3, -1, true);
    }
  } else {
    // Forward-swept tips with a second, shorter trailing stabiliser.
    const point = bow + 4 + tip;
    shell(
      [
        [3, stern + 6, root - 4],
        [11, -19, root - 8],
        [span - 9, tip, point - 10],
        [span - 3, point - 17, point],
        [span, point - 9, point + 1],
      ],
      1,
    );
    shell(
      [
        [5, stern - 1, 12],
        [12, stern - 4, 2],
        [span - 8, stern - 7, stern + 6],
      ],
      0,
    );
    fairing(stern - 2, 20, 10, 5);
    drive(stern - 6, 10, 3, 8 + t * 4);
    fairing(point - 22, point + 4, span - 5, 3, 3);
    if (t) {
      fairing(-3, point - 2, 18, 3, 16);
      fairing(stern - 7, stern + 15, span - 9, 3, -7);
      drive(stern - 9, span - 9, 2, 8);
      rail(point - 1, point + 8, span - 2);
    }
  }
  original(true);
  if (route === 1 && t) {
    // One long spinal weapon ends ahead of the original bridge.
    fairing(root - 2, 55, 3, 3, -1);
    for (let x = root + 1; x <= 64; x++) {
      const collar = x >= 53 && x <= 58;
      pair(x, 0, x === 64 ? "glowHi" : x % 6 === 0 ? "trim" : "glow");
      pair(x, 1, "metal", "shadow");
      pair(x, 2, collar ? "light" : "mech", collar ? "mid" : "mech");
      if (collar) pair(x, 3, "trim");
    }
  }
  const filled = pixels.slice();
  for (let i = 0; i < filled.length; i++) {
    if (!filled[i] && (filled[i - 1] || filled[i + 1] || filled[i - width] || filled[i + width]))
      pixels[i] = c.outline;
  }
  return { width, height, pixels };
}
