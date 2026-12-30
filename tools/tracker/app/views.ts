import { costByTask, sumCosts } from "../shared/cost";
import { canRequestDeletion, deletionRequests, deletionsPath, reviewText } from "../shared/deletions";
import { costStats, noTask, type Group } from "../shared/stats";
import { ancestors, byId, byPriority, priorities, readyBuilds, depths, descendants, gameUrl, kinds, needsPlaying, ownerQueue, section, setSection, shownStatus, statuses, waitingOn, type Ask, type Epic, type NewDoc, type Task, type Version, type Waiting } from "../shared/task";
import { flags, parseEntries, slugOf, type Entry } from "../shared/wiki";
import { contentKinds, pickContent, ratedContent, ratingsPath, type RatedItem } from "../shared/inGame";
import { contentPages, docLink, escape, markdown, wikiLink } from "./html";
import { askNames, badge, costBar, costOf, dollars, editor, kindTag, meter, money, shown, spent, taskItems, taskLink, tokenCount } from "./parts";
import { files, locked, tracker } from "./store";

/** What the reader chose to see. It lasts while the page is open. */
export const view = {
  taskFilter: "all",
  taskSearch: "",
  hideDone: true,
  /** "all", "none" for tasks outside every version, or a version id. Shared by the list and the graph. */
  version: "all",
  zoom: 1,
  wikiFilter: "all",
  wikiSearch: "",
  wikiOrder: "page",
  /** The In game page keeps its own, so rating there leaves the wiki as it was. */
  inKind: "all",
  inFilter: "all",
  inOrder: "page",
  inSearch: "",
  /** Queue cards put off for later, in the order they were skipped. */
  skipped: [] as string[],
  /** What has been typed for a new task or epic. */
  draft: { type: "task", title: "", epic: "", kind: "build", version: "", about: "" } as NewDoc,
};

/** The owner's queue, with skipped cards moved to the back. */
export function queued(): Waiting[] {
  const all = ownerQueue(tracker.tasks);
  const place = (item: Waiting) => view.skipped.indexOf(item.task.id);
  return [...all.filter((item) => place(item) < 0), ...all.filter((item) => place(item) >= 0).sort((a, b) => place(a) - place(b))];
}

const asks: Record<Ask, { how: string; placeholder: string; button: string }> = {
  answer: { how: "answer here", placeholder: "Your answer", button: "Save answer" },
  play: { how: "play the game and write what you found", placeholder: "What you found", button: "I played it" },
  accept: { how: "look at what was done, then accept it or send it back", placeholder: "Note (needed to send it back)", button: "Accept, mark done" },
  unblock: { how: "an agent can't go on without you", placeholder: "Your answer", button: "Answer and unblock" },
};

/** How much of the queue is talking and how much is playing. */
function split(items: readonly Waiting[]): string {
  const count = (ask: Ask) => items.filter((item) => item.ask === ask).length;
  return (Object.keys(askNames) as Ask[])
    .filter((ask) => count(ask) > 0)
    .map((ask) => `${askNames[ask]}: ${count(ask)}`)
    .join(" · ");
}

function playLink(task: Task): string {
  return needsPlaying(task)
    ? `<p><a href="${gameUrl}" target="_blank" rel="noreferrer">Open the game ↗</a> <span class="muted">${gameUrl}, while <code>npm run dev</code> is running</span></p>`
    : "";
}

export function queue(): string {
  const items = queued();

  return `<div class="queue">
    <h1>My queue <span class="count">${items.length} waiting</span></h1>
    <p><a href="#/approvals">Content approvals (${pendingContent().length})</a></p>
    <p class="muted">${split(items) || "No tasks waiting."}</p>
    ${items.map(queueCard).join("")}
  </div>`;
}

function queueCard({ task, ask, unblocks, later }: Waiting): string {
  const { how, placeholder, button } = asks[ask];
  // The answer box below stands in for the file's empty Decision section.
  const shownBody = ask === "answer" ? setSection(task.body, "Decision", "") : task.body;
  const holds = unblocks.length
    ? `Unblocks ${unblocks.map((other) => `<a href="#/task/${other.id}">${other.id} ${escape(other.title)}</a>`).join(", ")}`
    : later ? `${later} later ${later === 1 ? "task needs" : "tasks need"} this` : "Nothing waits on this yet";
  return `<section class="card ask" id="ask-${task.id}">
      <p><b>${askNames[ask]}</b> <span class="muted">· ${how} · ${holds}</span></p>
      <h2><a href="#/task/${task.id}">${task.id}</a> ${escape(task.title)}</h2>
      ${playLink(task)}
      <div class="markdown">${markdown(shownBody, task.path)}</div>
      <form data-form="queue" data-path="${task.path}" data-name="queue" data-task="${task.id}" data-ask="${ask}">
        <textarea class="comment" name="answer" rows="5" placeholder="${placeholder}">${escape(ask === "answer" ? section(task.body, "Decision") : "")}</textarea>
        <div class="toolbar">
          <button class="primary" name="verdict" value="yes">${button}</button>
          ${ask === "accept" ? `<button name="verdict" value="no">Send back</button>` : ""}
          ${ask === "answer" && section(task.body, "Suggested answer") ? `<button type="button" data-act="suggest" data-task="${task.id}">Start from the suggestion</button>` : ""}
          <button type="button" data-act="skip" data-task="${task.id}">Skip for now</button>
          <span class="muted">⌘↵ saves</span>
        </div>
      </form>
    </section>`;
}

type CardEntry = Entry & { source: string; picture?: string };

function contentEntries(): CardEntry[] {
  return [...files.values()]
    // Ratings of what is already in the game are not proposals waiting for a verdict.
    .filter(({ path, readOnly }) => contentPages.test(path) && !readOnly && path !== ratingsPath)
    .flatMap(({ path, text }) => parseEntries(text).map(entry => ({ ...entry, source: path })));
}

export function pendingContent() {
  return contentEntries().filter(entry => !entry.review);
}

export function approvals(filter: string): string {
  const pending = pendingContent();
  const revised = pending.filter(entry => entry.history);
  const batches = [...new Set(pending.flatMap(entry => entry.batch ? [entry.batch] : []))].sort((a, b) => Number(b) - Number(a));
  const links = (key: string, label: string) =>
    `<a href="#/approvals${key ? "/" + key : ""}" ${key === filter ? 'aria-current="page"' : ""}>${label}</a>`;
  const shown = pending.filter(entry => !filter || (filter === "revised" ? entry.history : "batch-" + entry.batch === filter));
  shown.sort((a, b) => Number(!!b.history) - Number(!!a.history) || Number(b.batch ?? 0) - Number(a.batch ?? 0));
  return `<div class="queue approvals" data-catalogue="approvals">
    <h1>Content approvals <span class="count">${pending.length} waiting</span></h1>
    <nav class="toolbar">${links("", "All")} ${links("revised", "Revised (" + revised.length + ")")}
      ${batches.map(id => links("batch-" + id, "Batch " + id)).join("")}</nav>
    ${shown.map(entry => contentCard(entry, "queue")).join("") || '<p class="muted">No pending approvals here.</p>'}
  </div>`;
}

const ratingFilters = () => ({ all: "All ratings", unrated: "Unrated", rated: "Rated", low: "Rated 1–2", commented: "With a comment",
  ...Object.fromEntries(flags.map(flag => [flag, flag])) }) as Record<string, string>;
const orders: Record<string, string> = { page: "Page order", low: "Lowest rated first", high: "Highest rated first" };
const scale = '<p class="muted">1 · Replace &nbsp; 2 · Rework &nbsp; 3 · Useful &nbsp; 4 · Strong design &nbsp; 5 · Standout.';

/** Everything the game holds, to rate (T271). */
export function inGame(): string {
  const all = ratedContent(files);
  const shown = pickContent(all, { kind: view.inKind, filter: view.inFilter, order: view.inOrder, search: view.inSearch });
  const rated = (items: readonly RatedItem[]) => items.filter(item => item.entry?.rating).length;
  const kindLabel = (kind: string) => {
    const own = kind === "all" ? all : all.filter(item => item.kind === kind);
    return `${kind === "all" ? "All kinds" : kind} (${rated(own)}/${own.length})`;
  };
  const choose = (key: string, label: string, chosen: string, choices: Record<string, string>) =>
    `<select data-view="${key}" aria-label="${label}">${options(Object.keys(choices), chosen, value => choices[value]!)}</select>`;
  let kind = "";
  const cards = shown.map(item => {
    const heading = view.inOrder === "page" && item.kind !== kind ? `<h2>${item.kind}</h2>` : "";
    kind = item.kind;
    return heading + contentCard(inGameCard(item), "ingame");
  }).join("");
  return `<div class="queue approvals" data-catalogue="in-game">
    <h1>In the game <span class="count">${rated(all)} of ${all.length} rated</span></h1>
    <p class="muted">Rating changes nothing in the game. It marks what to replace.</p>
    <div class="toolbar">
      ${choose("inKind", "Kind", view.inKind, Object.fromEntries(["all", ...contentKinds].map(value => [value, kindLabel(value)])))}
      ${choose("inFilter", "Rating filter", view.inFilter, ratingFilters())}
      ${choose("inOrder", "Rating order", view.inOrder, orders)}
      <input type="search" data-view="inSearch" placeholder="Search" value="${escape(view.inSearch)}"/>
      <span class="muted">${shown.length} shown</span>
    </div>
    ${scale}</p>
    ${cards || '<p class="muted">Nothing matches.</p>'}
  </div>`;
}

function inGameCard(item: RatedItem): CardEntry {
  const entry = item.entry;
  return {
    name: item.heading, slug: `${item.kind}-${item.heading}`.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
    section: item.kind, status: item.kind, review: entry?.review, rating: entry?.rating, flags: entry?.flags ?? [],
    history: "", revision: entry?.revision ?? 0, comment: entry?.comment ?? "", type: "", tier: "", cost: "",
    body: item.about, source: item.source, picture: item.picture,
  };
}

const inVersion = (task: Task) => view.version === "all" || task.version === (view.version === "none" ? "" : view.version);

const versionOptions = (chosen: string) =>
  options(["", ...tracker.versions.map(({ id }) => id)], chosen, (id) => tracker.versions.find((version) => version.id === id)?.title ?? "None");

const versionFilter = () =>
  `<select data-view="version" aria-label="Version">${options(
    ["all", ...tracker.versions.map(({ id }) => id), "none"],
    view.version,
    (id) => (id === "all" ? "All versions" : id === "none" ? "No version" : tracker.versions.find((version) => version.id === id)!.title),
  )}</select>`;

/** The first paragraph of a version's text, which says what it has to reach. */
const scope = (version: Version) => version.body.split("\n\n")[0] ?? "";

export function overview(): string {
  const { tasks, epics } = tracker;
  const is = (state: string) => tasks.filter((task) => shownStatus(tasks, task) === state);
  const ready = readyBuilds(tasks);
  const waiting = queued().map((item) => item.task);
  const entries = contentEntries();
  const reviewed = entries.filter(entry => entry.review).length;

  const done = tasks.filter(({ status }) => status === "done").length;
  const tile = (label: string, value: string, note: string, href: string) =>
    `<a class="tile" href="${href}"><span>${label}</span><strong>${value}</strong><span class="muted">${note}</span></a>`;
  const total = sumCosts(tracker.stretches.map((stretch) => stretch.cost));
  const onTasks = sumCosts(tracker.stretches.filter((stretch) => stretch.tasks.length > 0).map((stretch) => stretch.cost));
  return `<div class="tiles">
      ${tile("Tasks done", `${done} of ${tasks.length}`, `${Math.round((100 * done) / (tasks.length || 1))}% by count`, "#/tasks")}
      ${tile("Ready to build", String(ready.length), "for agents", "#/graph")}
      ${tile("Waiting on you", String(waiting.length), split(queued()), "#/queue")}
      ${tile("Content reviewed", `${reviewed} of ${entries.length}`, `${entries.length - reviewed} awaiting approval`, "#/approvals")}
      ${total ? tile("Spent", `$${total.usd.toFixed(2)}<sup>est</sup>`, `$${(onTasks?.usd ?? 0).toFixed(2)} on tasks, the rest planning and questions`, "#/docs/docs/tracker/costs.md") : ""}
    </div>
    <h2>Versions</h2>
    <ul class="rows">${tracker.versions
      .map(
        (version) => `<li><a href="#/version/${version.id}"><b>${escape(version.title)}</b></a>
          ${meter(tasks.filter((task) => task.version === version.id))}<div class="muted">${escape(scope(version))}</div></li>`,
      )
      .join("")}</ul>
    <h2>Epics</h2>
    <ul class="rows">${epics
      .map((epic) => `<li><a href="#/epic/${epic.id}"><b>${epic.id}</b> ${escape(epic.title)}</a> ${meter(tasks.filter((task) => task.epic === epic.id))}</li>`)
      .join("")}</ul>
    <div class="columns">
      <section><h2>In progress, review or blocked</h2>${taskItems([...is("in_progress"), ...is("in_review"), ...is("blocked")], "Nothing in flight.")}</section>
      <section><h2>Ready to build</h2>${taskItems(ready, "Nothing is ready. Check your queue.")}</section>
      <section><h2><a href="#/queue">Waiting on you</a></h2>${taskItems(waiting, "Nothing is waiting on you.")}</section>
    </div>`;
}

export function graph(): string {
  const node = { width: 188, height: 50 };
  const column = node.width + 44;
  const row = node.height + 12;
  const label = 150;
  const visible = tracker.tasks.filter((task) => inVersion(task) && (!view.hideDone || task.status !== "done"));
  // Columns count only what is shown, so finished chains don't push open work off the screen.
  const depth = depths(visible);
  // A decision sits just before the first task it unblocks, not at the far left.
  for (const task of [...visible].sort((a, b) => depth.get(b.id)! - depth.get(a.id)!)) {
    const next = visible.filter((other) => other.dependsOn.includes(task.id)).map((other) => depth.get(other.id)!);
    if (task.kind === "decision" && next.length > 0) depth.set(task.id, Math.min(...next) - 1);
  }
  // Hidden tasks leave no empty columns behind.
  const used = [...new Set(visible.map((task) => depth.get(task.id)!))].sort((a, b) => a - b);
  const columnOf = (task: Task) => used.indexOf(depth.get(task.id)!);
  const at = new Map<string, { x: number; y: number }>();
  const lanes: { epic: Epic; top: number; height: number }[] = [];
  let top = 8;
  for (const epic of tracker.epics) {
    const own = visible.filter((task) => task.epic === epic.id);
    if (own.length === 0) continue;
    const filled = new Map<number, number>();
    for (const task of own) {
      const x = columnOf(task);
      const y = filled.get(x) ?? 0;
      filled.set(x, y + 1);
      at.set(task.id, { x: label + x * column, y: top + 10 + y * row });
    }
    const height = Math.max(...filled.values()) * row + 8;
    lanes.push({ epic, top, height });
    top += height + 8;
  }
  const width = label + used.length * column;
  const edges = visible.flatMap((task) =>
    task.dependsOn.flatMap((from) => {
      const a = at.get(from);
      const b = at.get(task.id);
      if (!a || !b) return [];
      const x1 = a.x + node.width;
      const y1 = a.y + node.height / 2;
      const y2 = b.y + node.height / 2;
      const bend = Math.max(24, (b.x - x1) / 2);
      return [`<path class="edge" data-from="${from}" data-to="${task.id}" d="M${x1} ${y1}C${x1 + bend} ${y1},${b.x - bend} ${y2},${b.x} ${y2}" marker-end="url(#tip)"/>`];
    }),
  );
  const clip = (text: string) => (text.length > 27 ? `${text.slice(0, 26)}…` : text);
  const nodes = visible.map((task) => {
    const { x, y } = at.get(task.id)!;
    const state = shownStatus(tracker.tasks, task);
    return `<a href="#/task/${task.id}" data-node="${task.id}" class="node s-${state} k-${task.kind}">
      <title>${escape(`${task.id} ${task.title} — ${shown[state].label}`)}</title>
      <rect x="${x}" y="${y}" width="${node.width}" height="${node.height}" rx="6"/>
      <rect class="bar" x="${x}" y="${y}" width="5" height="${node.height}" rx="2"/>
      <text x="${x + 13}" y="${y + 20}">${escape(clip(task.title))}</text>
      <text class="sub" x="${x + 13}" y="${y + 38}">${task.id} · ${shown[state].icon} ${shown[state].label}${task.kind === "decision" ? " · clarify" : ""}${task.kind === "playtest" ? " · review app" : ""}</text>
    </a>`;
  });
  return `<div class="toolbar">
      ${versionFilter()}
      <label><input type="checkbox" data-view="hideDone" ${view.hideDone ? "checked" : ""}/> Hide done (${tracker.tasks.filter(({ status }) => status === "done").length})</label>
      <button data-act="zoom" data-by="-0.15">−</button><button data-act="zoom" data-by="0.15">+</button>
      <span class="muted">Arrows run from a task to the tasks that need it. Hover to trace a chain; click to open.
      Dashed boxes need your answer.</span>
    </div>
    <div class="legend">${Object.entries(shown).map(([key, { label, icon }]) => `<span class="badge s-${key}"><i>${icon}</i>${label}</span>`).join("")}</div>
    <div class="graph"><svg viewBox="0 0 ${width} ${top}" width="${width * view.zoom}" height="${top * view.zoom}">
      <defs><marker id="tip" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L8 4L0 8z"/></marker></defs>
      ${lanes
        .map(({ epic, top, height }) => `<rect class="lane" x="0" y="${top}" width="${width}" height="${height}" rx="8"/>
          <text class="lane-name" x="10" y="${top + 24}">${epic.id}</text><text class="sub" x="10" y="${top + 42}">${escape(clip(epic.title))}</text>`)
        .join("")}
      ${edges.join("")}${nodes.join("")}
    </svg></div>`;
}

/** Fades everything outside the chain through one task. */
export function trace(svg: SVGSVGElement, id: string | undefined): void {
  const chain = id ? new Set([id, ...ancestors(tracker.tasks, id), ...descendants(tracker.tasks, id)]) : undefined;
  const up = id ? new Set([id, ...ancestors(tracker.tasks, id)]) : undefined;
  const down = id ? new Set([id, ...descendants(tracker.tasks, id)]) : undefined;
  for (const node of svg.querySelectorAll<SVGElement>("[data-node]")) {
    node.classList.toggle("faded", Boolean(chain && !chain.has(node.dataset.node!)));
  }
  for (const edge of svg.querySelectorAll<SVGElement>(".edge")) {
    const { from, to } = edge.dataset;
    const on = Boolean(up && down && ((up.has(from!) && up.has(to!)) || (down.has(from!) && down.has(to!))));
    edge.classList.toggle("faded", Boolean(chain && !on));
    edge.classList.toggle("on", on);
  }
}

const options = (values: readonly string[], chosen: string, label = (value: string) => value) =>
  values.map((value) => `<option value="${value}" ${value === chosen ? "selected" : ""}>${escape(label(value))}</option>`).join("");

const statusLabel = (status: string) => (status === "todo" ? "To do" : shown[status as keyof typeof shown].label);

const priorityOptions = (chosen = "normal") => options(priorities, chosen, value => value.charAt(0).toUpperCase() + value.slice(1));
const prioritySelect = (task: Task) =>
  `<select data-priority="${task.id}" aria-label="Priority for ${task.id}">${priorityOptions(task.priority)}</select>`;

export function taskList(): string {
  const { tasks, epics, problems } = tracker;
  const search = view.taskSearch.toLowerCase();
  const wanted = (task: Task) =>
    (view.taskFilter === "all" ||
      (view.taskFilter === "open" && task.status !== "done") ||
      (view.taskFilter === "clarify" && task.status !== "done" && (task.kind === "decision" || task.status === "blocked")) ||
      (view.taskFilter === "review" && task.status !== "done" && (task.kind === "playtest" || task.status === "in_review")) ||
      shownStatus(tasks, task) === view.taskFilter) &&
    `${task.id} ${task.title} ${task.body}`.toLowerCase().includes(search);
  const filters: Record<string, string> = { all: "All tasks", open: "Not done", clarify: "You: clarify requirements", review: "You: review the app or the work", ...Object.fromEntries(Object.entries(shown).map(([key, { label }]) => [key, label])) };
  // One scale for every table, taken from all tasks, so a filter doesn't change a bar.
  const costs = costByTask(tracker.stretches);
  const dearest = Math.max(0, ...tasks.map((task) => costs.get(task.id)?.usd ?? 0));
  const costCell = (task: Task) => {
    const cost = costs.get(task.id);
    return cost ? `${costBar(cost.usd, dearest)}${money(cost)}` : "—";
  };
  const groups = epics.map((epic) => {
    const own = tasks.filter((task) => task.epic === epic.id && inVersion(task));
    const rows = own.filter(wanted).sort(byPriority);
    if (rows.length === 0 && (view.taskFilter !== "all" || view.version !== "all" || search)) return "";
    const needs = [...new Set(own.flatMap((task) => task.dependsOn).map((id) => tasks.find((task) => task.id === id)?.epic))]
      .filter((id): id is string => Boolean(id) && id !== epic.id)
      .sort((a, b) => byId({ id: a }, { id: b }));
    return `<section><h2><a href="#/epic/${epic.id}">${epic.id} ${escape(epic.title)}</a></h2>
      <p>${meter(own)}${needs.length ? ` <span class="muted">· needs work from ${needs.join(", ")}</span>` : ""}</p>
      <div class="scroll"><table class="tasks"><thead><tr><th>Task</th><th>State</th><th>Set status</th><th>Priority</th><th>Waiting on</th><th>Cost</th></tr></thead><tbody>
      ${rows
        .map((task) => `<tr><td>${taskLink(task)} ${kindTag(task)}</td><td>${badge(task)}</td>
          <td><select data-status="${task.id}">${options(statuses, task.status, statusLabel)}</select></td>
          <td>${task.status === "done" ? "—" : prioritySelect(task)}</td>
          <td>${waitingOn(tasks, task).map((id) => `<a class="tag" href="#/task/${id}">${id}</a>`).join(" ") || "—"}</td>
          <td>${costCell(task)}</td></tr>`)
        .join("")}
      </tbody></table></div></section>`;
  });
  return `<div class="toolbar">
      ${versionFilter()}
      <select data-view="taskFilter">${options(Object.keys(filters), view.taskFilter, (key) => filters[key]!)}</select>
      <input type="search" data-view="taskSearch" placeholder="Search titles and specs" value="${escape(view.taskSearch)}"/>
      <a href="#/new">+ New task or epic</a>
    </div>
    ${problems.length ? `<div class="warning"><b>Problems in the tracker files</b><ul>${problems.map((problem) => `<li>${escape(problem)}</li>`).join("")}</ul></div>` : ""}
    ${groups.join("") || `<p class="muted">No task matches.</p>`}`;
}

const figure = "<sup>est</sup>";

/** Labelled bars, all on the scale of the largest one in the list. */
function barList(title: string, rows: readonly Group[], total: number, label: (key: string) => string, note = ""): string {
  const largest = Math.max(0, ...rows.map(({ usd }) => usd));
  return `<section><h2>${title}</h2>${note ? `<p class="muted">${note}</p>` : ""}<ul class="bars">${rows
    .map((row) => `<li title="${tokenCount(row.tokens)} tokens"><span>${label(row.key)}</span>${costBar(row.usd, largest)}
      <span class="cost">${escape(dollars(row.usd))}${figure} <span class="muted">${total ? Math.round((100 * row.usd) / total) : 0}%</span></span></li>`)
    .join("")}</ul></section>`;
}

export function costsPage(): string {
  const { tasks, epics, versions, stretches } = tracker;
  const stats = costStats(stretches, tasks);
  const missing = stats.unpriced
    ? `${stats.unpriced} ${stats.unpriced === 1 ? "row of costs.md has" : "rows of costs.md have"} no figure (still open, missing logs or an unpriced model), so ${stats.unpriced === 1 ? "it is" : "they are"} in none of these totals.`
    : "";
  const source = `<a href="#/docs/docs/tracker/costs.md">costs.md</a>`;
  if (!stats.total.usd && !stats.total.tokens) {
    return `<h1>Costs</h1><p class="muted">No cost figures yet. <code>npm run cost</code> fills in ${source}. ${missing}</p>`;
  }
  const tile = (label: string, value: string, note: string) =>
    `<div class="tile"><span>${label}</span><strong>${value}</strong><span class="muted">${note}</span></div>`;
  const amount = (usd: number) => `${escape(dollars(usd))}${figure}`;
  const byId = new Map(tasks.map((task) => [task.id, task]));
  const other = (key: string) => (key === noTask ? "No task: planning and questions" : "Unknown task");
  const top = 15;
  return `<h1>Costs</h1>
    <p class="muted">Estimates at API list prices, not what a subscription charged. From ${source}. ${missing}</p>
    <div class="tiles">
      ${tile("Spent", amount(stats.total.usd), `${tokenCount(stats.total.tokens)} tokens`)}
      ${tile("On tasks", amount(stats.onTasks.usd), `${tokenCount(stats.onTasks.tokens)} tokens`)}
      ${tile("On no task", amount(stats.offTasks.usd), `${tokenCount(stats.offTasks.tokens)} tokens`)}
      ${tile("Tasks with a cost", String(stats.taskCount), `of ${tasks.length} tasks`)}
      ${tile("Average per task", amount(stats.average), "of tasks with a cost")}
      ${tile("Median per task", amount(stats.median), "of tasks with a cost")}
    </div>
    <div class="columns charts">
      ${barList("By epic", stats.byEpic, stats.total.usd, (key) => {
        const epic = epics.find((candidate) => candidate.id === key);
        return epic ? `<a href="#/epic/${epic.id}"><b>${epic.id}</b> ${escape(epic.title)}</a>` : other(key);
      })}
      ${barList(`Top ${Math.min(top, stats.topTasks.length)} tasks`, stats.topTasks.slice(0, top), stats.total.usd, (key) => {
        const task = byId.get(key);
        return task ? taskLink(task) : escape(key);
      }, "A stretch on several tasks is split evenly between them.")}
      ${barList("By model", stats.byModel, stats.total.usd, escape)}
      ${barList("By provider", stats.byProvider, stats.total.usd, escape)}
      ${barList("By version", stats.byVersion, stats.total.usd, (key) => {
        const version = versions.find((candidate) => candidate.id === key);
        return version ? escape(version.title) : key === "" ? "No version" : other(key);
      })}
      ${barList("By kind of task", stats.byKind, stats.total.usd, (key) => ({ build: "Build", decision: "Decision", playtest: "Playtest" })[key] ?? other(key))}
      ${barList("By day (UTC)", stats.byDay, stats.total.usd, escape)}
    </div>`;
}

const kindNames = { build: "Build: an agent does it", decision: "Decision: you answer it", playtest: "Playtest: you play it" };

export function newPage(): string {
  const { type, title, epic, kind, version, about } = view.draft;
  const { epics } = tracker;
  const isTask = type === "task";
  const label = !isTask ? "What it delivers" : kind === "decision" ? "Question" : "Goal";
  return `<h1>New ${isTask ? "task" : "epic"}</h1>
    <form class="card new" data-form="new">
      <label>Type <select data-new="type">${options(["task", "epic"], type, (value) => (value === "task" ? "Task" : "Epic"))}</select></label>
      <label>Title <input data-new="title" required value="${escape(title)}"/></label>
      ${isTask ? `<label>Epic <select data-new="epic">${options(epics.map(({ id }) => id), epic, (id) => `${id} ${epics.find((candidate) => candidate.id === id)!.title}`)}</select></label>
      <label>Kind <select data-new="kind">${options(kinds, kind, (value) => kindNames[value as keyof typeof kindNames])}</select></label>
      <label>Priority <select data-new="priority">${priorityOptions(view.draft.priority)}</select></label>
      <label>Version <select data-new="version">${versionOptions(version)}</select></label>` : ""}
      <label>${label} <textarea class="comment" data-new="about" rows="6">${escape(about)}</textarea></label>
      <div class="toolbar"><button class="primary">Create</button><span class="muted">You can write the rest of the spec on the next page.</span></div>
    </form>`;
}

export function taskPage(id: string): string {
  const task = tracker.tasks.find((candidate) => candidate.id === id);
  if (!task) return `<p>There is no task ${escape(id)}. <a href="#/tasks">All tasks</a></p>`;
  const { tasks, epics } = tracker;
  const later = descendants(tasks, task.id);
  const addable = tasks.filter((other) => other.id !== task.id && !later.has(other.id) && !task.dependsOn.includes(other.id));
  const needs = task.dependsOn
    .map((from) => {
      const other = tasks.find((candidate) => candidate.id === from);
      const question = other?.kind === "decision" && other.status !== "done" ? section(other.body, "Question") : "";
      return `<li>${other ? `${taskLink(other)} ${badge(other)}` : escape(from)}
        <button class="small" data-act="undepend" data-task="${task.id}" data-id="${from}">Remove</button>
        ${question && other ? `<div class="markdown">${markdown(question, other.path)}</div>
          <a href="#/queue/:ask-${other.id}">Answer in My queue</a>` : ""}</li>`;
    })
    .join("");
  return `<p><a href="#/tasks">← All tasks</a></p>
    <h1>${task.id} <input class="title" data-title="${task.path}" value="${escape(task.title)}" aria-label="Title"/></h1>
    <div class="toolbar">${badge(task)} ${kindTag(task)}
      <label>Status <select data-status="${task.id}">${options(statuses, task.status, statusLabel)}</select></label>
      ${task.status === "done" ? "" : `<label>Priority ${prioritySelect(task)}</label>`}
      <label>Epic <select data-epic="${task.id}">${options(epics.map((epic) => epic.id), task.epic)}</select></label>
      <label>Version <select data-version="${task.id}">${versionOptions(task.version)}</select></label>
    </div>
    ${costOf(task) ? `<p><span class="muted">Spent developing it:</span> ${money(costOf(task)!)}</p>` : task.kind === "build" && task.status === "done" ? `<p class="muted">Cost not recorded.</p>` : ""}
    ${playLink(task)}
    <div class="split"><div>${editor(task.path, markdown(task.body, task.path))}</div>
      <aside><h3>Depends on</h3><ul class="rows">${needs || `<li class="muted">Nothing</li>`}</ul>
        <select data-depend="${task.id}"><option value="">Add a dependency…</option>${addable.map((other) => `<option value="${other.id}">${other.id} ${escape(other.title)}</option>`).join("")}</select>
        <h3>Needed by</h3>${taskItems(tasks.filter((other) => other.dependsOn.includes(task.id)), "Nothing yet.")}
      </aside></div>`;
}

export function versionPage(id: string): string {
  const version = tracker.versions.find((candidate) => candidate.id === id);
  if (!version) return `<p>There is no version ${escape(id)}. <a href="#/overview">Overview</a></p>`;
  const own = tracker.tasks.filter((task) => task.version === version.id);
  const open = tracker.epics
    .map((epic) => ({ epic, tasks: own.filter((task) => task.epic === epic.id && task.status !== "done") }))
    .filter(({ tasks }) => tasks.length > 0);
  return `<p><a href="#/overview">← Overview</a></p>
    <h1><input class="title" data-title="${version.path}" value="${escape(version.title)}" aria-label="Title"/></h1>
    <p>${meter(own)}${spent(own)}</p>${editor(version.path, markdown(version.body, version.path))}
    <h2>Still to do</h2>${open
      .map(({ epic, tasks }) => `<h3><a href="#/epic/${epic.id}">${epic.id} ${escape(epic.title)}</a></h3>${taskItems(tasks, "")}`)
      .join("") || `<p class="muted">Nothing is left.</p>`}`;
}

export function epicPage(id: string): string {
  const epic = tracker.epics.find((candidate) => candidate.id === id);
  if (!epic) return `<p>There is no epic ${escape(id)}. <a href="#/tasks">All tasks</a></p>`;
  const own = tracker.tasks.filter((task) => task.epic === epic.id);
  return `<p><a href="#/tasks">← All tasks</a></p><h1>${epic.id} <input class="title" data-title="${epic.path}" value="${escape(epic.title)}" aria-label="Title"/></h1>
    <p>${meter(own)}${spent(own)}</p>${editor(epic.path, markdown(epic.body, epic.path))}<h2>Tasks</h2>${taskItems(own, "No tasks yet.")}
    <p><button data-act="newIn" data-id="${epic.id}">+ Task in this epic</button></p>`;
}

const docGroups: [string, (path: string) => boolean][] = [
  ["Project", (path) => path === "AGENTS.md" || path === "docs/tracker/README.md" || path === "docs/tracker/costs.md"],
  ["Design", (path) => path.startsWith("docs/design/")],
  ["Content", (path) => path.startsWith("docs/content/")],
  ["Other", (path) => !path.startsWith("docs/tracker/")],
];

export function docs(path: string): string {
  const cleanup = files.get(deletionsPath)?.text ?? "";
  const pending = deletionRequests(cleanup);
  const home = !path || path === deletionsPath;
  const undo = (target: string, version: string) =>
    `<button data-act="undoDeletion" data-path="${target}" data-version="${version}" ${locked ? "disabled" : ""}>Undo request</button>`;
  const navLink = (candidate: string) => {
    const name = candidate.replace(/^docs\/(design|content|tracker)\//, "");
    const tag = pending.has(candidate) ? '<span class="tag yours">Pending</span>' : "";
    return `<a class="${candidate === path ? "current" : ""}" href="${docLink(candidate)}">${name}${tag}</a>`;
  };
  const listed = new Set<string>();
  const nav = docGroups
    .map(([name, belongs]) => {
      const paths = [...files.keys()].filter((candidate) => !listed.has(candidate) && belongs(candidate));
      paths.forEach((candidate) => listed.add(candidate));
      return paths.length ? `<h3>${name}</h3>${paths.map(navLink).join("")}` : "";
    })
    .join("");
  const browser = (body: string) => `<div class="browser docs">
    <nav class="side"><a class="${home ? "current" : ""}" href="#/docs">Page cleanup <span class="pill">${pending.size}</span></a>${nav}</nav>
    <div>${body}</div></div>`;
  if (home) {
    const rows = [...pending].map(([target, version]) => {
      const file = files.get(target);
      const label = file ? `<a href="${docLink(target)}">${target}</a>` : `${target} · File missing`;
      const changed = file && file.version !== version ? '<span class="tag yours">Changed · on hold</span>' : "";
      return `<li>${label}${changed}${undo(target, version)}</li>`;
    });
    return browser(`<h1>Pending deletion</h1>
      <p class="muted">Open a page and choose <b>Request deletion</b>. An agent removes the file later. You can undo a request until then.</p>
      ${rows.length ? `<ul class="rows">${rows.join("")}</ul>` : "<p>No pending requests.</p>"}
      <article class="markdown">${markdown(reviewText(cleanup), deletionsPath)}</article>`);
  }
  const file = files.get(path);
  if (!file) return browser('<p class="muted">This document is missing.</p>');
  const body = markdown(file.text, path);
  if (file.readOnly) return browser(`<div class="toolbar"><span class="tag">Generated, read only</span><span class="muted">${path}</span></div><article class="markdown">${body}</article>`);
  const version = pending.get(path);
  if (version) {
    const message = file.version === version ? "Pending deletion" : "Changed since the request. Deletion is on hold.";
    return browser(editor(path, body, `<strong>${message}</strong>${undo(path, version)}`));
  }
  const request = canRequestDeletion(file)
    ? `<button data-act="requestDeletion" data-path="${path}" data-version="${file.version}" ${locked ? "disabled" : ""}>Request deletion</button>`
    : "";
  return browser(editor(path, body, request));
}

const wikiName = (path: string) => {
  if (path === "docs/content/items.md") return "Ship mods";
  const name = path.replace(/^docs\/content\//, "").replace(/\.md$/, "").replace(/^modules\//, "");
  const spaced = name === "README" ? "Fields and mechanics" : name.replaceAll("-", " ");
  return spaced[0]!.toUpperCase() + spaced.slice(1);
};

export function wiki(path: string): string {
  const pages = [...files.keys()].filter((candidate) => candidate.startsWith("docs/content/") && candidate !== "docs/content/README.md");
  const catalogues = new Map(pages.map(source =>
    [source, parseEntries(files.get(source)!.text).map(entry => ({ ...entry, source }))]));
  const proposals = [...catalogues.values()].flat().filter(entry => entry.batch);
  const batches = [...new Set(proposals.map(entry => entry.batch!))].sort((a, b) => Number(b) - Number(a));
  const batch = batches.find(id => path === "batch-" + id);
  const current = pages.includes(path) ? path : pages[0];
  const link = (candidate: string) => {
    const entries = catalogues.get(candidate)!;
    const reviewed = entries.filter((entry) => entry.review).length;
    return `<a class="${!batch && candidate === current ? "current" : ""}" href="${wikiLink(candidate)}">${wikiName(candidate)}
      ${entries.length ? `<span class="count">${reviewed}/${entries.length}</span>` : ""}</a>`;
  };
  const isModule = (candidate: string) => candidate.startsWith("docs/content/modules/");
  const isReference = (candidate: string) => files.get(candidate)!.readOnly;
  const rounds = batches.map(id => {
    const group = proposals.filter(entry => entry.batch === id);
    return `<a class="${id === batch ? "current" : ""}" href="${wikiLink("batch-" + id)}">Batch ${id}
      <span class="count">${group.filter(e => e.rating).length}/${group.length} rated</span></a>`;
  }).join("");
  const nav = `<a href="#/approvals">Content approvals</a><a href="#/ingame">Rate what's in the game</a>${rounds ? "<h3>Review batches</h3>" + rounds : ""}<h3>Modules</h3>${pages.filter(isModule).map(link).join("")}
    <h3>Catalogues</h3>${pages.filter((page) => !isModule(page) && !isReference(page)).map(link).join("")}
    <h3>In the game</h3>${pages.filter(isReference).map(link).join("")}
    <p class="muted">Counts are reviewed / total.</p>`;
  if (!current) return `<p class="muted">No content pages.</p>`;
  const file = files.get(current)!;
  const entries = batch ? proposals.filter(entry => entry.batch === batch) : catalogues.get(current)!;
  // Everything above the first entry: what the page is and the rules it assumes.
  const intro = entries.length ? file.text.split(/^### /m)[0]!.replace(/^## [^\n]*\n\s*$/m, "") : file.text;
  const search = view.wikiSearch.toLowerCase();
  const matches = entries.filter(
    (entry) =>
      (view.wikiFilter === "all" ||
        (view.wikiFilter === "unrated" && !entry.rating) ||
        (view.wikiFilter === "rated" && !!entry.rating) ||
        (view.wikiFilter === "low" && !!entry.rating && entry.rating <= 2) ||
        (view.wikiFilter === "pending" && !entry.review) ||
        (view.wikiFilter === "commented" && Boolean(entry.comment)) ||
        entry.flags.some(flag => flag === view.wikiFilter) ||
        entry.review === view.wikiFilter) &&
      `${entry.name} ${entry.body}`.toLowerCase().includes(search),
  );
  if (view.wikiOrder !== "page") {
    matches.sort((a, b) => view.wikiOrder === "low"
      ? (a.rating ?? 6) - (b.rating ?? 6)
      : (b.rating ?? 0) - (a.rating ?? 0));
  }
  const filters: Record<string, string> = { all: "All entries", unrated: "Unrated", rated: "Rated", low: "Rated 1–2", pending: "Not reviewed", Approved: "Approved", Rejected: "Rejected", commented: "With a comment", ...Object.fromEntries(flags.map(flag => [flag, flag])) };
  let section = "";
  const cards = matches
    .map((entry) => {
      const heading = !batch && entry.section !== section ? `<h2>${escape(entry.section)}</h2>` : "";
      section = entry.section;
      return heading + contentCard(entry, batch ? "batch" : "wiki");
    })
    .join("");
  const toolbar = entries.length
    ? `<div class="toolbar"><select data-view="wikiFilter">${options(Object.keys(filters), view.wikiFilter, (key) => filters[key]!)}</select>
        <select data-view="wikiOrder" aria-label="Rating order">${options(Object.keys(orders), view.wikiOrder, key => orders[key]!)}</select>
        <input type="search" data-view="wikiSearch" placeholder="Search this page" value="${escape(view.wikiSearch)}"/>
        <span class="muted">${entries.filter(e => e.rating).length}/${entries.length} rated</span></div>
        ${scale} Rejecting sets quality to 1.</p>`
    : "";
  const header = batch
    ? `<h2>Review batch ${batch}</h2><p>Ratings, decisions and comments also appear in each catalogue.</p>`
    : `<div class="toolbar"><span class="muted">${current === "docs/content/items.md" ? "Ship mods" : current}</span>${file.readOnly ? `<span class="tag">Generated from src/content</span>` : `<a href="${docLink(current)}">Edit this page's text</a>`}</div>
      ${entries.length ? `<details><summary>About this page and its rules</summary><article class="markdown">${markdown(intro, current)}</article></details>` : `<article class="markdown">${markdown(intro, current)}</article>`}`;
  return `<div class="browser"><nav class="side">${nav}</nav><div data-catalogue="${batch ? "batch-" + batch : escape(current)}">
      ${header}
      ${current === "docs/content/ships.md" && !batch ? '<section id="ship-lab"></section>' : ""}
      ${toolbar}${cards || (entries.length ? `<p class="muted">No entry matches.</p>` : "")}
    </div></div>`;
}

function contentCard(entry: CardEntry, mode: "queue" | "batch" | "wiki" | "ingame"): string {
  const { source, name, review, rating, history } = entry;
  const target = `data-path="${escape(source)}" data-name="${escape(name)}" data-kind="${escape(entry.section)}"`;
  const pressed = (on: boolean) => `aria-pressed="${on}" class="${on ? "chosen" : ""}"`;
  const verdict = (value: string, label: string) =>
    `<button data-act="review" ${target} data-review="${value}" ${pressed((review ?? "") === value)}>${label}</button>`;
  const rate = (score?: number) =>
    `<button data-act="rate" ${target} data-rating="${score ?? ""}" aria-label="${score ? "Rate " + score + " out of 5" : "Clear rating"}"
      ${score ? pressed(rating === score) : ""}>${score ?? "Clear"}</button>`;
  const feedback = flags.map(flag =>
    `<button data-act="flag" ${target} data-flag="${flag}" ${pressed(entry.flags.includes(flag))}>${flag}</button>`).join("");
  return `<section class="card r-${review ?? "pending"}" id="${mode === "wiki" || mode === "ingame" ? "" : escape(source) + "-"}${entry.slug}"
      data-revision="${entry.revision}">
    <h3 data-illustration="${escape(name)}" data-source="${escape(entry.picture ?? source)}">${escape(name)}
      ${mode === "wiki" || source === ratingsPath ? "" : `<a href="${wikiLink(source, mode === "ingame" ? slugOf(name) : entry.slug)}">${mode === "ingame" ? "Proposal" : wikiName(source)}</a>`}
      <span class="tag">${escape(entry.status)}</span>
      ${mode === "queue" || mode === "ingame" ? "" : `<span class="tag verdict">${review === "Approved" ? "✓ Approved" : review === "Rejected" ? "✕ Rejected" : "Not reviewed"}</span>`}
      ${history && !review ? '<span class="tag yours">Revised</span>' : ""}
    </h3>
    <div class="markdown">${markdown(entry.body, source)}</div>
    ${history ? `<details><summary>Previous versions and feedback</summary><div class="markdown">${markdown(history, source)}</div></details>` : ""}
    <div class="toolbar" role="group" aria-label="Rate ${escape(name)}">
      <strong>Quality</strong> ${review === "Rejected" ? "1 / 5 · Rejected" :
        [1, 2, 3, 4, 5].map(rate).join("") + (rating ? rate() : '<span class="muted">Unrated</span>')}
    </div>
    <div class="toolbar flags" role="group" aria-label="Flags">${feedback}</div>
    <form data-form="comment" ${target}>
      <textarea class="comment" name="comment" rows="2" placeholder="Comment for agents">${escape(entry.comment)}</textarea>
      <button>Save comment</button>
    </form>
    ${mode === "ingame" ? "" : `<div class="toolbar verdicts">${verdict("Approved", "Approve")}${verdict("Rejected", "Reject")}
      ${mode === "queue" ? '<span class="muted">Reject sets quality to 1</span>' : verdict("", "Not reviewed")}</div>`}
  </section>`;
}
