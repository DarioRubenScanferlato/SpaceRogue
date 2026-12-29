import type { NodeKind } from "../../game/map";
import { box, canvas, outline, paint, part, poly, set, type Pixels } from "./pixels";
import { noise, planet, planetShades, rock, space } from "./scenery";

function galaxy(c: Pixels, x: number, y: number, radius: number, random: () => number) {
  const tilt = random() * 1.4 - 0.7;
  const cos = Math.cos(tilt), sin = Math.sin(tilt);
  const phase = random() * Math.PI;
  const colours = ["182849", "2e4269", "535490", "886eac", "c69bbb", "f9ceaf", "fff5df"];
  for (let dy = -radius; dy <= radius; dy++) {
    for (let dx = -radius; dx <= radius; dx++) {
      const u = (dx * cos + dy * sin) / radius;
      const v = (dy * cos - dx * sin) * 2.1 / radius;
      const r = Math.hypot(u, v);
      if (r >= 1) continue;
      // Two winding arms seen through a tilted disc of dust.
      const angle = 2 * Math.atan2(v, u) + phase - 6 * Math.log(1 + r * 9);
      const arm = (0.5 + 0.5 * Math.cos(angle)) ** 3;
      const light = 7 * Math.exp(-r * 9) + (1 - r) * (1.6 + 4 * arm) * (0.4 + random());
      if (light > random()) set(c, x + dx, y + dy, colours[Math.min(6, Math.floor(light))]!);
    }
  }
}

function ringedPlanet(c: Pixels, x: number, y: number, r: number, random: () => number) {
  const tilt = (random() < 0.5 ? -1 : 1) * (0.2 + random() * 0.3);
  const rings = ["344561", "596383", "8785a0", "595b78", "343551", null, null, "9791a7", "505975"];
  for (const half of [-1, 1]) {
    if (half === 1) planet(c, x, y, r, planetShades[Math.floor(random() * planetShades.length)]);
    rings.forEach((colour, i) => {
      if (!colour) return;
      const radius = r * 1.48 + i * 1.5;
      for (let t = 0; t < Math.PI; t += 0.005) {
        const dx = radius * Math.cos(t);
        const dy = half * radius * 0.25 * Math.sin(t);
        set(c, x + Math.round(dx), y + Math.round(dy + tilt * dx), colour);
      }
    });
  }
}

export function titleSky(): Pixels {
  const c = space(640, 360, 184, ["040915", "071325", "102142", "232f5b", "423362"]);
  galaxy(c, 481, 66, 94, noise(712));
  planet(c, 514, 444, 182, ["060f23", "102146", "1a4067", "327b9f", "7cd7e4"]);
  return c;
}

export function starChart(seed: number): Pixels {
  const random = noise(seed);
  const c = space(640, 540, seed, ["040b17", "081528", "102142", "232f5b", "423362"]);
  const left = random() < 0.5;
  const side = (west: boolean) => Math.round((west ? 78 : 500) + random() * 60);
  galaxy(c, side(left), 481 + Math.floor(random() * 18), 100, random);
  galaxy(c, side(!left), 108 + Math.floor(random() * 60), 82, random);
  ringedPlanet(c, side(!left), 400 + Math.floor(random() * 52), 34 + Math.floor(random() * 18), random);
  planet(c, side(left), 105, 23, planetShades[4]);
  for (let i = 0; i < 38; i++) {
    const x = Math.floor(random() * c.width);
    const y = Math.round(200 + x * 0.21 + random() * 42);
    rock(c, x, y, 1 + random() ** 3 * 7, seed + i, ["1b233a", "344267", "646e89"]);
  }
  return c;
}

export type Marker = NodeKind | "elite";

export function marker(kind: Marker): Pixels {
  const c = canvas(24, 24);
  switch (kind) {
    case "start":
      part(c, "ice", poly([12, 1], [22, 21], [12, 17], [2, 21]));
      paint(c, "155579", poly([12, 9], [16, 18], [8, 18]));
      break;
    case "shop":
      part(c, "yellow", box(4, 9, 16, 12));
      paint(c, outline, box(7, 13, 6, 8));
      paint(c, "fff4b0", box(15, 13, 3, 5));
      for (let i = 0; i < 5; i++) {
        const x = 2 + i * 4;
        part(c, i % 2 ? "steel" : "orange", poly([4 + i * 3.2, 3], [7.2 + i * 3.2, 3], [x + 4, 11], [x, 11]), { depth: 1 });
      }
      break;
    case "rest":
      part(c, "steel", box(2, 4, 20, 16, 3));
      paint(c, "106446", box(9, 6, 6, 12));
      paint(c, "106446", box(6, 9, 12, 6));
      paint(c, "62ffbe", box(10, 7, 4, 10));
      paint(c, "62ffbe", box(7, 10, 10, 4));
      break;
    case "event":
      part(c, "purple", poly([12, 1], [23, 12], [12, 23], [1, 12]));
      paint(c, "fff2ff", poly([8, 10], [8, 6], [16, 6], [16, 12], [13, 13], [13, 14], [10, 14], [10, 11], [13, 10], [13, 8], [11, 8], [11, 10]));
      paint(c, "fff2ff", box(10, 15, 3, 3));
      break;
    case "battle":
    case "elite":
    case "boss":
      part(c, kind === "battle" ? "red" : "yellow", poly([1, 3], [9, 10], [15, 10], [23, 3], [21, 15], [12, 21], [3, 15]));
      if (kind === "boss") {
        part(c, "orange", box(5, 3, 14, 14, 4));
        part(c, "steel", box(8, 15, 8, 6), { depth: 1 });
        for (const x of [10, 13]) paint(c, outline, box(x, 18, 1, 3));
      } else {
        part(c, "red", poly([12, 21], [5, 10], [12, 5], [19, 10]));
        if (kind === "elite") part(c, "yellow", poly([5, 1], [12, 4], [19, 1], [12, 9]), { depth: 1 });
      }
      paint(c, outline, poly([6, 9], [12, 12], [18, 9], [17, 14], [7, 14]));
      for (const x of [8, 14]) paint(c, "fff5b4", box(x, 12, 2, 1));
  }
  return c;
}
