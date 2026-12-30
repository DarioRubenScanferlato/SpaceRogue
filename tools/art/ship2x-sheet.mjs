// T256: the current ship, a plain enlargement and the 2x experiment side by side.
//   node tools/art/ship2x-sheet.mjs    writes docs/design/pictures/t256-*.png and prints the checks
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { crc32, deflateSync } from "node:zlib";
import { createServer } from "vite";

const server = await createServer({
  root: fileURLToPath(new URL("../..", import.meta.url)),
  configFile: false, server: { middlewareMode: true, hmr: false }, appType: "custom", logLevel: "error",
});
const load = (path) => server.ssrLoadModule(path);
const { canvas, paste } = await load("/src/scenes/art/pixels.ts");
const { mute } = await load("/src/scenes/art/pixels.ts");
const now = await load("/src/scenes/art/generatedShip.ts");
const fine = await load("/tools/art/ship2x.ts");
const { createRun } = await load("/src/game/run.ts");
const { betaRun } = await load("/src/content/run.ts");

function save(c, name, scale) {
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

const designs = [1, 2].flatMap((seed) => createRun(betaRun, seed).stage.offers.map((ship) => ship.design));
const seeds = designs.map((design) => design.deck.seed);

/** Every pixel as a square of `by`. */
function enlarge(c, by) {
  const out = canvas(c.width * by, c.height * by);
  for (let y = 0; y < out.height; y++) {
    for (let x = 0; x < out.width; x++) out.data[y * out.width + x] = c.data[Math.floor(y / by) * c.width + Math.floor(x / by)];
  }
  return out;
}

let lost = 0, edge = 0, deckOpen = 0, deckPixels = 0;
const rows = seeds.map((seed) => {
  const one = now.generatedSprite(seed), two = fine.generatedSprite(seed), big = enlarge(one, 2);
  big.data.forEach((colour, i) => {
    // Pixels the game's ship fills and the experiment leaves open: what deck cells or mounts could miss.
    if (colour && !two.data[i]) lost++;
    if (!colour !== !two.data[i]) edge++;
  });
  // Every cell a module can sit on must be solid hull in the experiment too.
  const design = designs[seeds.indexOf(seed)];
  const { x: left, y: top, pitch } = design.deck;
  design.grid.forEach((row, gy) => [...row].forEach((cell, gx) => {
    if (cell !== "#") return;
    for (let y = 0; y < pitch * 2; y++) for (let x = 0; x < pitch * 2; x++) {
      deckPixels++;
      if (!two.data[((top + gy * pitch) * 2 + y) * two.width + (left + gx * pitch) * 2 + x]) deckOpen++;
    }
  }));
  return [one, big, two];
});

const time = (draw) => {
  const start = performance.now();
  for (let i = 0; i < 20; i++) for (const seed of seeds) draw(seed);
  return ((performance.now() - start) / (20 * seeds.length)).toFixed(2);
};

/** Three labelled columns (bars of one, two and three marks), one hull to a row. */
function sheet(name, pick, scale) {
  const cells = rows.map(([, big, two]) => [big, two].map(pick));
  const [w, h] = [cells[0][0].width, cells[0][0].height];
  const out = canvas(w * 3 + 32, h * cells.length + 8 * cells.length + 24, "0b1020");
  rows.forEach(([one, big, two], row) => {
    [enlarge(one, 2), big, two].forEach((image, column) => paste(out, pick(image), 8 + column * (w + 8), 24 + row * (h + 8)));
  });
  for (let column = 0; column < 3; column++) {
    for (let mark = 0; mark <= column; mark++) paste(out, canvas(12, 8, "7ce0c3"), 8 + column * (w + 8) + mark * 18, 8);
  }
  save(out, name, scale);
}
const crop = (c) => {
  const out = canvas(Math.floor(c.width / 2), Math.floor(c.height / 2));
  const [left, top] = [Math.floor(c.width / 2) - 8, Math.floor(c.height / 4)];
  for (let y = 0; y < out.height; y++) for (let x = 0; x < out.width; x++) out.data[y * out.width + x] = c.data[(y + top) * c.width + x + left];
  return out;
};
sheet("t256-normal", (c) => c, 1);
sheet("t256-detail", crop, 4);
console.log({ deckPixels, deckPixelsOpen: deckOpen, hulls: seeds.length, size: [rows[0][0].width, rows[0][0].height], gamePixelsLost: lost, silhouettePixelsDiffering: edge,
  currentMs: time(now.generatedSprite), doubleMs: time(fine.generatedSprite) });
await server.close();
