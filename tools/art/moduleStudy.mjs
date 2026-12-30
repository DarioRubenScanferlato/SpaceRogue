// T192: examples of the module tool in tools/procedural-spaceship-module-designs.zip, painted with ship palettes.
// Unzip it into an empty folder, then: node tools/art/moduleStudy.mjs <that folder>
// Writes docs/design/pictures/t192-tool-*.png. Nothing in the game uses it.
import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { crc32, deflateSync } from "node:zlib";
import { createServer } from "vite";

if (!process.argv[2]) throw new Error("Pass the folder the module tool was unzipped into");
const tool = resolve(process.argv[2]);
const server = await createServer({
  root: fileURLToPath(new URL("../..", import.meta.url)),
  configFile: false, server: { middlewareMode: true, hmr: false, fs: { strict: false } }, appType: "custom", logLevel: "error",
});
const load = (path) => server.ssrLoadModule(path);
const { canvas, paste, set, ramps, mute } = await load("/src/scenes/art/pixels.ts");
const { PALETTES: ships } = await load("/src/scenes/art/shipPalettes.ts");
const { installedSprite } = await load("/src/scenes/art/installedModule.ts");
const { portModules, startingModules } = await load("/src/content/modules/index.ts");
const { generateModuleFrame } = await load(`${tool}/src/engine/generator.ts`);
const { PALETTES: toolPalettes, hexToRgba } = await load(`${tool}/src/engine/palettes.ts`);

const mix = (a, b, t) => a.map((v, i) => (i === 3 ? v : Math.round(v + (b[i] - v) * t)));
const white = [255, 255, 255, 255], black = [0, 0, 0, 255];
const hex = (colour, a) => hexToRgba(colour, a);
/** The tool wants four tones per type, dark to white-hot. */
const ramp = (base) => [mix(hex(base), black, 0.5), hex(base), mix(hex(base), white, 0.35), mix(hex(base), white, 0.8)];
const typeRamp = (name) => [...ramps[name].map((c) => hex(c)), mix(hex(ramps[name][2]), white, 0.7)];

/** A ship's paint as a tool palette. Accents keep the game's type colours, or come from the livery. */
function adapt(ship, accents) {
  const k = ship.c;
  const id = `${ship.id}-${accents}`;
  toolPalettes[id] = {
    ...toolPalettes["ftl-tactical"],
    id,
    hull: [k.outline, k.deep, k.shadow, k.mid, k.light].map((c) => hex(c)),
    metal: [k.mech, k.metal, k.light].map((c) => hex(c)),
    cavity: [k.outline, k.mech].map((c) => hex(c)),
    hazard: [hex(k.outline), hex(k.trim)],
    ...(accents === "type"
      ? { reactor: typeRamp("orange"), weapon: typeRamp("red"), thruster: typeRamp("green"), utility: typeRamp("purple") }
      : { reactor: ramp(k.trim), weapon: ramp(k.accent), thruster: ramp(k.glow), utility: ramp(k.glass) }),
    spark: hex(k.glowHi),
    exhaust: [hex(k.glow, 220), hex(k.glow, 245), hex(k.glowHi)],
    scorch: hex(k.outline, 150),
    scratch: hex(k.light, 170),
  };
  return id;
}
// Shields are utilities to the tool, so type colours need their own cyan.
function shieldPalette(id) {
  const out = `${id}-shield`;
  toolPalettes[out] = { ...toolPalettes[id], id: out, utility: typeRamp("cyan") };
  return out;
}

const all = [...portModules, ...startingModules.reactors, ...startingModules.weapons, ...startingModules.cargoBays];
const examples = [
  ["fission-core", "reactor", "fission"],
  ["surge-core", "reactor", "flux"],
  ["pulse-laser", "weapon", "laser"],
  ["rail-driver", "weapon", "railgun"],
  ["flechette-rack", "weapon", "missile"],
  ["vector-jets", "thruster", "ion"],
  ["combat-thrusters", "thruster", "vernier"],
  ["heavy-screen", "utility", "shield"],
  ["targeting-array", "utility", "radar"],
  ["repair-gantry", "utility", "dronebay"],
].map(([id, category, archetype]) => {
  const module = all.find((m) => m.id === id);
  if (!module) throw new Error(`No module ${id}`);
  return { module, category, archetype };
});

/** One machine across the whole footprint, inside the tool's plated rim. Every other module keeps the
 * tool's own drawing, one part to a cell, which is what a new item gets before it has one of these. */
function joined(out, module, kind, palette) {
  const pal = toolPalettes[palette];
  const text = (c) => c.slice(0, 3).map((v) => v.toString(16).padStart(2, "0")).join("");
  const [dim, base, light, hot] = pal[kind === "shield" ? "utility" : kind].map(text);
  const [, deep, shade, mid, edge] = pal.hull.map(text);
  const floor = text(pal.cavity[1]), line = text(pal.cavity[0]);
  const has = (x, y) => module.shape[Math.floor(y / 16)]?.[Math.floor(x / 16)] === "#";
  const clear = (x, y, by) => [-by, 0, by].every((dx) => [-by, 0, by].every((dy) => has(x + dx, y + dy)));
  const put = (x, y, c) => { if (has(x, y)) out.data[y * out.width + x] = c; };
  const box = (x, y, w, h, c) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) put(i, j, c); };
  for (let y = 0; y < out.height; y++) for (let x = 0; x < out.width; x++) if (clear(x, y, 3)) put(x, y, floor);

  // The longest straight run of cells, across or down.
  const cells = module.shape.flatMap((row, y) => [...row].flatMap((c, x) => (c === "#" ? [{ x, y }] : [])));
  const run = (c, dx, dy) => { let n = 0; while (module.shape[c.y + dy * n]?.[c.x + dx * n] === "#") n++; return { ...c, dx, dy, n }; };
  const spine = cells.flatMap((c) => [run(c, 1, 0), run(c, 0, 1)]).sort((a, b) => b.n - a.n || b.dx - a.dx)[0];
  const length = spine.n * 16;
  /** A box in the spine's own frame: along it and across it. */
  const along = (a, b, w, h, c) => spine.dx
    ? box(spine.x * 16 + a, spine.y * 16 + b, w, h, c)
    : box(spine.x * 16 + b, spine.y * 16 + length - a - w, h, w, c);
  const centre = (c) => [c.x * 16 + 8, c.y * 16 + 8];
  const inSpine = (c) => (spine.dx ? c.y === spine.y : c.x === spine.x);
  /** A pipe from the machine to a cell off its line. */
  const feed = (from, to) => {
    const [ax, ay] = centre(from), [bx, by] = centre(to);
    box(Math.min(ax, bx) - 2, ay - 2, Math.abs(bx - ax) + 4, 4, shade);
    box(bx - 2, Math.min(ay, by) - 2, 4, Math.abs(by - ay) + 4, shade);
    box(bx - 4, by - 4, 8, 8, mid); box(bx - 3, by - 3, 6, 6, line); box(bx - 1, by - 1, 2, 2, base);
  };
  const off = cells.filter((c) => !inSpine(c));

  if (kind === "weapon") {
    off.forEach((c) => feed(spine, c));
    // One barrel from breech to muzzle, its bands spaced without regard to the cells.
    along(8, 5, length - 9, 6, mid); along(8, 5, length - 9, 1, edge); along(8, 10, length - 9, 1, deep);
    along(10, 7, length - 13, 2, line); along(12, 7, length - 16, 1, base);
    for (let a = 14; a < length - 7; a += 7) { along(a, 3, 2, 10, shade); along(a, 3, 2, 1, edge); }
    along(1, 2, 11, 12, shade); along(1, 2, 11, 1, edge); along(3, 4, 6, 8, line); along(4, 6, 4, 4, base); along(5, 7, 2, 2, hot);
    along(length - 5, 3, 4, 10, mid); along(length - 5, 3, 4, 1, edge); along(length - 2, 6, 2, 4, hot);
  } else if (kind === "reactor") {
    const block = cells.find((c) => [[1, 0], [0, 1], [1, 1]].every(([dx, dy]) => module.shape[c.y + dy]?.[c.x + dx] === "#"));
    const at = block ? [block.x * 16 + 16, block.y * 16 + 16]
      : spine.dx ? [spine.x * 16 + length / 2, spine.y * 16 + 8] : [spine.x * 16 + 8, spine.y * 16 + length / 2];
    const [rx, ry] = block ? [13, 13] : [6, 6];
    const held = (c) => (block ? c.x - block.x >= 0 && c.x - block.x < 2 && c.y - block.y >= 0 && c.y - block.y < 2 : inSpine(c));
    cells.filter((c) => !held(c)).forEach((c) => feed({ x: at[0] / 16 - 0.5, y: at[1] / 16 - 0.5 }, c));
    for (let y = 0; y < out.height; y++) for (let x = 0; x < out.width; x++) {
      const d = Math.hypot((x + 0.5 - at[0]) / rx, (y + 0.5 - at[1]) / ry);
      if (d > 1) continue;
      put(x, y, d > 0.86 ? (y < at[1] ? edge : deep) : d > 0.7 ? mid : d > 0.6 ? line : d > 0.45 ? dim : d > 0.28 ? base : d > 0.14 ? light : hot);
    }
    for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) box(Math.round(at[0] + dx * rx * 0.8) - 1, Math.round(at[1] + dy * ry * 0.8) - 1, 3, 3, shade);
  } else {
    // One coil round the whole edge, fed from a single emitter.
    for (let y = 0; y < out.height; y++) for (let x = 0; x < out.width; x++) {
      if (clear(x, y, 3) && !clear(x, y, 4)) put(x, y, (x + y) % 6 < 2 ? light : base);
      else if (clear(x, y, 4) && !clear(x, y, 5)) put(x, y, dim);
    }
    const [cx, cy] = spine.dx ? [spine.x * 16 + length / 2, spine.y * 16 + 8] : [spine.x * 16 + 8, spine.y * 16 + length / 2];
    off.forEach((c) => feed({ x: cx / 16 - 0.5, y: cy / 16 - 0.5 }, c));
    box(cx - 4, cy - 4, 8, 8, mid); box(cx - 4, cy - 4, 8, 1, edge); box(cx - 3, cy - 3, 6, 6, line); box(cx - 2, cy - 2, 4, 4, base); box(cx - 1, cy - 1, 2, 2, hot);
  }
  return out;
}
/** The tool's frame as game pixels, without its soft halo so it stays crisp. */
function drawn({ module, category, archetype }, palette) {
  const cells = module.shape.flatMap((row, y) => [...row].flatMap((c, x) => (c === "#" ? [{ x, y }] : [])));
  const buf = generateModuleFrame({
    id: module.id, name: module.name, category, archetype, shapeId: "CUSTOM", customCells: cells, rotation: 0,
    palette: archetype === "shield" && palette.endsWith("-type") ? shieldPalette(palette) : palette,
    plating: "military", seed: [...module.id].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7),
    detailDensity: 60, conduitDensity: 50, glowIntensity: 35, wear: 20, animate: false,
  }, 0);
  const out = canvas(buf.width, buf.height);
  for (let i = 0; i < out.data.length; i++) {
    const [r, g, b, a] = buf.data.subarray(i * 4, i * 4 + 4);
    if (a > 100) out.data[i] = [r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("");
  }
  const kind = archetype === "shield" ? "shield" : category;
  if (["weapon", "reactor", "shield"].includes(kind)) {
    return joined(out, module, kind, kind === "shield" && palette.endsWith("-type") ? shieldPalette(palette) : palette);
  }
  return out;
}
function enlarge(c, by) {
  const out = canvas(c.width * by, c.height * by);
  for (let y = 0; y < out.height; y++) {
    for (let x = 0; x < out.width; x++) out.data[y * out.width + x] = c.data[Math.floor(y / by) * c.width + Math.floor(x / by)];
  }
  return out;
}
function save(c, name, scale = 4) {
  const [width, height] = [c.width * scale, c.height * scale];
  const raw = Buffer.alloc(height * (width * 3 + 1));
  let offset = 0;
  for (let y = 0; y < height; y++) {
    raw[offset++] = 0;
    for (let x = 0; x < width; x++) {
      for (const channel of mute(c.data[Math.floor(y / scale) * c.width + Math.floor(x / scale)])) raw[offset++] = channel;
    }
  }
  const chunk = (type, data) => {
    const body = Buffer.concat([Buffer.from(type), data]);
    const framed = Buffer.alloc(body.length + 8);
    framed.writeUInt32BE(data.length, 0);
    body.copy(framed, 4);
    framed.writeUInt32BE(crc32(body), body.length + 4);
    return framed;
  };
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header.set([8, 2, 0, 0, 0], 8);
  const png = [Buffer.from("89504e470d0a1a0a", "hex"), chunk("IHDR", header), chunk("IDAT", deflateSync(raw)), chunk("IEND", Buffer.alloc(0))];
  writeFileSync(new URL(`../../docs/design/pictures/${name}.png`, import.meta.url), Buffer.concat(png));
}
/** A table of pictures, one row per example, on the game's background. */
function sheet(name, columns) {
  const gap = 8;
  const rows = examples.map((example) => columns.map((column) => column(example)));
  const wide = columns.map((_, i) => Math.max(...rows.map((row) => row[i].width)));
  const tall = rows.map((row) => Math.max(...row.map((c) => c.height)));
  const out = canvas(wide.reduce((n, w) => n + w + gap, gap), tall.reduce((n, h) => n + h + gap, gap), "0b1220");
  let top = gap;
  rows.forEach((row, y) => {
    let left = gap;
    row.forEach((picture, x) => {
      paste(out, picture, left, top);
      left += wide[x] + gap;
    });
    top += tall[y] + gap;
  });
  save(out, name);
}

const paints = ships.filter((p) => ["ferric", "molten", "glacial", "obsidian"].includes(p.id));
// installedSprite picks the paint by seed % count, at half the tool's pixels per cell.
const now = (ship) => ({ module }) => enlarge(installedSprite(module, 0, ships.indexOf(ship)), 2);
for (const accents of ["type", "livery"]) {
  sheet(`t192-tool-${accents}`, [now(paints[0]), ...paints.map((ship) => {
    const palette = adapt(ship, accents);
    return (example) => drawn(example, palette);
  })]);
}

// Three offered ships from one run, twice the game's pixels: as drawn now, then with the tool's modules.
const { generatedSprite } = await load("/src/scenes/art/generatedShip.ts");
const { createRun } = await load("/src/game/run.ts");
const { betaRun } = await load("/src/content/run.ts");
const { rotate, cellsOf } = await load("/src/game/ship.ts");
const kinds = { reactor: ["reactor", "fission"], weapon: ["weapon", "laser"], thrusters: ["thruster", "ion"], shield: ["utility", "shield"] };
const offers = createRun(betaRun, 3).stage.offers.slice(0, 3);
const fitted = offers.map((ship) => {
  const { deck } = ship.design;
  const paint = ships[deck.seed % ships.length];
  const palette = adapt(paint, "type");
  return [false, true].map((useTool) => {
    // Modules are drawn at 16 pixels a cell, so the hull is enlarged until a deck cell is at least that wide,
    // and each module is then fitted to the deck's own cell.
    const by = Math.ceil(16 / deck.pitch), cell = deck.pitch * by;
    const out = enlarge(generatedSprite(deck.seed), by);
    const fit = (c, shape) => {
      const to = canvas(Math.max(...shape.map((r) => r.length)) * cell, shape.length * cell);
      for (let y = 0; y < to.height; y++) {
        for (let x = 0; x < to.width; x++) to.data[y * to.width + x] = c.data[Math.floor((y * c.height) / to.height) * c.width + Math.floor((x * c.width) / to.width)];
      }
      return to;
    };
    for (const at of cellsOf(ship.design.grid)) {
      for (let y = 0; y < cell; y++) for (let x = 0; x < cell; x++) {
        const rim = x === 1 || y === 1 || x === cell - 2 || y === cell - 2;
        set(out, (deck.x + at.x * deck.pitch) * by + x, (deck.y + at.y * deck.pitch) * by + y, rim ? "64879a" : "0a1525");
      }
    }
    for (const { module, x, y, rotation } of ship.installed) {
      const kind = kinds[module.type];
      // The tool has no cargo bay, so that keeps the game's drawing.
      const picture = useTool && kind
        ? drawn({ module: { ...module, shape: rotate(module.shape, rotation) }, category: kind[0], archetype: kind[1] }, palette)
        : enlarge(installedSprite(module, rotation, deck.seed), 2);
      paste(out, fit(picture, rotate(module.shape, rotation)), (deck.x + x * deck.pitch) * by, (deck.y + y * deck.pitch) * by);
    }
    return out;
  });
});
const gap = 8;
const wide = Math.max(...fitted.map((pair) => pair[0].width)), tall = Math.max(...fitted.map((pair) => pair[0].height));
const board = canvas(fitted.length * (wide + gap) + gap, 2 * (tall + gap) + gap, "0b1220");
fitted.forEach((pair, x) => pair.forEach((picture, y) => paste(board, picture, gap + x * (wide + gap), gap + y * (tall + gap))));
save(board, "t192-tool-ships", 2);
console.log("Deck pitches", offers.map((ship) => ship.design.deck.pitch));
console.log(`Drew ${examples.length} modules in ${paints.length} paints`);
await server.close();
