import { mkdtemp, readFile, rm, writeFile, mkdir } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { isAllowed, listFiles, readPicture, saveFile } from "./files";
import { historyRef, lockReason } from "./git";
import { canRequestDeletion, deletionRequests, deletionsPath, reviewText, setDeletion } from "./shared/deletions";
import { depths, needsPlaying, newDoc, ownerQueue, readyBuilds, readTracker, respond, section, setBody, setMeta, setSection, shownStatus, type SourceFile } from "./shared/task";
import { flags, parseEntries, reviseEntry, scoreRejections, setComment, setFlag, setRating, setReview } from "./shared/wiki";

const page = `# Things

## Assumed

\`\`\`markdown
### Not an entry
- Status: Proposed
\`\`\`

## Weapons

### Slug cannon

- Status: Proposed
- Cost: 28 credits
- Type: Weapon

> **Owner comment:** _none yet_

### Disruptor

- Status: Proposed

> **Owner comment:** too strong
`;

describe("wiki entries", () => {
  it("reads entries and skips headings inside code", () => {
    expect(parseEntries(page).map(({ name, section, comment }) => [name, section, comment])).toEqual([
      ["Slug cannon", "Weapons", ""],
      ["Disruptor", "Weapons", "too strong"],
    ]);
  });

  it("keeps quality, approval and comments independent", () => {
    const approved = setReview(page, "Disruptor", "Approved");
    const rated = setRating(approved, "Disruptor", 2);
    expect(parseEntries(rated)[1]).toMatchObject({ rating: 2, review: "Approved", comment: "too strong" });
    expect(parseEntries(rated)[1]!.body).not.toContain("Rating:");
    expect(setRating(rated, "Disruptor")).toBe(approved);
    const changed = setComment(setReview(rated, "Disruptor", undefined), "Disruptor", "Try again");
    expect(parseEntries(setRating(changed, "Disruptor", 5))[1]).toMatchObject({ rating: 5, comment: "Try again" });
    for (const bad of [0, 6, 2.5, NaN]) expect(() => setRating(page, "Disruptor", bad)).toThrow();
  });

  it("scores a rejection as 1, restoring the earlier rating on undo", () => {
    const rated = setRating(page, "Disruptor", 4);
    const rejected = setReview(rated, "Disruptor", "Rejected");
    expect(parseEntries(rejected)[1]).toMatchObject({ rating: 1, review: "Rejected", comment: "too strong" });
    expect(setReview(rejected, "Disruptor", "Rejected")).toBe(rejected);
    expect(() => setRating(rejected, "Disruptor", 3)).toThrow();
    expect(() => setRating(rejected, "Disruptor")).toThrow();
    expect(setReview(rejected, "Disruptor", undefined)).toBe(rated);
    expect(setReview(setReview(page, "Slug cannon", "Rejected"), "Slug cannon", undefined)).toBe(page);
  });

  it("normalizes old and hand-edited rejections without affecting the other entries", () => {
    const legacy = page.replace("- Cost:", "- Review: Rejected\n- Cost:");
    expect(parseEntries(legacy)[0]?.rating).toBe(1);
    expect(scoreRejections(legacy)).toBe(setReview(page, "Slug cannon", "Rejected"));
    const rated = legacy.replace("- Cost:", "- Rating: 3\n- Cost:");
    expect(scoreRejections(rated)).toContain("- Rating: 1\n- Prior rating: 3");
    expect(scoreRejections(scoreRejections(rated))).toBe(scoreRejections(rated));
  });

  it("stores several flags, independent of comments and verdicts", () => {
    const marked = flags.reduce((text, flag) => setFlag(text, "Disruptor", flag, true), page);
    const entry = parseEntries(marked)[1]!;
    expect(entry.flags).toEqual(flags);
    expect(entry.body).not.toContain("Flags:");
    expect(entry.review).toBeUndefined();
    expect(flags.reduce((text, flag) => setFlag(text, "Disruptor", flag, false), marked)).toBe(page);
  });

  it("reissues changed designs with the previous text and feedback outside active fields", () => {
    const before = setFlag(setReview(page, "Disruptor", "Rejected"), "Disruptor", "Overpowered", true);
    const revised = reviseEntry(before, "Disruptor", "- Cost: 50 credits", "T261");
    const entry = parseEntries(revised)[1]!;
    expect(entry).toMatchObject({ revision: 1, flags: [], comment: "", body: "- Cost: 50 credits" });
    expect(entry.review).toBeUndefined();
    expect(entry.rating).toBeUndefined();
    for (const word of ["Rejected", "Rating: 1", "Overpowered", "too strong"]) expect(entry.history).toContain(word);
    const next = reviseEntry(setComment(revised, "Disruptor", "new note"), "Disruptor", "- Cost: 45 credits", "T262");
    const again = parseEntries(next)[1]!;
    expect(again.revision).toBe(2);
    expect(again.history).toContain("new note");
    expect(again.history).toContain(entry.history);
    expect(scoreRejections(next)).toBe(next);
    expect(() => reviseEntry(next, "Disruptor", again.body, "T263")).toThrow();
  });

  it("adds, replaces and clears a review without touching other lines", () => {
    const approved = setReview(page, "Slug cannon", "Approved");
    expect(approved).toBe(page.replace("- Status: Proposed\n- Cost", "- Status: Proposed\n- Review: Approved\n- Cost"));
    expect(parseEntries(setReview(approved, "Slug cannon", "Rejected"))[0]?.review).toBe("Rejected");
    expect(setReview(approved, "Slug cannon", undefined)).toBe(page);
  });

  it("saves a comment of several lines and reads it back", () => {
    const comment = "Raise the cost.\n\n### Not a heading\nSee Disruptor.";
    const [first, second] = parseEntries(setComment(page, "Slug cannon", comment));
    expect(first?.comment).toBe(comment);
    expect(second?.comment).toBe("too strong");
  });

  it("puts the placeholder back when a comment is emptied", () => {
    expect(setComment(setComment(page, "Slug cannon", "a\nb"), "Slug cannon", "  ")).toBe(page);
  });

  it("rejects an entry that isn't there", () => {
    expect(() => setReview(page, "Rail gun", "Approved")).toThrow("No entry");
  });
});

const task = (id: string, status: string, dependsOn = "") =>
  ({
    path: `docs/tracker/tasks/${id}.md`,
    text: `---\nid: ${id}\ntitle: ${id}\nepic: E1\nkind: build\nstatus: ${status}\ndepends_on: [${dependsOn}]\n---\n\nSpec\n`,
    version: "",
    readOnly: false,
  }) satisfies SourceFile;
const epic: SourceFile = { path: "docs/tracker/epics/E1.md", text: "---\nid: E1\ntitle: One\n---\n", version: "", readOnly: false };

describe("tasks", () => {
  it("ranks only eligible builds by priority and then numeric ID", () => {
    const ranked = (id: string, priority: string, status = "todo", needs = "", kind = "build") => {
      const file = task(id, status, needs);
      return { ...file, text: setMeta(setMeta(file.text, "kind", kind), "priority", priority) };
    };
    const tracker = readTracker([epic, ranked("T1", "low"), ranked("T10", "high"), ranked("T2", "high"),
      task("T3", "todo"), ranked("T4", "high", "todo", "T1"), ranked("T5", "high", "in_progress"),
      ranked("T6", "high", "todo", "", "decision"), ranked("T7", "high", "todo", "", "playtest"),
      ranked("T8", "high", "done"), ranked("T9", "normal"), ranked("T11", "high", "blocked"),
      ranked("T12", "high", "in_review")]);
    expect(tracker.problems).toEqual([]);
    expect(readyBuilds(tracker.tasks).map(t => t.id)).toEqual(["T2", "T10", "T3", "T9", "T1"]);
    expect(readTracker([epic, ranked("T1", "urgent")]).problems[0]).toContain("priority");
  });

  it("persists new task priority and clears it without changing the spec", () => {
    const draft = { type: "task", title: "Test", epic: "E1", kind: "build", version: "", about: "Keep me" } as const;
    const tracker = readTracker([epic]);
    const high = newDoc(tracker, { ...draft, priority: "high" });
    const file = { ...high, version: "", readOnly: false };
    expect(readTracker([epic, file]).tasks[0]?.priority).toBe("high");
    const cleared = setMeta(high.text, "priority", "");
    expect(cleared).toBe(newDoc(tracker, draft).text);
    expect(readTracker([epic, { ...file, text: cleared }]).tasks[0]?.priority).toBe("normal");
  });

  it("is ready only once every dependency is done", () => {
    const { tasks } = readTracker([epic, task("T1", "done"), task("T2", "todo", "T1"), task("T3", "todo", "T1, T2")]);
    expect(tasks.map((each) => shownStatus(tasks, each))).toEqual(["done", "ready", "waiting"]);
    expect([...depths(tasks)]).toEqual([["T1", 0], ["T2", 1], ["T3", 2]]);
  });

  it("reports loops, unknown ids, repeats and bad values", () => {
    const { problems } = readTracker([
      epic,
      task("T1", "todo", "T2"),
      task("T2", "todo", "T1"),
      task("T3", "later", "T9"),
      { ...task("T3", "todo"), path: "docs/tracker/tasks/again.md" },
    ]);
    expect(problems.join("\n")).toMatch(/T1: depends on itself/);
    expect(problems.join("\n")).toMatch(/unknown task "T9"/);
    expect(problems.join("\n")).toMatch(/reuses the id T3/);
    expect(problems.join("\n")).toMatch(/status must be one of/);
  });

  it("changes one field or the spec and keeps the rest", () => {
    const { text } = task("T1", "todo");
    expect(setMeta(text, "status", "done")).toBe(text.replace("status: todo", "status: done"));
    expect(setBody(text, "New spec\n\n")).toBe(text.replace("Spec", "New spec"));
  });
});

describe("new tasks and epics", () => {
  const epic = { path: "docs/tracker/epics/E9-a.md", text: "---\nid: E9\ntitle: A\n---\n\nx\n", version: "1", readOnly: false };
  const input = { type: "task", title: "  Add a  thing! ", epic: "E9", kind: "build", version: "", about: "## Why\nBecause" } as const;
  const file = (doc: { path: string; text: string }) => ({ ...doc, version: "1", readOnly: false });

  it("take the next id, the sections of their kind, and read back without problems", () => {
    const first = newDoc(readTracker([epic]), input);
    expect(first).toMatchObject({ id: "T01", path: "docs/tracker/tasks/T01-add-a-thing.md" });
    const tracker = readTracker([epic, file(first)]);
    expect(tracker.problems).toEqual([]);
    expect(section(tracker.tasks[0]!.body, "Goal")).toBe("### Why\nBecause");
    expect(newDoc(tracker, input).id).toBe("T02");
    const question = newDoc(tracker, { ...input, kind: "decision" });
    expect(question.id).toBe("D01");
    expect(question.text).toContain("## Question\n\n### Why\nBecause\n\n## Suggested answer\n\n## Decision\n");
    expect(ownerQueue(readTracker([epic, file(question)]).tasks)).toHaveLength(1);
    expect(newDoc(tracker, { ...input, type: "epic" })).toMatchObject({ id: "E10", path: "docs/tracker/epics/E10-add-a-thing.md" });
  });

  it("belong to a version that exists, or to none", () => {
    const alpha = { path: "docs/tracker/versions/alpha.md", text: "---\nid: alpha\ntitle: Alpha\n---\n\nOne act.\n", version: "1", readOnly: false };
    const made = newDoc(readTracker([epic, alpha]), { ...input, version: "alpha" });
    const tracker = readTracker([epic, alpha, file(made)]);
    expect(tracker.problems).toEqual([]);
    expect(tracker.tasks[0]).toMatchObject({ version: "alpha" });
    expect(readTracker([epic, file(made)]).problems).toEqual([`T01: unknown version "alpha"`]);
    expect(setMeta(made.text, "version", "")).not.toContain("version");
  });

  it("need a title, and always get a path the page may write", () => {
    expect(() => newDoc(readTracker([epic]), { ...input, title: "  " })).toThrow("title");
    expect(isAllowed(newDoc(readTracker([epic]), { ...input, title: "Énergie — ?!" }).path)).toBe(true);
  });
});

describe("page deletion requests", () => {
  const review = "# Documentation review\n\nKeep this note.\n";
  const path = "docs/design/one.md";
  const other = "docs/content/modules/two.md";
  const version = "1234567890abcdef";

  it("only offers deletion for hand-written design and content pages", () => {
    const file = { path, text: "", version, readOnly: false };
    expect(canRequestDeletion(file)).toBe(true);
    expect(canRequestDeletion({ ...file, path: other })).toBe(true);
    expect(canRequestDeletion({ ...file, readOnly: true })).toBe(false);
    for (const target of ["AGENTS.md", deletionsPath, "docs/tracker/costs.md", "docs/tracker/tasks/T01.md",
      "docs/content/README.md", "docs/content/modules/README.md", "docs/design/../tracker/a.md"]) {
      expect(canRequestDeletion({ ...file, path: target }), target).toBe(false);
    }
  });

  it("keeps the review and other requests intact across repeats and undo", () => {
    const one = setDeletion(review, path, version, true);
    expect(setDeletion(one, path, version, true)).toBe(one);
    const both = setDeletion(one, other, version, true);
    expect(reviewText(both)).toBe(review.trim());
    expect([...deletionRequests(both)]).toEqual([[path, version], [other, version]]);
    expect(() => setDeletion(both, path, "abcd1234abcd1234", false)).toThrow("changed");
    const remaining = setDeletion(both, path, version, false);
    expect([...deletionRequests(remaining)]).toEqual([[other, version]]);
    expect(setDeletion(remaining, other, version, false)).toBe(review);
  });
});

describe("file access", () => {
  let root: string;
  beforeEach(async () => {
    root = await mkdtemp(join(tmpdir(), "tracker-"));
    await mkdir(join(root, "docs"));
    await writeFile(join(root, "AGENTS.md"), "rules\n");
    await writeFile(join(root, "docs/made.md"), "# Made\n<!-- Generated from x by `npm run docs`. -->\n");
  });
  afterEach(() => rm(root, { recursive: true }));

  it("allows only markdown under docs and AGENTS.md", () => {
    expect(["AGENTS.md", "docs/a.md", "docs/tracker/tasks/T1-a.md"].every(isAllowed)).toBe(true);
    for (const path of ["package.json", "docs/../package.json", "docs/a.ts", "/etc/hosts.md", "docs/.hidden.md", "src/a.md"]) {
      expect(isAllowed(path), path).toBe(false);
    }
  });

  it("serves pictures under docs and nothing else", async () => {
    await writeFile(join(root, "docs/shot.png"), "png");
    await writeFile(join(root, "secret.png"), "secret");
    expect(await readPicture(root, "docs/shot.png")).toEqual({ type: "image/png", bytes: Buffer.from("png") });
    for (const path of ["secret.png", "docs/../secret.png", "docs/made.md", "docs/a.svg", "docs/.hidden.png", "docs/gone.png"]) {
      expect(await readPicture(root, path), path).toBeUndefined();
    }
  });

  it("refuses to overwrite a change it hasn't seen", async () => {
    const [agents] = await listFiles(root);
    await writeFile(join(root, "AGENTS.md"), "changed by an agent\n");
    expect(await saveFile(root, "AGENTS.md", "mine\n", agents!.version)).toMatchObject({ ok: false, status: 409 });
    expect(await readFile(join(root, "AGENTS.md"), "utf8")).toBe("changed by an agent\n");
  });

  it("creates a new file but not over an existing one", async () => {
    expect(await saveFile(root, "docs/new/one.md", "x\n", null)).toMatchObject({ ok: true });
    expect(await saveFile(root, "docs/new/one.md", "y\n", null)).toMatchObject({ ok: false, status: 409 });
  });

  it("conflicts on simultaneous changes to the same deletion list so the caller can retry", async () => {
    const saved = await saveFile(root, deletionsPath, "# Review\n", null);
    if (!saved.ok) throw new Error(saved.error);
    const results = await Promise.all(["a", "b"].map(name => saveFile(root, deletionsPath,
      setDeletion(saved.file.text, `docs/design/${name}.md`, "1234567890abcdef", true), saved.file.version)));
    expect(results.map(result => result.ok ? 200 : result.status).sort()).toEqual([200, 409]);
  });

  it("never writes a generated file", async () => {
    const made = (await listFiles(root)).find(({ path }) => path === "docs/made.md")!;
    expect(made.readOnly).toBe(true);
    expect(await saveFile(root, "docs/made.md", "x\n", made.version)).toMatchObject({ ok: false, status: 403 });
  });
});

describe("the owner's queue", () => {
  const decision = (id: string, status: string, dependsOn = "") => {
    const file = task(id, status, dependsOn);
    return { ...file, text: file.text.replace("kind: build", "kind: decision") };
  };

  it("lists what only the owner can move, the biggest blocker first", () => {
    const { tasks } = readTracker([
      epic,
      decision("D1", "todo"),
      decision("D2", "todo"),
      decision("D3", "done"),
      decision("D4", "todo", "T1"),
      task("T1", "todo", "D2, D3"),
      task("T2", "in_review"),
      task("T3", "todo"),
    ]);
    expect(ownerQueue(tasks).map(({ task, ask }) => [task.id, ask])).toEqual([
      ["D2", "answer"],
      ["D1", "answer"],
      ["T2", "accept"],
    ]);
    expect(ownerQueue(tasks)[0]?.unblocks.map(({ id }) => id)).toEqual(["T1"]);
  });

  it("asks a shared question once and keeps unrelated requests visible", () => {
    const question = decision("D1", "todo");
    question.text += "\n## Question\n\nWhich hull?\n\n## Suggested answer\n\nManta.\n";
    const source = [epic, task("T1", "blocked", "D1"), task("T2", "todo", "D1"), task("T3", "blocked")];
    const { tasks } = readTracker([...source, question]);
    const queue = ownerQueue(tasks);
    expect(queue.map(card => card.task.id)).toEqual(["T3", "D1"]);
    expect(queue[1]!.unblocks.map(t => t.id)).toEqual(["T1", "T2"]);
    const saved = respond(question.text, "Decision", "Kestrel", "done");
    const after = readTracker([...source, { ...question, text: saved }]).tasks;
    expect(section(after.find(t => t.id === "D1")!.body, "Decision")).toBe("Kestrel");
    expect(shownStatus(after, after.find(t => t.id === "T2")!)).toBe("ready");
  });

  it("writes an answer into its section and leaves the rest of the spec", () => {
    const body = "## Question\n\nWhy?\n\n## Decision\n\n_Write your answer here, then set the status to Done._\n\n## Progress log\n\n- a";
    expect(section(body, "Decision")).toBe("");
    const answered = setSection(body, "Decision", "Because.\n## Not a section");
    expect(section(answered, "Question")).toBe("Why?");
    expect(section(answered, "Decision")).toBe("Because.\n### Not a section");
    expect(section(answered, "Progress log")).toBe("- a");
    expect(setSection("## Goal\n\nX\n\n## Progress log\n\n- a", "Owner note", "Y")).toBe(
      "## Goal\n\nX\n\n## Owner note\n\nY\n\n## Progress log\n\n- a",
    );
    expect(respond(task("D1", "todo").text, "Decision", "Yes $&", "done")).toContain("status: done");
    expect(respond(task("D1", "todo").text, "Decision", "Yes $&", "done")).toContain("## Decision\n\nYes $&\n");
  });
});

describe("the link to the game", () => {
  const task = (kind: string, status: string, body = "") => ({ kind, status, body }) as Parameters<typeof needsPlaying>[0];

  it("is on playtests until they are done, and on finished work that was checked in a browser", () => {
    expect(needsPlaying(task("playtest", "todo"))).toBe(true);
    expect(needsPlaying(task("playtest", "done"))).toBe(false);
    expect(needsPlaying(task("build", "in_review", "- Played in a browser."))).toBe(true);
    expect(needsPlaying(task("build", "in_review", "- You have read combat.md."))).toBe(false);
    expect(needsPlaying(task("build", "todo", "- Played in a browser."))).toBe(false);
    expect(needsPlaying(task("decision", "todo", "Which browser?"))).toBe(false);
  });
});

describe("safety from branches", () => {
  let root: string;
  const git = (...args: string[]) =>
    execFileSync("git", ["-C", root, "-c", "user.name=t", "-c", "user.email=t@t", ...args], { encoding: "utf8" });
  beforeEach(async () => {
    root = await mkdtemp(join(tmpdir(), "tracker-git-"));
    await mkdir(join(root, "docs"));
    await writeFile(join(root, "docs/a.md"), "committed\n");
    git("init", "-q", "-b", "development");
    git("add", ".");
    git("commit", "-qm", "start");
  });
  afterEach(() => rm(root, { recursive: true }));

  const version = async () => (await listFiles(root))[0]!.version;

  it("saves on development only, so nothing lands on the published branch", async () => {
    expect(await lockReason(root)).toBeUndefined();
    git("switch", "-qc", "main");
    expect(await saveFile(root, "docs/a.md", "mine\n", await version())).toMatchObject({ ok: false, status: 423 });
    expect(await readFile(join(root, "docs/a.md"), "utf8")).toBe("committed\n");
  });

  it("keeps a saved edit even after git throws it away, without touching branches or the index", async () => {
    await writeFile(join(root, "docs/a.md"), "typed by hand\n");
    await saveFile(root, "docs/a.md", "saved on the page\n", await version());
    git("checkout", "--", ".");
    expect(git("show", `${historyRef}:docs/a.md`)).toBe("saved on the page\n");
    expect(git("show", `${historyRef}~1:docs/a.md`)).toBe("typed by hand\n");
    expect(git("log", "--oneline", "development").trim().split("\n")).toHaveLength(1);
    expect(git("status", "--porcelain")).toBe("");
  });
});

describe("this repository", () => {
  const files = listFiles(fileURLToPath(new URL("../../", import.meta.url)));

  it("has sound tracker files", async () => {
    const tracker = readTracker(await files);
    expect(tracker.problems).toEqual([]);
    expect(tracker.tasks.length).toBeGreaterThan(0);
  });

  it("has content entries the wiki can edit", async () => {
    const pages = (await files).filter(({ path }) => /^docs\/content\/(?!README)[\w/-]+\.md$/.test(path));
    const entries = pages.flatMap(({ path, text }) => parseEntries(text).map((entry) => ({ path, text, entry })));
    expect(entries.length).toBeGreaterThan(0);
    for (const { path, text, entry } of entries) {
      expect(["Proposed", "In game"], `${path}: ${entry.name}`).toContain(entry.status);
      // Writing back what was read changes nothing.
      expect(setComment(setReview(text, entry.name, entry.review), entry.name, entry.comment), `${path}: ${entry.name}`).toBe(text);
    }
  });
});
