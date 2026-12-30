import { canvas, get, set, type Pixels } from "./pixels";
import { noise } from "./scenery";
import { PALETTES, type PaletteColors } from "./shipPalettes";

const portSize = { width: 940, height: 390 };
export const berth = { x: 83, y: 82, scale: 4 };
const tilt = 0.79;
type Paint = keyof PaletteColors;
const alloys = ["ferric", "glacial", "harbor", "copper", "polar", "solar", "molten"] as const;

/** The metal a seed's station is built from. */
export function stationAlloy(seed: number) {
  const random = noise(seed);
  for (let i = 0; i < 4; i++) random();
  return alloys[Math.floor(random() * alloys.length)]!;
}

export function stationPalette(seed: number) {
  const alloy = stationAlloy(seed);
  return PALETTES.find(p => p.id === alloy)!.c;
}

export function runwayHalfWidth(x: number) {
  return 24 - Math.min(12, Math.floor(Math.max(0, x - 370) / 7));
}

export function apronDetails(seed: number) {
  const random = noise(seed + 873);
  random();
  return { tunnel: random() < 0.45, lights: random() < 0.65, barriers: random() < 0.6, booth: random() < 0.55 };
}

/** Floor plans use a slightly foreshortened Y axis. Each column has a
 * material and a height above the keel, in the same pixels as ship art. */
export function station(seed: number, layout: "compact" | "city" | "apron" = "compact"): Pixels & { entrance: number[] } {
  const entrance: number[] = [];
  const { width, height } = layout === "city" ? portSize : layout === "apron" ? { width: 360, height: 154 } : { width: 320, height: 180 };
  const random = noise(seed);
  const int = (min: number, max: number) => min + Math.floor(random() * (max - min + 1));
  // Keep the compact event station's layout stable.
  for (let i = 0; i < 5; i++) random();
  const palette = stationPalette(seed);
  const levels = new Uint8Array(width * height);
  const paint: Paint[] = [];
  function put(x: number, y: number, z: number, ink: Paint) {
    const i = y * width + x;
    if (z < levels[i]!) return;
    levels[i] = z;
    paint[i] = ink;
  }

  // Chamfered armour, docking rails and recessed service channels.
  function plate(x: number, y: number, w: number, h: number, z: number, ink: Paint, cut = 0) {
    for (let j = 0; j < h; j++) {
      const inset = Math.max(0, cut - Math.min(j, h - j - 1));
      for (let i = inset; i < w - inset; i++) put(x + i, y + j, z, ink);
    }
  }
  function girder(ax: number, ay: number, bx: number, by: number, radius: number) {
    const steps = Math.max(Math.abs(bx - ax), Math.abs(by - ay));
    for (let i = 0; i <= steps; i++) {
      const x = Math.round(ax + (bx - ax) * i / steps);
      const y = Math.round(ay + (by - ay) * i / steps);
      const collar = i % 14 < 3;
      const r = radius + Number(collar);
      plate(x - r, y - r, r * 2 + 1, r * 2 + 1, 5, "mech", 2);
      plate(x - radius + 1, y - radius + 1, radius * 2 - 1, radius * 2 - 1, 6, "shadow", 1);
      plate(x - 1, y - 1, 3, 3, 7, "metal");
      if (collar) {
        plate(x - r, y - r, 2 * r + 1, 2 * r + 1, 8, "mid", 2);
        plate(x - 1, y - 1, 3, 3, 9, "shadow");
      }
    }
  }

  // Segmented torus. Leave the space between the spokes open to the sky.
  function ring(cx: number, cy: number, radius: number, band: number, spokes: number) {
    const phase = random() * Math.PI;
    for (let arm = 0; arm < spokes; arm++) {
      const a = phase + 2 * Math.PI * arm / spokes;
      girder(cx, cy, cx + Math.round(radius * Math.cos(a)), cy + Math.round(tilt * radius * Math.sin(a)), 3);
    }
    const outer = radius + band;
    const sections = spokes * 4;
    for (let y = -outer; y <= outer; y++) {
      for (let x = -outer; x <= outer; x++) {
        const d = Math.hypot(x, y / tilt) - radius;
        if (Math.abs(d) > band) continue;
        const t = (Math.atan2(y / tilt, x) - phase + Math.PI * 4) * sections / (Math.PI * 2);
        const segment = Math.floor(t);
        const seam = t - segment;
        const rib = segment % 4 === 0;
        let z = 10;
        let ink: Paint = "mech";
        if (Math.abs(d) > band - 2) {
          ink = "metal";
          z = 12;
        } else if (seam > 0.08 && seam < 0.94) {
          z = rib ? 17 : 14;
          ink = rib ? "trim" : segment % 2 ? "mid" : "metal";
          if (d < -band + 4) ink = "shadow";
          if (Math.abs(d) < 1 && seam < 0.65) ink = rib ? "accent" : "deep";
          if (rib && seam > 0.4 && seam < 0.61) ink = "light";
          if (!rib && d > band - 5 && d < band - 3 && seam < 0.6) ink = "shadow";
          if (band >= 8 && d > 1 && d < 3 && seam > 0.25 && seam < 0.6) ink = "light";
        } else if (Math.abs(d) < 1.5) ink = "glow";
        put(cx + x, cy + y, z, ink);
      }
    }
  }

  function tower(x: number, y: number, r: number, h: number) {
    plate(x - r, y - r + 3, 2 * r + 1, 2 * r - 5, h, "shadow", Math.floor(r / 2));
    plate(x - r + 1, y - r + 4, 2 * r - 1, 2 * r - 7, h + 2, "mid", Math.floor(r / 2));
    const a = Math.floor(0.65 * r);
    plate(x - a, y - a + 2, a * 2 + 1, a * 2 - 3, h + 3, "trim", 3);
    plate(x - a + 1, y - a + 3, a * 2 - 1, a * 2 - 5, h + 5, "deep", 3);
    plate(x - a + 2, y - 2, a * 2 - 3, 5, h + 6, "glass", 2);
    plate(x - a + 4, y - 2, a - 2, 1, h + 6, "glassHi");
    plate(x - 1, y - 2, 2, 5, h + 6, "mech");
    for (let i = -a + 4; i < a - 2; i += 4) {
      plate(x + i, y + 1, 2, 1, h + 6, "glowHi");
    }
    if (r >= 15) {
      plate(x - 6, y - 9, 13, 6, h + 7, "metal", 2);
      plate(x - 4, y - 8, 9, 3, h + 7, "shadow", 1);
      plate(x - 2, y - 7, 5, 1, h + 7, "glow");
      for (let i = -5; i <= 5; i += 2) plate(x + i, y + 4, 1, 3, h + 6, "metal");
    }
    for (const dir of [-1, 1]) {
      const sx = x + dir * (r - 3);
      plate(sx - 1, y - 2, 3, 6, h + 4, "metal");
      const mast = h + int(9, 17);
      put(sx, y, mast, "glowHi");
      put(sx + dir, y, mast - 2, "trim");
    }
  }

  // Paired fins are banks of photovoltaic panels mounted to a through spar.
  function arrays(x: number, y: number, span: number) {
    girder(x, y - span, x, y + span, 3);
    for (const sign of [-1, 1]) {
      const top = sign < 0 ? y - span : y + 13;
      for (const side of [-1, 1]) {
        const left = side < 0 ? x - 19 : x + 4;
        plate(left, top, 16, span - 12, 8, "metal", 1);
        for (let j = 1; j < span - 13; j++) {
          for (let i = 1; i < 15; i++) {
            const line = i === 7 || j % 8 === 0;
            put(left + i, top + j, 8, line ? "metal" : j % 8 === 1 ? "shadow" : i % 3 === 1 ? "deep" : "mech");
          }
        }
        plate(left + 3, top, 6, 1, 8, "trim");
      }
    }
  }

  function hangar(x: number, y: number, w: number) {
    plate(x - w, y - 12, w * 2, 25, 10, "mech", 5);
    plate(x - w + 1, y - 11, w * 2 - 2, 21, 14, "mid", 4);
    for (let i = -w + 4; i < w - 5; i += 7) {
      plate(x + i, y - 8, 6, 14, 15, "metal", 1);
      plate(x + i, y - 5, 6, 2, 15, "trim");
      for (let k = 0; k < 3; k++) plate(x + i + 1, y + k * 2, 4, 1, 15, "shadow");
    }
    plate(x - 11, y + 7, 22, 6, 14, "deep", 2);
    plate(x - 8, y + 10, 16, 1, 14, "glow");
    for (const side of [-1, 1]) {
      plate(x + side * (w - 2) - 1, y - 4, 3, 10, 15, "trim");
      plate(x + side * (w - 2) - 1, y - 1, 3, 3, 15, "deep");
    }
  }

  function compactStation() {
    const cx = int(172, 190), cy = int(90, 106);
    const style = int(0, 2);
    girder(83, 91, cx, cy, 7);
    girder(cx, cy, 273, cy, 5);
    arrays(273, cy, int(40, 63));
    if (style === 0) {
      ring(cx, cy, int(48, 61), int(8, 11), int(4, 6));
      for (const sign of [-1, 1]) hangar(cx + sign * 52, cy, 14);
    } else if (style === 1) {
      for (const sign of [-1, 1]) {
        const x = cx + sign * 16, y = cy + sign * 37;
        girder(cx, cy, x, y, 6);
        ring(x, y, 32, 6, 4);
        tower(x, y, 12, 16);
      }
    } else {
      for (const sign of [-1, 1]) {
        const y = cy + sign * int(40, 52);
        girder(cx, cy, cx - 22, y, 7);
        girder(cx - 22, y, cx + 46, y, 4);
        hangar(cx - 22, y, 19);
        tower(cx + 46, y, 15, 17);
      }
      ring(cx, cy, 29, 7, 4);
    }
    tower(cx, cy, 20, 23);
    tower(273, cy, 11, 13);

    plate(30, 65, 103, 55, 9, "shadow", 12);
    plate(33, 67, 97, 51, 10, "mech", 10);
    for (const sign of [-1, 1]) {
      const y = 92 + sign * 27;
      const end = y + sign * int(19, 34);
      const x = int(51, 94);
      girder(x, y, x, end, 5);
      hangar(x, end, int(18, 26));
      plate(43, y - 3, 75, 7, 12, "metal", 3);
      for (let i = 0; i < 8; i++) {
        plate(48 + i * 9, y - 1, 5, 2, 12, i % 3 === 0 ? "trim" : "shadow");
        plate(49 + i * 9, 92 + sign * 19, 3, 1, 10, "glowHi");
      }
      for (const sx of [42, 116]) {
        plate(sx - 4, y - 6, 9, 13, 15, "trim", 2);
        plate(sx - 2, y - 3, 5, 6, 16, "deep", 1);
        plate(sx - 1, y - 2, 3, 2, 16, "glow");
      }
    }
    for (let i = 0; i < 6; i++) {
      plate(39 + i * 15, 75, 1, 35, 10, "deep");
      plate(39 + i * 15, 92, 7, 1, 10, "metal");
    }

    for (const side of [-1, 1]) {
      const x = side < 0 ? 37 : 122;
      for (let y = -8; y <= 8; y++) {
        const px = x + 3 - Math.floor(Math.abs(y) / 2);
        plate(px, 92 + y, 2, 1, 10, "trim");
        plate(px - 4, 92 + y, 2, 1, 10, "shadow");
      }
      for (let i = 0; i < 8; i++) {
        plate(49 + i * 9, 92 + side * 16, 7, 1, 10, "shadow");
        plate(49 + i * 9, 92 + side * 20, 3, 1, 10, "glow");
      }
    }
  }

  // Large, stepped habitat drums with a continuous band of glazed galleries.
  function drum(x: number, y: number, r: number) {
    for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
      const d = Math.hypot(i, j / tilt);
      if (d > r) continue;
      const arc = Math.floor((Math.atan2(j / tilt, i) + Math.PI) * 32 / Math.PI);
      const rib = arc % 4 === 0;
      const z = d > r - 6 ? 19 : d > r - 14 ? 24 : d > r - 21 ? 28 : 33;
      const ink = d > r - 3 ? "shadow" : d > r - 6 ? "metal"
        : d > r - 13 ? rib ? "mid" : d > r - 10 ? "glass" : "deep"
        : d > r - 18 ? rib ? "trim" : "light" : arc % 2 ? "mid" : "metal";
      put(x + i, y + j, z, ink);
    }
    tower(x, y, Math.floor(r * 0.53), 39);
  }

  // The terminal shares the habitat's stepped drums, service bays and tower roofs.
  function apron() {
    const hub = int(138, 202);
    const radius = int(28, 32);
    plate(49, 87, 259, 28, 12, "shadow", 9);
    plate(53, 89, 251, 22, 16, "metal", 7);
    for (const [left, right] of [[48, hub - radius + 5], [hub + radius - 5, 305]] as const) {
      const centre = Math.floor((left + right) / 2);
      const half = centre - left;
      plate(left, 78, half * 2, 39, 17, "mid", 11);
      plate(left + 3, 83, half * 2 - 6, 30, 18, "metal", 7);
      for (let x = left + 9; x < right - 7; x += 13) {
        plate(x, 86, 9, 21, 20, "mid", 2);
        plate(x, 89, 9, 3, 20, "trim");
        for (let j = 0; j < 4; j++) plate(x + 2, 96 + j * 2, 5, 1, 20, "shadow");
      }
      tower(centre, 99, int(12, 17), 23);
    }
    drum(hub, 104, radius);
    if (apronDetails(seed).booth) {
      plate(305, 114, 43, 30, 10, "metal", 8);
      tower(326, 128, 16, 16);
    } else {
      hangar(325, 128, 21);
    }
  }

  function city() {
    const cx = int(493, 526), cy = int(190, 211);
    const style = int(0, 2);
    // A broad transit concourse with two enclosed tracks and glazed roofs.
    girder(260, 201, 866, 201, 22);
    for (const sign of [-1, 1]) {
      const rail = 201 + sign * 13;
      plate(270, rail - 5, 590, 10, 9, "deep");
      for (let x = 278; x < 854; x += 24) {
        plate(x, rail - 4, 22, 7, 9, "mech", 2);
        plate(x + 2, rail - 3, 14, 2, 9, "glass");
        plate(x + 2, rail, 16, 1, 9, "shadow");
        plate(x + 18, rail - 2, 2, 4, 9, "trim");
      }
      girder(224, 201 + sign * 86, cx, cy, 10);
    }

    if (style === 0) {
      ring(cx, cy, 168, 30, 8);
      ring(cx, cy, 102, 14, 6);
      drum(cx, cy, 74);
    } else if (style === 1) {
      for (const sign of [-1, 1]) {
        const x = cx + sign * 44, y = cy + sign * 85;
        girder(cx, cy, x, y, 16);
        ring(x, y, 91, 20, 6);
        drum(x, y, 57);
      }
    } else {
      ring(cx, cy, 114, 26, 6);
      drum(cx, cy, 82);
      for (const sign of [-1, 1]) {
        const y = cy + sign * 119;
        girder(cx, cy, cx, y, 14);
        girder(cx - 97, y, cx + 97, y, 12);
        for (const x of [cx - 97, cx + 97]) drum(x, y, 43);
      }
    }
    for (const sign of [-1, 1]) {
      const y = 201 + sign * int(91, 112);
      girder(755, 201, 755, y, 16);
      plate(685, y - 40, 141, 80, 14, "shadow", 20);
      plate(690, y - 36, 131, 72, 18, "mid", 16);
      for (let x = 706; x <= 806; x += 20) {
        plate(x - 8, y - 28, 17, 56, 22, "metal", 5);
        plate(x - 8, y - 18, 17, 5, 22, "trim");
        for (let i = 0; i < 6; i++) plate(x - 6, y - 8 + 4 * i, 13, 2, 22, "deep");
      }
      hangar(755, y + 31, 39);
    }
    drum(755, 201, 60);
    arrays(866, 201, int(133, 166));
    arrays(906, 201, int(96, 142));
    girder(866, 201, 906, 201, 9);
    tower(886, 201, 19, 20);

    // The flight deck cuts through the rings up to the habitat itself.
    // Between twin drums it runs through to the far side of the district.
    const end = style === 1 ? 722 : cx - (style === 0 ? 44 : 48);
    // Record the curved edge where each scan line meets the raised habitat.
    for (let y = 160; y <= 240; y++) {
      let x = end;
      while (x > 340 && levels[y * width + x]! >= 33) x--;
      entrance[y - 21] = x;
    }
    for (let x = 340; x <= end; x++) {
      const half = runwayHalfWidth(x);
      const flare = Math.max(0, 21 - Math.abs(x - 370));
      for (let dy = -half - flare - 4; dy <= half + flare + 4; dy++) {
        const i = (201 + dy) * width + x;
        const edge = Math.abs(dy) - half;
        if (levels[i]! >= 33) continue; // the curved roof overhangs the entrance
        let ink: Paint = "mech";
        if (edge > 2) ink = edge === flare + 4 ? "metal" : "mid";
        else if (edge >= -2) ink = edge === 0 ? (x - 151) % 12 < 5 ? "glow" : "shadow" : "outline";
        else if (x % 28 === 0 && edge < -5) ink = "deep";
        else if (Math.abs(dy) <= 5 && (x + Math.abs(dy) - 348) % 32 < 2 && x >= 370) ink = "glassHi";
        levels[i] = 21;
        paint[i] = ink;
      }
    }
  }

  if (layout === "city") city();
  else if (layout === "apron") apron();
  else compactStation();

  // Paint back to front. Higher columns expose vertical walls, with
  // windows below the lip and dark mechanical courses at the base.
  const image = canvas(width, height);
  const colour = (ink: Paint) => palette[ink].slice(1);
  for (let i = 0; i < levels.length; i++) {
    const z = levels[i]!;
    if (!z) continue;
    const x = i % width, y = Math.floor(i / width);
    const roof = paint[i]!;
    for (let depth = 1; depth <= z; depth++) {
      let wall: Paint = depth === z ? "outline" : depth <= 2 ? "deep" : "mech";
      if (depth === 4 && z >= 10 && x % 9 < 6 && x % 3 !== 2) wall = x % 5 ? "glass" : "glassHi";
      if (depth === 7 && z >= 10) wall = "shadow";
      if (x % 11 === 0) wall = "deep";
      if (depth > 8 && x % 9 === 2) wall = "outline";
      if (depth === 10 && z >= 14 && x % 10 < 3) wall = "glow";
      // Continuous glazing follows the projected wall, with slanted mullions.
      if (layout === "apron" && z >= 10 && depth >= 3 && depth <= 7) {
        const pane = (x + Math.floor(depth / 2)) % 13;
        wall = pane < 2 || depth === 7 ? "deep" : depth === 3 && pane < 9 ? "glassHi"
          : pane === 9 || depth === 6 ? "shadow" : "glass";
      }
      if (depth === 1 && z >= 10) wall = "shadow";
      set(image, x, y - z + depth, colour(wall));
    }
    let tone = roof;
    if (roof === "mid" || roof === "metal" || roof === "shadow") {
      if (levels[i - 1]! < z || levels[i - width]! < z) tone = "light";
      else if (levels[i + 1]! < z || levels[i + width]! < z) tone = "shadow";
      else if (levels[i - width * 3 - 3]! > z + 2) tone = "deep";
    }
    set(image, x, y - z, colour(tone));
  }
  const outlined = canvas(width, height);
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    const pixel = get(image, x, y);
    if (pixel) set(outlined, x, y, pixel);
    else if (get(image, x - 1, y) || get(image, x + 1, y) || get(image, x, y - 1) || get(image, x, y + 1)) {
      set(outlined, x, y, colour("outline"));
    }
  }
  return { ...outlined, entrance };
}
