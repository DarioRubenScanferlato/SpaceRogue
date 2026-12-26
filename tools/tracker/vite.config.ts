import type { IncomingMessage, ServerResponse } from "node:http";
import { fileURLToPath } from "node:url";
import { defineConfig, type Plugin } from "vite";
import { isAllowed, listFiles, readPicture, saveFile } from "./files.ts";
import { lockReason, snapshot } from "./git.ts";

const projectRoot = fileURLToPath(new URL("../../", import.meta.url));
const localHosts = ["localhost", "127.0.0.1", "[::1]"];

function send(response: ServerResponse, status: number, body: unknown): void {
  response.writeHead(status, { "content-type": "application/json", "cache-control": "no-store" });
  response.end(JSON.stringify(body));
}

async function readJson(request: IncomingMessage): Promise<unknown> {
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of request) {
    size += (chunk as Buffer).length;
    if (size > 1_000_000) throw new Error("Too large");
    chunks.push(chunk as Buffer);
  }
  return JSON.parse(Buffer.concat(chunks).toString("utf8"));
}

/**
 * This runs before Vite's own host and CORS checks, so it makes them itself: only a page
 * served from this machine, from this same address, may read or write files.
 */
function isLocal(request: IncomingMessage): boolean {
  const host = request.headers.host ?? "";
  const hostname = host.replace(/:\d+$/, "");
  const { origin } = request.headers;
  return localHosts.includes(hostname) && (!origin || origin === `http://${host}`);
}

async function handlePicture(request: IncomingMessage, response: ServerResponse): Promise<void> {
  const path = decodeURIComponent((request.url ?? "").split("?")[0]!.slice(1));
  const picture = isLocal(request) && request.method === "GET" ? await readPicture(projectRoot, path) : undefined;
  if (!picture) return send(response, 404, { error: "No such picture" });
  response.writeHead(200, { "content-type": picture.type, "x-content-type-options": "nosniff", "cache-control": "no-store" });
  response.end(picture.bytes);
}

async function handle(request: IncomingMessage, response: ServerResponse): Promise<void> {
  if (!isLocal(request)) return send(response, 403, { error: "Only this machine can use the tracker" });
  if (request.method === "GET") {
    return send(response, 200, { files: await listFiles(projectRoot), locked: await lockReason(projectRoot) });
  }
  if (request.method !== "PUT" || request.headers["x-tracker"] !== "1") {
    return send(response, 405, { error: "Not allowed" });
  }
  const { path, text, baseVersion } = (await readJson(request)) as Record<string, unknown>;
  if (typeof path !== "string" || !isAllowed(path) || typeof text !== "string") {
    return send(response, 403, { error: "That file can't be edited here" });
  }
  const result = await saveFile(projectRoot, path, text, typeof baseVersion === "string" ? baseVersion : null);
  if (result.ok) return send(response, 200, result.file);
  send(response, result.status, { error: result.error });
}

const trackerFiles = (): Plugin => ({
  name: "tracker-files",
  configureServer(server) {
    server.middlewares.use("/api/files", (request, response) => {
      handle(request, response).catch((error: unknown) => send(response, 500, { error: String(error) }));
    });
    server.middlewares.use("/pictures", (request, response) => {
      handlePicture(request, response).catch((error: unknown) => send(response, 500, { error: String(error) }));
    });
    // Keep a copy of what agents and editors write, and tell open pages about it.
    const keep = (why: string) =>
      snapshot(projectRoot, why).catch((error: unknown) => server.config.logger.warn(`History not saved: ${String(error)}`));
    void keep("tracker started");
    let pending: NodeJS.Timeout | undefined;
    server.watcher.add([`${projectRoot}docs`, `${projectRoot}AGENTS.md`]);
    server.watcher.on("all", (_event, path) => {
      if (!path.endsWith(".md")) return;
      server.ws.send({ type: "custom", event: "tracker:changed" });
      clearTimeout(pending);
      pending = setTimeout(() => void keep("changed on disk"), 2000);
    });
  },
});

export default defineConfig({
  root: fileURLToPath(new URL("./app", import.meta.url)),
  plugins: [trackerFiles()],
  server: { port: 5180 },
});
