import { generatedSprite } from "./generatedShip";
import { disc, get, paint, paste, set, type Shape } from "./pixels";
import { noise } from "./scenery";
import { apronDetails, runwayHalfWidth, station, stationPalette } from "./station";

export const launch = { x: 235, y: 180, scale: 3 };
export const welds = [{ x: 87, y: 243 }, { x: 297, y: 244 }];

/** The deck is a single hull. The east end meets the station concourse. */
export function shipyard(seed: number) {
  const c = station(seed, "city");
  const random = noise(seed + 317);
  const alloy = stationPalette(seed);
  // Harbor Yellow uses the same paint for trim and the taxiway.
  const palette = alloy.trim === alloy.mech ? { ...alloy, trim: alloy.accent } : alloy;
  type Ink = keyof typeof palette;
  const ink = (key: Ink) => palette[key].slice(1);
  const fill = (key: Ink, shape: Shape) => paint(c, ink(key), shape);
  const details = apronDetails(seed);
  // Blend only over solid pixels so light and cast shadows stay on the deck.
  function shade(x: number, y: number, key: Ink, strength: number) {
    const pixel = get(c, x, y);
    if (!pixel) return;
    const a = parseInt(pixel, 16), b = parseInt(ink(key), 16);
    let rgb = 0;
    for (const shift of [0, 8, 16]) {
      rgb |= Math.round(((a >> shift) & 255) * (1 - strength) + ((b >> shift) & 255) * strength) << shift;
    }
    set(c, x, y, rgb.toString(16).padStart(6, "0"));
  }
  const rect = (key: Ink, x: number, y: number, w: number, h: number, cut = 0) => {
    for (let j = 0; j < h; j++) {
      const dx = Math.max(0, cut - Math.min(j, h - j - 1));
      c.data.fill(ink(key), (y + j) * c.width + x + dx, (y + j) * c.width + x + w - dx);
    }
  };
  const armour = (x: number, y: number, w: number, h: number, cut: number, face: Ink = "mid") => {
    rect("outline", x, y, w, h + 3, cut);
    rect("shadow", x + 1, y + 1, w - 2, h, cut);
    rect("light", x + 1, y, w - 2, h - 2, cut);
    rect(face, x + 2, y + 2, w - 4, h - 4, cut - 1);
  };
  const windows = (x: number, y: number, w: number) => {
    rect("outline", x, y, w, 7, 2);
    for (let i = 3; i < w - 4; i += 5) {
      rect(random() > 0.18 ? "glass" : "deep", x + i, y + 1, 3, 4);
      rect("glassHi", x + i, y + 1, 2, 1);
    }
  };

  // Lower decks, window rows and the stepped lip of the open apron.
  rect("outline", 21, 86, 344, 230, 34);
  rect("mech", 24, 88, 338, 224, 33);
  for (let i = 0; i < 6; i++) {
    const x = 56 + 46 * i;
    rect("shadow", x, 280, 42, 27, 4);
    windows(x + 2, 295, 38);
    rect("metal", x, 306, 42, 2);
  }
  armour(17, 81, 352, 205, 30);
  rect("outline", 23, 88, 340, 192, 26);
  rect("mech", 26, 91, 334, 185, 24);
  // Large expansion joints, access hatches and maintenance markings.
  for (let x = 35; x < 334; x += 32) {
    for (const y of [114, 211]) {
      const h = y === 114 ? 39 : 56;
      rect("deep", x, y, 31, h, 3);
      rect("mech", x + 1, y + 1, 29, h - 2, 3);
      rect("shadow", x + 5, y, 12, 1);
      rect("deep", x + 4, y + 4, 8, 3, 1);
      if (random() < 0.6) rect("shadow", x + 6, y + 5, 4, 1);
      for (let i = 0; i < 3; i++) rect("deep", x + 23, y + h - 7 + i * 2, 4, 1);
    }
  }
  for (let x = 43; x < 335; x += 20) {
    rect("outline", x, 270, 18, 5, 1);
    rect("metal", x + 1, 271, 12, 1);
    rect("glow", x + 14, 271, 2, 2);
    rect("shadow", x, 279, 17, 4);
    rect("trim", x + 1, 280, 12, 2);
  }
  for (const x of [18, 355]) for (const y of [122, 224]) {
    armour(x, y, 14, 38, 4);
    rect("mech", x + 3, y + 4, 8, 28, 2);
    for (let j = 0; j < 5; j++) rect("metal", x + 4, y + 5 + 4 * j, 6, 2);
    rect("glow", x + 5, y + 26, 4, 3);
  }
  // Taxi lane and recessed catapult tracks run all the way to the launch end.
  rect("mech", 46, 159, 323, 45, 10);
  for (let x = 56; x < 146; x += 14) {
    rect("outline", x, 191, 12, 3);
    rect("metal", x + 1, 191, 8, 1);
  }
  for (const sign of [-1, 1]) {
    const y = launch.y + sign * 24;
    rect("outline", 146, y - 2, 219, 5);
    rect("shadow", 146, y, 214, 1);
    for (let x = 151; x < 358; x += 12) rect("glow", x, y, 5, 1);
    for (const x of [190, 273]) {
      rect("glassHi", x, y - 1, 9, 2);
      rect("glassHi", x === 190 ? x : x + 7, y - (sign === 1 ? 7 : 0), 2, 8);
    }
  }
  for (let x = 291; x < 350; x += 15) {
    for (let j = -8; j <= 8; j++) rect("trim", x - Math.abs(j), 180 + j, 4, 1);
  }
  // The sun is above left. Project the terminal silhouette onto the apron.
  const buildings = station(seed, "apron");
  for (let y = 0; y < buildings.height; y++) for (let x = 0; x < buildings.width; x++) {
    if (get(buildings, x, y)) shade(x + 7, y + 9, "outline", 0.75);
  }
  paste(c, buildings, 0, 0);

  // The freight lift sits between the repair rails. Its loads vary by port.
  rect("outline", 159, 226, 81, 45, 8);
  armour(155, 221, 80, 46, 8, "shadow");
  rect("outline", 159, 225, 72, 38, 6);
  for (let i = 0; i < 8; i++) rect("deep", 163, 228 + i * 4, 64, 3);
  for (const x of [166, 186, 206]) {
    const y = 230 + Math.floor(random() * 9);
    rect("outline", x + 3, y + 4, 18, 20, 2);
    armour(x, y, 18, 20, 2, random() < 0.5 ? "trim" : "mid");
    for (const dx of [3, 12]) rect("mech", x + dx, y + 1, 2, 18);
    for (let j = 0; j < 3; j++) rect("shadow", x + 6, y + 9 + j * 3, 6, 1);
    rect("light", x + 7, y + 3, 4, 3);
    rect("glow", x + 3, y + 17, 3, 1);
  }
  for (const x of [156, 229]) {
    for (let y = 231; y <= 255; y += 6) {
      rect("deep", x, y, 5, 5);
      rect("metal", x, y, 4, 2);
    }
    rect("glowHi", x, 259, 4, 2);
  }

  // Cut away the end of the apron rim where the station's open deck starts.
  for (let x = 340; x < 370; x++) {
    const half = 24 + Math.max(0, x - 350);
    rect("mech", x, launch.y - half, 1, 2 * half + 1);
    for (const sign of [-1, 1]) {
      const rail = launch.y + sign * 24;
      rect("outline", x, rail - 2, 1, 5);
      rect((x - 151) % 12 < 5 ? "glow" : "shadow", x, rail, 1, 1);
    }
  }

  if (details.lights) {
    for (const x of [148, 296]) for (const sign of [-1, 1]) {
      const y = launch.y + sign * 29;
      // A concentrated lamp core and a widening pool of reflected light.
      for (let d = 0; d < 35; d++) for (let dx = -27; dx <= 27; dx++) {
        const falloff = 1 - (dx / (8 + d * 0.72)) ** 2 - (d / 35) ** 2;
        if (falloff > 0) shade(x + dx, y - sign * d, "glassHi", Math.round(falloff * 10) / 22);
      }
      armour(x - 9, y - 4, 19, 8, 3, "shadow");
      rect("deep", x - 7, y - 2, 15, 5, 1);
      for (const dx of [-5, -1, 3]) {
        rect("glass", x + dx, y - 1, 3, 4);
        rect("glowHi", x + dx, y, 3, 2);
      }
    }
  }

  if (details.barriers) {
    for (const side of [-1, 1]) for (let x = 309; x < 368; x += 15) {
      const y = launch.y + side * 27;
      rect("outline", x + 1, y - 1, 15, 6, 2);
      rect("metal", x, y - 3, 14, 5, 1);
      rect("light", x + 1, y - 3, 12, 1);
      for (let d = 0; d < 4; d++) rect("trim", x + 4 + d, y + 1 - d, 4, 1);
      rect("glow", x + 1, y, 2, 1);
    }
  }

  if (details.tunnel) {
    // Height projects straight up the screen. The far roof edge sits above
    // the rail and the near side exposes a strip of tinted vertical glass.
    for (let x = 324; x <= Math.max(...c.entrance.filter(Boolean)); x++) {
      const half = runwayHalfWidth(x) - 2;
      const bay = (x - 324) % 24;
      for (let dy = -half - 5; dy <= half; dy++) {
        const y = launch.y + dy;
        if (x > c.entrance[y]!) continue;
        const wall = dy > half - 6;
        const reflection = (bay + Math.floor(dy / 2) + 24) % 24;
        if (dy === -half - 5 || dy === half - 6 || dy === half) {
          rect(dy < 0 ? "light" : dy === half ? "outline" : "metal", x, y, 1, 1);
        } else if (bay <= 1 || bay === 23) {
          rect(bay === 0 ? wall ? "shadow" : "metal" : "outline", x, y, 1, 1);
        } else {
          const shine = !wall && (reflection < 2 || dy === -half + 1);
          shade(x, y, shine ? "glassHi" : wall ? "deep" : "glass", shine ? 0.47 : wall ? 0.58 : 0.25);
          if (wall && dy === half - 4 && bay < 7) rect("glow", x, y, 1, 1);
        }
      }
    }
  }

  // Safety barriers, a baggage tug and suited crew give the doorway scale.
  for (const x of [217, 267]) {
    rect("outline", x, 127, 26, 5);
    for (let j = 0; j < 4; j++) for (let k = 0; k < 4; k++) rect("trim", x + j * 6 + k, 130 - k, 3, 1);
  }
  armour(234, 134, 28, 12, 3, "metal");
  rect("mech", 237, 135, 14, 9);
  for (const x of [238, 244]) rect("shadow", x, 136, 5, 7);
  rect("deep", 253, 135, 6, 8, 1);
  rect("glass", 256, 136, 2, 6);
  for (const [x, y] of [[169, 132], [181, 154], [224, 141], [229, 143]] as const) {
    rect("outline", x, y + 4, 6, 3, 1);
    rect("outline", x - 2, y - 3, 5, 9, 1);
    rect("trim", x - 1, y, 3, 4);
    rect("light", x - 1, y - 3, 3, 3);
    rect("glass", x, y - 2, 2, 1);
    rect("metal", x - 1, y + 4, 1, 2);
    rect("metal", x + 1, y + 4, 1, 2);
  }

  // Open service stands sit off the main taxi lane.
  for (const [x, y] of [[85, 151], [87, 243], [297, 244]] as const) {
    rect("mech", x - 40, y - 21, 80, 42, 10);
    for (const sign of [-1, 1]) {
      rect("shadow", x - 32, y + sign * 20, 64, 1);
      for (let i = 0; i < 5; i++) rect("trim", x - 28 + i * 12, y + sign * 20, 5, 1);
    }
    const ship = generatedSprite(1 + Math.floor(random() * 1e9));
    for (let j = 0; j < ship.height; j++) for (let i = 0; i < ship.width; i++) {
      if (get(ship, i, j)) set(c, x + i - 35, y + j - 20, ink("outline"));
    }
    paste(c, ship, x - 38, y - 24);
  }

  // Twin overhead service rails carry articulated, armoured welding heads.
  for (const { x, y } of welds) {
    const sign = x < launch.x ? 1 : -1;
    const base = x + sign * 47;
    armour(base - 8, 211, 16, 60, 4, "metal");
    rect("outline", base - 4, 215, 8, 52, 2);
    for (let k = 217; k < 265; k += 4) rect("shadow", base - 2, k, 4, 2);
    const joint = x + sign * (sign > 0 ? 21 : 18);
    const elbow = sign > 0 ? 222 : 259;
    const carriage = sign > 0 ? 234 : 225;
    const strut = (ax: number, ay: number, bx: number, by: number, radius: number) => {
      const n = Math.max(Math.abs(ax - bx), Math.abs(ay - by));
      for (let i = 0; i <= n; i++) {
        const u = Math.round(ax + (bx - ax) * i / n), v = Math.round(ay + (by - ay) * i / n);
        rect("outline", u - radius, v - radius + 3, radius * 2 + 1, radius * 2 + 1);
      }
      for (let i = 0; i <= n; i++) {
        const u = Math.round(ax + (bx - ax) * i / n), v = Math.round(ay + (by - ay) * i / n);
        rect("shadow", u, v - radius, 1, radius * 2 + 1);
        rect("metal", u, v - radius, 1, radius * 2 - 1);
        rect("light", u, v - radius, 1, 1);
        rect(i % 9 < 2 ? "trim" : "deep", u, v - 1, 1, 2);
      }
    };
    strut(base, carriage, joint, elbow, 5);
    strut(joint, elbow, x + sign * 6, y - sign * 6, 3);
    for (const [u, v, r] of [[base, carriage, 9], [joint, elbow, 6]] as const) {
      fill("outline", disc(u, v + 1, r + 1));
      fill("light", disc(u, v - 1, r));
      fill("mid", disc(u, v, r - 1));
      fill("deep", disc(u, v, r - 3));
      rect("glow", u - 2, v - 1, 4, 2);
    }
    for (let j = 1; j <= 7; j++) rect(j > 3 ? "deep" : "glass", x + j * sign - 1, y - sign * j, 3, 2);
    set(c, x, y, "e3fcff");
  }
  return c;
}
