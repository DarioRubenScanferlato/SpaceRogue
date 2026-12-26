/**
 * The sky behind a place: a nebula, a planet and something that says where you are. Every visit gets its own
 * planet, in colour, size and position (D24), and the same place always looks the same.
 */
import { box, disc, glow, outline, paint, part, poly, ramps, type Pixels } from "./pixels";
import { noise, planet, planetShades, rock, space } from "./scenery";

export type Place = "port" | "shop" | "event";

export const backgroundSize = { width: 1280, height: 720 };

const skies: Record<Place, string[]> = {
  port: [outline, outline, "262b44", "193c3e", "124e89"],
  shop: [outline, outline, "262b44", "3e2731", "733e39"],
  event: [outline, outline, "262b44", "3e2731", "68386c"],
};

/** A small, well spread number from a name, to seed a picture with. */
export function seedOf(name: string): number {
  let hash = 2166136261;
  for (const char of name) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619) >>> 0;
  return (hash % 2147483646) + 1;
}

export function planetFor(seed: number) {
  const random = noise(seed);
  // The first numbers from close seeds are close together.
  for (let i = 0; i < 4; i++) random();
  const between = (low: number, high: number) => Math.round(low + random() * (high - low));
  const colour = between(0, planetShades.length - 1);
  const radius = between(80, 250);
  // Along the bottom, or high on the right: never behind the title.
  const spot = between(0, 2);
  const x = spot === 0 ? between(0, 360) : spot === 1 ? between(880, 1280) : between(1100, 1280);
  const y = spot === 2 ? between(60, 240) : between(600, 720);
  return { colour, radius, x, y };
}

/** A docking arm with its lamps, and a ring behind it. */
/** What a station is built of, placed by the seed: trusses, docking arms, hangars and lit windows. */
function dockworks(c: Pixels, seed: number): void {
  const random = noise(seed + 13);
  for (let i = 0; i < 4; i++) random();
  const between = (low: number, high: number) => Math.round(low + random() * (high - low));
  const windows = (x: number, y: number, width: number, rows: number) => {
    for (let row = 0; row < rows; row++) {
      for (let dx = 10; dx < width - 12; dx += 18) {
        if (random() < 0.7) paint(c, ramps.yellow[random() < 0.2 ? 1 : 2], box(x + dx, y + row * 16, 8, 5));
      }
    }
  };
  // A truss across the top, under the ship panel.
  part(c, "hull", box(0, 58, 1280, 8), { depth: 1 });
  // Clear of the title, top left.
  for (let x = between(260, 310); x < 1280; x += 74) part(c, "steel", poly([x, 58], [x + 8, 58], [x + 40, 34], [x + 32, 34]), { depth: 1 });
  // Hangars along the deck.
  for (const left of [between(70, 200), between(620, 760)]) {
    const height = between(70, 120);
    part(c, "steel", box(left, 700 - height, between(150, 230), height, 10), { depth: 3 });
    windows(left, 712 - height, 150, 3);
    part(c, "hull", box(left + 24, 660, 70, 40, 4), { depth: 2 });
    paint(c, ramps.cyan[2], box(left + 28, 664, 62, 3));
  }
  // Docking arms reaching in from both sides, with a clamp at the end.
  for (const side of [0, 1]) {
    const y = between(180, 520);
    const reach = between(90, 190);
    const x = side === 0 ? 0 : 1280 - reach;
    part(c, "hull", box(x, y, reach, 16, 3), { depth: 2 });
    for (let dx = 14; dx < reach - 14; dx += 28) paint(c, ramps.steel[1], box(x + dx, y + 5, 12, 6));
    const end = side === 0 ? reach : 1280 - reach - 14;
    part(c, "yellow", box(end, y - 14, 14, 44, 4), { depth: 2 });
    glow(c, end + 7, y - 20, 4, "red");
    part(c, "steel", box(side === 0 ? 10 : 1210, y - 90, 60, 74, 8), { depth: 2 });
    windows(side === 0 ? 10 : 1210, y - 78, 60, 3);
  }
}

function station(c: Pixels): void {
  part(c, "hull", box(0, 700, 1280, 20), { depth: 3 });
  for (let x = 40; x < 1280; x += 90) glow(c, x, 700, 4, "yellow");
  for (const x of [8, 561, 1262]) {
    part(c, "hull", box(x, 120, 10, 580), { depth: 2 });
    for (let y = 150; y < 690; y += 110) {
      part(c, "steel", box(x - 4, y, 18, 8, 2), { depth: 1 });
      glow(c, x + 5, y + 18, 3, "cyan");
    }
  }
}

/** A trading outpost on a rock, with lit windows and crates. */
function outpost(c: Pixels, seed: number): void {
  for (let i = 0; i < 9; i++) rock(c, i * 160 + 40, 735 + (i % 3) * 12, 56, seed + i, ["262b44", "3a4466", "5a6988"]);
  for (const x of [2, 1242]) {
    part(c, "brown", box(x, 560, 36, 130, 6), { depth: 3 });
    for (let y = 578; y < 670; y += 30) paint(c, ramps.yellow[2], box(x + 10, y, 16, 8));
    part(c, "brown", poly([x, 560], [x + 18, 536], [x + 36, 560]));
  }
  for (const x of [300, 340, 880]) {
    part(c, "brown", box(x, 690, 34, 26, 2));
    part(c, "yellow", box(x, 700, 34, 5), { depth: 1 });
  }
}

export function background(place: Place, seed: number): Pixels {
  const c = space(backgroundSize.width, backgroundSize.height, seed, skies[place]);
  const { colour, radius, x, y } = planetFor(seed);
  planet(c, x, y, radius, planetShades[colour]);
  if (place === "port") {
    dockworks(c, seed);
    station(c);
  }
  if (place === "shop") outpost(c, seed);
  if (place === "event") {
    // Drifting rocks.
    const random = noise(seed + 7);
    for (let i = 0; i < 7; i++) rock(c, 40 + random() * 200 + (i % 2) * 1000, 120 + random() * 560, 6 + random() * 16, seed + i);
    paint(c, "8b9bb4", disc(40 + random() * 1200, 40 + random() * 60, 1.5));
  }
  return c;
}
