import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { startingModules } from "../../src/content/modules";
import { betaRun } from "../../src/content/run";
import { listFiles, saveFile } from "./files";
import { contentKinds, editRating, inGameContent, pickContent, ratedContent, ratingsPath } from "./shared/inGame";
import { parseEntries, setComment, setFlag, setRating } from "./shared/wiki";

const root = fileURLToPath(new URL("../../", import.meta.url));
const items = inGameContent();
const read = async (base: string) => new Map((await listFiles(base)).map(file => [file.path, file]));

describe("rating what is in the game (T271)", () => {
  it("lists every kind of thing the game holds, with one heading each", async () => {
    expect([...new Set(items.map(item => item.kind))]).toEqual([...contentKinds]);
    const names = items.map(item => item.name);
    for (const module of [...startingModules.reactors, ...betaRun.port.modules, ...betaRun.port.stationModules]) expect(names).toContain(module.name);
    for (const event of betaRun.events) expect(names).toContain(event.name);
    for (const content of [...betaRun.port.items, ...betaRun.port.consumables ?? [], ...betaRun.port.perks ?? [], ...betaRun.enemies, betaRun.boss]) {
      expect(names).toContain(content.name);
    }
    const all = ratedContent(await read(root), items);
    const headings = all.map(item => `${item.source} ${item.heading}`);
    expect(new Set(headings).size).toBe(headings.length);
  });

  it("lists every entry the catalogues mark as in the game", async () => {
    const names = new Set(items.map(item => item.name));
    for (const { path, text } of await listFiles(root)) {
      if (!path.startsWith("docs/content/") || path === ratingsPath) continue;
      for (const entry of parseEntries(text)) if (entry.status.startsWith("In game")) expect(names, path).toContain(entry.name);
    }
  });

  it("saves a rating on each kind where regeneration never writes", async () => {
    const files = await read(root);
    const temporary = await mkdtemp(join(tmpdir(), "ratings-"));
    try {
      // One thing of each kind with a proposal, and one of each kind without.
      const picked = new Map(ratedContent(files, items).map(item => [`${item.kind} ${item.source === ratingsPath}`, item]));
      for (const item of picked.values()) {
        const before = files.get(item.source)!.text;
        // `npm run docs` only writes files that say they are generated.
        expect(before, item.source).not.toMatch(/^<!-- Generated from /m);
        await mkdir(dirname(join(temporary, item.source)), { recursive: true });
        await writeFile(join(temporary, item.source), before);
        const rate = (text: string) => setRating(text, item.heading, item.entry?.review === "Rejected" ? 1 : 2);
        const after = item.source === ratingsPath ? editRating(before, item.heading, item.kind, rate) : rate(before);
        const version = (await read(temporary)).get(item.source)!.version;
        expect(await saveFile(temporary, item.source, after, version)).toMatchObject({ ok: true });
        const saved = ratedContent(new Map([...files, [item.source, { ...files.get(item.source)!, text: await readFile(join(temporary, item.source), "utf8") }]]), items)
          .find(candidate => candidate.kind === item.kind && candidate.name === item.name)!;
        expect(saved.entry?.rating, `${item.kind} ${item.name}`).toBe(item.entry?.review === "Rejected" ? 1 : 2);
      }
      expect([...picked.values()].some(item => item.source === ratingsPath)).toBe(true);
      expect(new Set([...picked.values()].map(item => item.kind)).size).toBe(contentKinds.length);
    } finally {
      await rm(temporary, { recursive: true, force: true });
    }
  });

  it("keeps only what was said in the ratings file", () => {
    const empty = "# Ratings\n\nA note.\n";
    const rated = editRating(empty, "Credits", "Bonus", text => setRating(text, "Credits", 4));
    expect(parseEntries(rated)).toMatchObject([{ name: "Credits", rating: 4, status: "In game" }]);
    const both = editRating(rated, "Vane reactor", "Module", text => setFlag(text, "Vane reactor", "Uninteresting", true));
    const noted = editRating(both, "Vane reactor", "Module", text => setComment(text, "Vane reactor", "Dull"));
    expect(parseEntries(noted)[1]).toMatchObject({ flags: ["Uninteresting"], comment: "Dull" });
    const cleared = editRating(noted, "Vane reactor", "Module",
      text => setComment(setFlag(text, "Vane reactor", "Uninteresting", false), "Vane reactor", ""));
    expect(cleared).toBe(rated);
    expect(editRating(rated, "Credits", "Bonus", text => setRating(text, "Credits"))).toBe(empty);
  });

  it("filters and sorts by rating, lowest first with the unrated last", () => {
    const entry = (rating?: number) => ({ rating, flags: [], comment: "" }) as never;
    const all = [["a", 3], ["b"], ["c", 1], ["d", 5]].map(([name, rating]) => ({
      kind: "Event" as const, name: name as string, about: "", source: ratingsPath, heading: name as string, entry: entry(rating as number | undefined),
    }));
    const view = { kind: "all", filter: "all", order: "low", search: "" };
    expect(pickContent(all, view).map(item => item.name)).toEqual(["c", "a", "d", "b"]);
    expect(pickContent(all, { ...view, order: "high" }).map(item => item.name)).toEqual(["d", "a", "c", "b"]);
    expect(pickContent(all, { ...view, filter: "low" }).map(item => item.name)).toEqual(["c"]);
    expect(pickContent(all, { ...view, filter: "unrated" }).map(item => item.name)).toEqual(["b"]);
    expect(pickContent(all, { ...view, kind: "Module" })).toEqual([]);
  });
});
