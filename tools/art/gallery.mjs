// A sheet of every sprite in the game, as the game draws them.
//   node tools/art/gallery.mjs      writes docs/design/pictures/sprites-*.png
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { crc32, deflateSync } from "node:zlib";
import { createServer } from "vite";

const server = await createServer({
  root: fileURLToPath(new URL("../..", import.meta.url)),
  configFile: false,
  server: { middlewareMode: true, hmr: false },
  appType: "custom",
  logLevel: "error",
});
const load = (path) => server.ssrLoadModule(path);
const { canvas, paste, mute } = await load("/src/scenes/art/pixels.ts");
const { moduleSprite } = await load("/src/scenes/art/modules.ts");
const { hullSprite, enemySprite, hullMargin } = await load("/src/scenes/art/ships.ts");
const { itemSprite, goodSprite, eventPicture } = await load("/src/scenes/art/pictures.ts");
const { portModules, startingModules } = await load("/src/content/modules/index.ts");
const { startingShips } = await load("/src/content/ships.ts");
const { dreadnought, enemies } = await load("/src/content/enemies.ts");
const { port } = await load("/src/content/port.ts");
const { events } = await load("/src/content/events.ts");

/** Lays pictures out left to right, in rows. */
function sheet(pictures, width, scale, name) {
  let [x, y, tallest] = [8, 8, 0];
  const placed = pictures.map((picture) => {
    if (x + picture.width + 8 > width) [x, y, tallest] = [8, y + tallest + 8, 0];
    const at = [picture, x, y];
    x += picture.width + 8;
    tallest = Math.max(tallest, picture.height);
    return at;
  });
  const out = canvas(width, y + tallest + 8, "0b1020");
  for (const [picture, left, top] of placed) paste(out, picture, left, top);
  save(out, name, scale);
}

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

/** A ship with its hull and nothing installed. */
const bare = (design) => hullSprite(design);
const modules = [...startingModules.reactors, ...startingModules.weapons, ...startingModules.cargoBays, ...portModules];
sheet(modules.map((module) => moduleSprite(module)), 640, 2, "sprites-modules");
sheet([...startingShips.map(bare), ...[...enemies, dreadnought].map(enemySprite)], 640, 2, "sprites-ships");
sheet(
  [...port.items.map(({ id }) => itemSprite(id)), ...port.tradeGoods.map(({ id }) => goodSprite(id)), ...events.map(({ id }) => eventPicture(id))],
  448,
  2,
  "sprites-pictures",
);
await server.close();
