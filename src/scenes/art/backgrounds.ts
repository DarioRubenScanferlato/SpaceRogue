/**
 * The sky behind a place: a nebula, a planet and something that says where you are. Every visit gets its own
 * planet, in colour, size and position (D24), and the same place always looks the same.
 */
import { disc, outline, paint, type Pixels } from "./pixels";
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

export function background(place: Place, seed: number): Pixels {
  const c = space(backgroundSize.width, backgroundSize.height, seed, skies[place]);
  const { colour, radius, x, y } = planetFor(seed);
  planet(c, x, y, radius, planetShades[colour]);
  // The shop itself is drawn over this sky, at its own pixel size (T282).
  if (place === "shop") for (let i = 0; i < 9; i++) rock(c, i * 160 + 40, 735 + (i % 3) * 12, 56, seed + i, ["262b44", "3a4466", "5a6988"]);
  if (place === "event") {
    // Drifting rocks.
    const random = noise(seed + 7);
    for (let i = 0; i < 7; i++) rock(c, 40 + random() * 200 + (i % 2) * 1000, 120 + random() * 560, 6 + random() * 16, seed + i);
    paint(c, "8b9bb4", disc(40 + random() * 1200, 40 + random() * 60, 1.5));
  }
  return c;
}
