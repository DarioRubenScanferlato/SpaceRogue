// node tools/art/render.mjs tools/art/factionStudy.ts — runs a study's `render` with the game's own art modules.
import { createServer } from "vite";
const entry = process.argv[2];
const server = await createServer({ configFile: false, logLevel: "error", server: { middlewareMode: true, hmr: false, ws: false }, optimizeDeps: { noDiscovery: true, include: [] } });
try {
  await (await server.ssrLoadModule("/" + entry)).render();
} finally {
  await server.close();
}
