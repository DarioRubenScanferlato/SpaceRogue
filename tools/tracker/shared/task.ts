/** The format of the task and epic files in docs/tracker, and what follows from them. */
import { costsPath, parseCosts, type Stretch } from "./cost.ts";
import { slugOf } from "./wiki.ts";

export const priorities = ["high", "normal", "low"] as const;
type Priority = (typeof priorities)[number];

export const statuses = ["todo", "in_progress", "in_review", "blocked", "done"] as const;
export type Status = (typeof statuses)[number];

/** `build` is code, `decision` needs the owner, `playtest` is someone playing the game. */
export const kinds = ["build", "decision", "playtest"] as const;
export type Kind = (typeof kinds)[number];

export interface SourceFile {
  path: string;
  text: string;
  /** Changes whenever the text does. A write must name the version it replaces. */
  version: string;
  readOnly: boolean;
}

export interface Epic {
  id: string;
  title: string;
  body: string;
  path: string;
}

/** A release of the game, with the scope it has to reach. */
export interface Version {
  id: string;
  title: string;
  body: string;
  path: string;
}

export interface Task {
  id: string;
  title: string;
  epic: string;
  kind: Kind;
  status: Status;
  priority: Priority;
  dependsOn: string[];
  /** Empty when the task belongs to no version yet. */
  version: string;
  body: string;
  path: string;
}

export interface Tracker {
  versions: Version[];
  epics: Epic[];
  tasks: Task[];
  /** What the work cost, stretch by stretch. */
  stretches: Stretch[];
  /** Mistakes in the files. Empty when the graph is sound. */
  problems: string[];
}

export interface NewDoc {
  type: "task" | "epic";
  priority?: Priority;
  title: string;
  epic: string;
  kind: Kind;
  version: string;
  /** The goal, the question, or what an epic delivers. */
  about: string;
}

/** A file for a new task or epic, under the next free id. */
export function newDoc({ epics, tasks }: Tracker, { type, title, epic, kind, version, priority, about }: NewDoc) {
  const name = title.trim().replace(/\s+/g, " ");
  if (!name) throw new Error("Give it a title");
  const prefix = type === "epic" ? "E" : { build: "T", decision: "D", playtest: "P" }[kind];
  const used = (type === "epic" ? epics : tasks)
    .filter(({ id }) => id.startsWith(prefix))
    .map(({ id }) => Number(id.slice(prefix.length)) || 0);
  const number = String(Math.max(0, ...used) + 1);
  const id = `${prefix}${type === "epic" ? number : number.padStart(2, "0")}`;
  const slug = slugOf(name).replace(/-+/g, "-").slice(0, 40).replace(/^-|-$/g, "") || "new";
  // A heading in the text would end its section, so it is pushed a level down.
  const words = about.trim().replace(/^#{1,2} /gm, "### ");
  const part = (heading: string, text = "") => `## ${heading}\n\n${text ? `${text}\n\n` : ""}`;
  const meta = [`id: ${id}`, `title: ${name}`];
  if (type === "task") {
    meta.push(`epic: ${epic}`, `kind: ${kind}`, "status: todo", "depends_on: []");
    if (priority && priority !== "normal") meta.push(`priority: ${priority}`);
    if (version) meta.push(`version: ${version}`);
  }
  const body =
    type === "epic"
      ? words || "What this epic delivers."
      : {
          build: part("Goal", words) + part("Requirements") + part("Done when"),
          decision: part("Question", words) + part("Suggested answer") + part("Decision"),
          playtest: part("Goal", words) + part("Script") + part("Findings"),
        }[kind];
  const folder = type === "epic" ? "epics" : "tasks";
  return { id, path: `docs/tracker/${folder}/${id}-${slug}.md`, text: `---\n${meta.join("\n")}\n---\n\n${body.trim()}\n` };
}

const frontmatter = /^---\n([\s\S]*?)\n---\n?/;

export function parseDoc(text: string): { meta: Record<string, string>; body: string } {
  const match = frontmatter.exec(text);
  const meta: Record<string, string> = {};
  for (const line of match?.[1]?.split("\n") ?? []) {
    const colon = line.indexOf(":");
    if (colon > 0) meta[line.slice(0, colon).trim()] = line.slice(colon + 1).trim();
  }
  return { meta, body: (match ? text.slice(match[0].length) : text).trim() };
}

export function setMeta(text: string, key: string, value: string): string {
  const match = frontmatter.exec(text);
  if (!match) throw new Error("The file has no frontmatter");
  const lines = (match[1] ?? "").split("\n");
  const line = `${key}: ${value.replace(/\n/g, " ")}`;
  const at = lines.findIndex((candidate) => candidate.startsWith(`${key}:`));
  // An empty value takes the field out.
  if (!value) {
    if (at >= 0) lines.splice(at, 1);
  } else if (at < 0) lines.push(line);
  else lines[at] = line;
  return `---\n${lines.join("\n")}\n---\n${text.slice(match[0].length)}`;
}

export function setBody(text: string, body: string): string {
  const match = frontmatter.exec(text);
  if (!match) throw new Error("The file has no frontmatter");
  return `---\n${match[1]}\n---\n\n${body.trim()}\n`;
}

export function formatList(ids: readonly string[]): string {
  return `[${ids.join(", ")}]`;
}

function parseList(value = ""): string[] {
  return value
    .replace(/^\[|\]$/g, "")
    .split(",")
    .map((entry) => entry.trim())
    .filter(Boolean);
}

/** Numeric where the ids are: T2 comes before T10. */
export const byId = (a: { id: string }, b: { id: string }) => a.id.localeCompare(b.id, "en", { numeric: true });

export function byPriority(a: Task, b: Task): number {
  return priorities.indexOf(a.priority) - priorities.indexOf(b.priority) || byId(a, b);
}

/** Shared by the owner dashboard and the work-on-ready skill. */
export function readyBuilds(tasks: readonly Task[]): Task[] {
  return tasks.filter(task => task.kind === "build" && shownStatus(tasks, task) === "ready").sort(byPriority);
}

export function readTracker(files: readonly SourceFile[]): Tracker {
  const problems: string[] = [];
  const versions: Version[] = [];
  const epics: Epic[] = [];
  const tasks: Task[] = [];
  const ids = new Set<string>();
  let stretches: Stretch[] = [];

  for (const { path, text } of files) {
    if (path === costsPath) stretches = parseCosts(text);
    const folder = /^docs\/tracker\/(versions|epics|tasks)\//.exec(path)?.[1];
    if (!folder) continue;
    const { meta, body } = parseDoc(text);
    const { id, title } = meta;
    if (!id || !title) {
      problems.push(`${path} needs an id and a title`);
      continue;
    }
    if (ids.has(id)) problems.push(`${path} reuses the id ${id}`);
    ids.add(id);
    if (folder === "versions") {
      versions.push({ id, title, body, path });
      continue;
    }
    if (folder === "epics") {
      epics.push({ id, title, body, path });
      continue;
    }
    const priority = priorities.find(value => value === (meta.priority ?? "normal"));
    if (!priority) problems.push(`${id}: priority must be one of ${priorities.join(", ")}`);
    const status = statuses.find((candidate) => candidate === meta.status);
    const kind = kinds.find((candidate) => candidate === meta.kind);
    if (!status) problems.push(`${id}: status must be one of ${statuses.join(", ")}`);
    if (!kind) problems.push(`${id}: kind must be one of ${kinds.join(", ")}`);
    tasks.push({
      id,
      title,
      epic: meta.epic ?? "",
      kind: kind ?? "build",
      status: status ?? "todo",
      priority: priority ?? "normal",
      dependsOn: parseList(meta.depends_on),
      version: meta.version ?? "",
      body,
      path,
    });
  }

  const taskIds = new Set(tasks.map(({ id }) => id));
  const epicIds = new Set(epics.map(({ id }) => id));
  const versionIds = new Set(versions.map(({ id }) => id));
  for (const task of tasks) {
    if (task.version && !versionIds.has(task.version)) problems.push(`${task.id}: unknown version "${task.version}"`);
    if (!epicIds.has(task.epic)) problems.push(`${task.id}: unknown epic "${task.epic}"`);
    for (const dependency of task.dependsOn) {
      if (!taskIds.has(dependency)) problems.push(`${task.id}: depends on unknown task "${dependency}"`);
    }
  }
  for (const id of new Set(stretches.flatMap((stretch) => stretch.tasks))) {
    if (!taskIds.has(id)) problems.push(`${costsPath}: unknown task "${id}"`);
  }
  for (const task of tasks) {
    if (ancestors(tasks, task.id).has(task.id)) problems.push(`${task.id}: depends on itself through other tasks`);
  }
  return { versions: versions.sort(byId), epics: epics.sort(byId), tasks: tasks.sort(byId), stretches, problems };
}

/** Every task that `id` needs, directly or not. */
export function ancestors(tasks: readonly Task[], id: string): Set<string> {
  return reach(id, (from) => tasks.find((task) => task.id === from)?.dependsOn ?? []);
}

/** Every task that needs `id`, directly or not. */
export function descendants(tasks: readonly Task[], id: string): Set<string> {
  return reach(id, (from) => tasks.filter((task) => task.dependsOn.includes(from)).map((task) => task.id));
}

function reach(start: string, next: (id: string) => string[]): Set<string> {
  const seen = new Set<string>();
  const queue = [...next(start)];
  while (queue.length > 0) {
    const id = queue.pop()!;
    if (seen.has(id)) continue;
    seen.add(id);
    queue.push(...next(id));
  }
  return seen;
}

/** Dependencies that aren't done yet. */
export function waitingOn(tasks: readonly Task[], task: Task): string[] {
  return task.dependsOn.filter((id) => tasks.find((candidate) => candidate.id === id)?.status !== "done");
}

/** What the page shows: a to-do task is either ready to start or waiting on others. */
export type Shown = Exclude<Status, "todo"> | "ready" | "waiting";

/** Where `npm run dev` serves the game: package.json pins the port. */
export const gameUrl = "http://localhost:5173/";

/** Whether the owner has to run the game to move this task on. */
export function needsPlaying({ kind, status, body }: Pick<Task, "kind" | "status" | "body">): boolean {
  if (kind === "playtest") return status !== "done";
  return status === "in_review" && /browser|npm run dev/i.test(body);
}

export function shownStatus(tasks: readonly Task[], task: Task): Shown {
  if (task.status !== "todo") return task.status;
  return waitingOn(tasks, task).length === 0 ? "ready" : "waiting";
}

/** The longest chain of dependencies behind each task: its column in the graph. */
export function depths(tasks: readonly Task[]): Map<string, number> {
  const found = new Map<string, number>();
  const visit = (id: string, path: Set<string>): number => {
    const known = found.get(id);
    if (known !== undefined) return known;
    const task = tasks.find((candidate) => candidate.id === id);
    if (!task || path.has(id)) return -1;
    path.add(id);
    const depth = 1 + Math.max(-1, ...task.dependsOn.map((dependency) => visit(dependency, path)));
    path.delete(id);
    found.set(id, depth);
    return depth;
  };
  for (const { id } of tasks) visit(id, new Set());
  return found;
}

const sectionPattern = (name: string) => new RegExp(`^## ${name}[ \\t]*\\n([\\s\\S]*?)(?=^## |(?![\\s\\S]))`, "m");

/** The text under `## name` in a spec, without the heading. Empty when there is none. */
export function section(body: string, name: string): string {
  const text = sectionPattern(name).exec(`${body}\n`)?.[1]?.trim() ?? "";
  // The line that asks for an answer isn't one.
  return text.startsWith("_Write your answer here") ? "" : text;
}

/** Replaces a section, or adds it before the progress log. An empty text removes it. */
export function setSection(body: string, name: string, text: string): string {
  // A heading in the text would end the section, so it is pushed a level down.
  const safe = text.trim().replace(/^#{1,2} /gm, "### ");
  const block = safe ? `## ${name}\n\n${safe}\n\n` : "";
  const source = `${body.trim()}\n`;
  if (sectionPattern(name).test(source)) return source.replace(sectionPattern(name), () => block).trim();
  const log = source.search(/^## Progress log/m);
  return (log < 0 ? `${source}\n${block}` : `${source.slice(0, log)}${block}${source.slice(log)}`).trim();
}

/** Writes the owner's words under a heading and moves the task on. */
export function respond(text: string, heading: string, words: string, status: Status): string {
  const written = words.trim() ? setBody(text, setSection(parseDoc(text).body, heading, words)) : text;
  return setMeta(written, "status", status);
}

/** What the owner is asked to do with a task. */
export type Ask = "answer" | "play" | "accept" | "unblock";

export interface Waiting {
  task: Task;
  ask: Ask;
  /** Tasks that could start as soon as this one is done. */
  unblocks: Task[];
  /** Everything that needs this one, directly or not. */
  later: number;
}

/** Tasks only the owner can move, the ones that hold up the most work first. */
export function ownerQueue(tasks: readonly Task[]): Waiting[] {
  const askOf = (task: Task): Ask | undefined => {
    if (task.status === "blocked") {
      // The pending decision has its own answer box. Do not ask for a
      // second answer on a build that points to the same decision.
      const needs = section(task.body, "Needs from you");
      const delegated = tasks.some(other => other.kind === "decision" && other.status !== "done" &&
        task.dependsOn.includes(other.id) && (!needs || new RegExp(`\\b${other.id}\\b`).test(needs)));
      return delegated ? undefined : "unblock";
    }
    if (task.status === "in_review") return "accept";
    if (task.status !== "todo" || waitingOn(tasks, task).length > 0) return undefined;
    return task.kind === "decision" ? "answer" : task.kind === "playtest" ? "play" : undefined;
  };
  return tasks
    .flatMap((task) => {
      const ask = askOf(task);
      if (!ask) return [];
      const unblocks = tasks.filter((other) => other.status !== "done" && waitingOn(tasks, other).join() === task.id);
      return [{ task, ask, unblocks, later: descendants(tasks, task.id).size }];
    })
    .sort(
      (a, b) =>
        Number(b.ask === "unblock") - Number(a.ask === "unblock") ||
        b.unblocks.length - a.unblocks.length ||
        b.later - a.later ||
        byId(a.task, b.task),
    );
}
