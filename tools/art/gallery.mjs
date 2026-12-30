// Current beta art from the game and wiki renderers (T196).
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
const { playerSprite } = await load("/src/scenes/art/generatedShip.ts");
const { fleetSprite } = await load("/src/scenes/art/fleet.ts");
const { generateEnemy } = await load("/src/game/variants.ts");
const { itemSprite, goodSprite, eventPicture } = await load("/src/scenes/art/pictures.ts");
const { startingModules } = await load("/src/content/modules/index.ts");
const { stationModules } = await load("/src/content/modules/station.ts");
const { starterExamples, enemyExamples } = await load("/src/content/wikiFleet.ts");
const { betaRun } = await load("/src/content/run.ts");
const { events, courierEvents, lastingEvents } = await load("/src/content/events.ts");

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

const { port } = betaRun;
const modules = [...startingModules.reactors, ...startingModules.weapons, ...startingModules.cargoBays,
  ...port.modules, ...stationModules];
sheet(modules.map(module => moduleSprite(module)), 640, 2, "sprites-modules");
sheet([
  ...starterExamples().map(design => playerSprite({ design, installed: [] })),
  ...enemyExamples().map(({ enemy }) => fleetSprite(generateEnemy(enemy, 216))),
], 360, 4, "sprites-ships");
sheet([
  ...[...port.items, ...port.consumables].map(({ id }) => itemSprite(id)),
  ...port.tradeGoods.map(({ id }) => goodSprite(id)),
  ...[...events, ...courierEvents, ...lastingEvents].map(({ id }) => eventPicture(id)),
], 860, 2, "sprites-pictures");
await server.close();
