import { launch, shipyard, welds } from "./shipyard";
import { expect, it } from "vitest";
import { apronDetails, berth, station, stationPalette } from "./station";
import { get } from "./pixels";

it("keeps all station structures connected to the departure berth and inside the frame", () => {
  const silhouettes = new Set<number>();
  for (let seed = 1; seed <= 48; seed++) {
    const art = station(seed);
    const { width, height, data } = art;
    const start = berth.y * width + berth.x;
    expect(get(art, berth.x, berth.y)).toBeTruthy();
    const seen = new Set([start]);
    for (const i of seen) {
      for (const other of [i - 1, i + 1, i - width, i + width]) {
        if (data[other]) seen.add(other);
      }
    }
    expect(seen.size).toBe(data.filter(Boolean).length);
    expect(data.some((colour, i) => colour && (i < width || i >= width * (height - 1)
      || i % width === 0 || i % width === width - 1))).toBe(false);
    silhouettes.add(seen.size);
  }
  expect(silhouettes.size).toBeGreaterThan(35);
});

it("leaves a clear marked launch bay and two separate repair sites", () => {
  const port = shipyard(962613746);
  expect(port.width * launch.scale).toBeGreaterThan(2 * 1280);
  expect(port.height * launch.scale).toBeGreaterThan(720);
  const replay = shipyard(962613746);
  expect(port.data.every((pixel, i) => pixel === replay.data[i])).toBe(true);
  for (const { x, y } of welds) {
    expect(get(port, x, y)).toBe("e3fcff");
    expect(Math.abs(y - launch.y)).toBeGreaterThan(48);
  }
  const palette = stationPalette(962613746);
  expect(get(port, 380, launch.y)).toBe(palette.glassHi.slice(1));
  for (let y = -18; y <= 18; y++) for (let x = -36; x <= 36; x++) {
    if (get(port, launch.x + x, launch.y + y) !== palette.mech.slice(1)) throw Error("Obstructed launch lane");
  }
});

it("connects the expanded districts and keeps their geometry inside the scrolling texture", () => {
  for (const seed of [1, 5, 11, 962613746, 346204935, 42, 739033466]) {
    const { width, height, data } = shipyard(seed);
    expect(data[launch.y * width + 291]).not.toBe(data[launch.y * width + 290]);
    // A continuous surface connects the terminal to the service stands.
    for (let y = 116; y < 264; y++) for (let x = 56; x < 310; x++) {
      if (!data[y * width + x]) throw Error(`Open space inside the terminal deck at ${x},${y}`);
    }
    const seen = new Set([launch.y * width + launch.x]);
    for (const i of seen) {
      for (const other of [i - 1, i + 1, i - width, i + width]) if (data[other]) seen.add(other);
    }
    expect(seen.size, String(seed)).toBe(data.filter(Boolean).length);
    expect(data.some((colour, i) => colour && (i < width || i >= width * (height - 1)
      || i % width === 0 || i % width === width - 1))).toBe(false);
  }
});

it("continues the eastbound runway through the seam into the station", () => {
  for (const seed of [1, 4, 11]) {
    const port = shipyard(seed);
    const palette = stationPalette(seed);
    if (!apronDetails(seed).tunnel) for (const x of [380, 412]) expect(get(port, x, launch.y)).toBe(palette.glassHi.slice(1));
    // With glazing, check the roof ribs over the seam and the deck past the glass.
    const covered = apronDetails(seed).tunnel;
    if (covered) {
      for (const x of [324, 348, 372, 396]) expect(get(port, x, launch.y)).toBe(palette.metal.slice(1));
    }
    for (let x = 340; x < 420; x++) {
      for (const side of [-1, 1]) {
        const surface = get(port, x, launch.y + side * 8);
        if (covered) expect(surface).toBeTruthy();
        else expect([palette.mech.slice(1), palette.deep.slice(1)]).toContain(surface);
      }
    }
  }
});

it("varies the illuminated approach, side rails and control booth with the port seed", () => {
  for (const seed of [19188930, 13045508, 707061829]) {
    const port = shipyard(seed);
    const palette = stationPalette(seed);
    const details = apronDetails(seed);
    for (const sign of [-1, 1]) {
      expect(get(port, 296, launch.y + sign * 29) === palette.glowHi.slice(1)).toBe(details.lights);
      expect(get(port, 310, launch.y + sign * 27) === palette.glow.slice(1)).toBe(details.barriers);
    }
    // The booth reaches above the lower service bay and has a glazed control room.
    const buildings = station(seed, "apron");
    expect(Boolean(get(buildings, 326, 100))).toBe(details.booth);
    expect(get(port, 148, launch.y - 15) !== palette.mech.slice(1)).toBe(details.lights);
  }
});

it("continues the projected glass roof to the habitat, with vertical supports", () => {
  const seed = 707061829;
  const port = shipyard(seed);
  const city = station(seed, "city");
  const metal = stationPalette(seed).metal.slice(1);
  for (const x of [324, 348, 372, 396, 420]) {
    expect(get(port, x, launch.y)).toBe(metal);
    expect(get(port, x, launch.y - 5)).toBe(metal);
  }
  const end = city.entrance[launch.y]!;
  expect(end).toBeGreaterThan(420);
  expect(get(port, end, launch.y)).not.toBe(get(city, end, launch.y));
  expect(get(port, end + 1, launch.y)).toBe(get(city, end + 1, launch.y));
});
