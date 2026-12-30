import { shipLab } from "./shipLab";
import "./style.css";
import { illustrateWiki } from "./art";
import { canRequestDeletion, deletionsPath, setDeletion } from "../shared/deletions";
import { formatList, newDoc, respond, section, setMeta, type Ask, type Status } from "../shared/task";
import { editRating, ratingsPath } from "../shared/inGame";
import { flags, parseEntries, reviews, setComment, setFlag, setRating, setReview } from "../shared/wiki";
import { change, create, drafts, editable, files, load, locked, saveDraft, tracker } from "./store";
import { approvals, inGame, pendingContent, costsPage, docs, epicPage, graph, newPage, overview, queue, queued, taskList, taskPage, trace, versionPage, view, wiki } from "./views";

const container = document.querySelector<HTMLElement>("#view")!;
const notice = document.querySelector<HTMLElement>("#notice")!;
/** Comments typed but not saved, so a redraw doesn't lose them. */
const comments = new Map<string, string>();
const revisionOf = (element: HTMLElement) => element.closest<HTMLElement>("[data-revision]")?.dataset.revision;
const commentKey = (element: HTMLElement) =>
  `${element.dataset.path}:${element.dataset.name}:${revisionOf(element) ?? ""}`;

async function editContent(element: HTMLElement, edit: (text: string) => string, saveComment = false) {
  const { path = "", name = "", kind = "" } = element.dataset;
  const revision = Number(revisionOf(element));
  const key = commentKey(element);
  const draft = saveComment ? comments.get(key) : undefined;
  const apply = (text: string) => {
    const current = parseEntries(text).find(entry => entry.name === name);
    if (current?.revision !== revision) throw new Error("This proposal changed. Review the latest version first.");
    const updated = edit(text);
    return draft === undefined ? updated : setComment(updated, name, draft);
  };
  await change(path, path === ratingsPath ? text => editRating(text, name, kind, apply) : apply);
  if (draft !== undefined && comments.get(key) === draft) comments.delete(key);
}
let route = "";

function say(message: string, problem = false): void {
  notice.textContent = message;
  notice.className = problem ? "problem" : "";
  notice.hidden = false;
  if (!problem) setTimeout(() => (notice.hidden = true), 2500);
}

function page(): { name: string; path: string; anchor: string } {
  const [, name = "overview", rest = ""] = /^#\/(\w+)\/?(.*)$/.exec(decodeURI(location.hash)) ?? [];
  const [path = "", anchor = ""] = rest.split(":");
  return { name, path, anchor };
}

function render(): void {
  const { name, path, anchor } = page();
  const scroll = window.scrollY;
  const graphScroll = container.querySelector(".graph")?.scrollLeft ?? 0;
  const views: Record<string, () => string> = {
    overview,
    approvals: () => approvals(path),
    ingame: inGame,
    queue,
    graph,
    new: newPage,
    tasks: taskList,
    costs: costsPage,
    task: () => taskPage(path),
    epic: () => epicPage(path),
    version: () => versionPage(path),
    docs: () => docs(path),
    wiki: () => wiki(path),
  };
  const banner = locked ? `<div class="warning"><b>${locked.replace(/</g, "&lt;")}</b></div>` : "";
  container.innerHTML = banner + (views[name] ?? overview)();
  const lab = container.querySelector<HTMLElement>("#ship-lab");
  if (lab) shipLab(lab);
  if (name === "wiki" || name === "approvals" || name === "ingame") illustrateWiki(container);
  document.querySelector("#pending")!.textContent = String(pendingContent().length);
  document.querySelector("#waiting")!.textContent = String(queued().length);
  for (const link of document.querySelectorAll("header nav a")) {
    const target = link.getAttribute("href")!.slice(2);
    link.classList.toggle("current", target === name || (target === "tasks" && (name === "task" || name === "epic")));
  }
  for (const form of container.querySelectorAll<HTMLFormElement>("form[data-path]")) {
    const typed = comments.get(commentKey(form));
    if (typed !== undefined) form.querySelector("textarea")!.value = typed;
  }
  const moved = route !== location.hash;
  route = location.hash;
  if (moved) window.scrollTo(0, 0);
  else window.scrollTo(0, scroll);
  const svg = container.querySelector(".graph");
  if (svg) svg.scrollLeft = graphScroll;
  if (moved && anchor) document.getElementById(anchor)?.scrollIntoView();
}

async function act(work: () => Promise<unknown>, done?: string): Promise<void> {
  try {
    await work();
    if (done) say(done);
    else notice.hidden = true;
  } catch (error) {
    say(error instanceof Error ? error.message : String(error), true);
  }
  render();
}

async function save(path: string, overwrite = false): Promise<void> {
  await act(async () => {
    if (!(await saveDraft(path, overwrite))) throw new Error("Not saved: the file changed on disk. See the note above your text.");
  }, `Saved ${path}`);
}

const taskPath = (id: string) => tracker.tasks.find((task) => task.id === id)!.path;
const dependencies = (id: string) => tracker.tasks.find((task) => task.id === id)!.dependsOn;

container.addEventListener("click", (event) => {
  const button = (event.target as Element).closest<HTMLElement>("button[data-act]");
  if (!button) return;
  const { act: action, path = "", name = "", review, task = "", id = "", by } = button.dataset;
  if (action === "edit") {
    drafts.set(path, { base: editable(path), text: editable(path), conflict: false });
    render();
  } else if (action === "cancel") {
    drafts.delete(path);
    render();
  } else if (action === "save") void save(path);
  else if (action === "overwrite") void save(path, true);
  else if (action === "requestDeletion" || action === "undoDeletion") {
    const request = action === "requestDeletion";
    const version = button.dataset.version!;
    if (request && !confirm(`Request deletion of ${path}?\n\nAn agent will remove the file later. You can undo this request in Docs until then.`)) return;
    void act(() => change(deletionsPath, text => {
      const file = files.get(path);
      if (request && (!file || !canRequestDeletion(file) || file.version !== version)) {
        throw new Error("Page changed. Review it before requesting deletion.");
      }
      return setDeletion(text, path, version, request);
    }), request ? "Deletion requested" : "Deletion request removed");
  } else if (action === "zoom") {
    view.zoom = Math.min(1.6, Math.max(0.4, view.zoom + Number(by)));
    render();
  } else if (action === "flag") {
    const flag = flags.find(value => value === button.dataset.flag);
    const selected = button.getAttribute("aria-pressed") !== "true";
    if (flag) void act(() => editContent(button, text => setFlag(text, name, flag, selected)));
  } else if (action === "rate") {
    const rating = button.dataset.rating ? Number(button.dataset.rating) : undefined;
    void act(() => editContent(button, text => setRating(text, name, rating)), `${name}: ${rating ? rating + "/5" : "rating cleared"}`);
  } else if (action === "review") {
    const verdict = reviews.find((candidate) => candidate === review);
    void act(() => editContent(button, text => setReview(text, name, verdict), true), `${name}: ${verdict ?? "review cleared"}`);
  } else if (action === "skip") {
    view.skipped = [...view.skipped.filter((other) => other !== task), task];
    render();
  } else if (action === "suggest") {
    const chosen = tracker.tasks.find((candidate) => candidate.id === task)!;
    const box = button.closest("form")!.querySelector("textarea")!;
    box.value = section(chosen.body, "Suggested answer").replace(/^A suggestion, not settled\..*\n+/, "");
    box.dispatchEvent(new Event("input", { bubbles: true }));
    box.focus();
  } else if (action === "newIn") {
    view.draft = { ...view.draft, type: "task", epic: id };
    location.hash = "#/new";
  } else if (action === "undepend") {
    void act(() => change(taskPath(task), (text) => setMeta(text, "depends_on", formatList(dependencies(task).filter((other) => other !== id)))));
  }
});

container.addEventListener("input", (event) => {
  const input = event.target as HTMLInputElement | HTMLTextAreaElement;
  const draft = input.dataset.draft ? drafts.get(input.dataset.draft) : undefined;
  if (draft) draft.text = input.value;
  if (input.dataset.new) view.draft = { ...view.draft, [input.dataset.new]: input.value };
  const form = input.closest<HTMLFormElement>("form[data-path]");
  if (form) comments.set(commentKey(form), input.value);
  if (input.type === "search") {
    const key = input.dataset.view as "taskSearch" | "wikiSearch" | "inSearch";
    view[key] = input.value;
    const caret = input.selectionStart;
    render();
    const again = container.querySelector<HTMLInputElement>(`[data-view=${key}]`)!;
    again.focus();
    again.setSelectionRange(caret, caret);
  }
});

container.addEventListener("change", (event) => {
  const input = event.target as HTMLInputElement & HTMLSelectElement;
  const { status, priority, epic, depend, title, view: key, new: field, version: versionOf } = input.dataset;
  // The type and kind decide which fields the new form shows.
  if (field === "type" || field === "kind") render();
  else if (versionOf) void act(() => change(taskPath(versionOf), (text) => setMeta(text, "version", input.value)), `${versionOf} updated`);
  else if (priority) void act(() => change(taskPath(priority), text => setMeta(text, "priority", input.value === "normal" ? "" : input.value)), `${priority} priority saved`);
  else if (status) void act(() => change(taskPath(status), (text) => setMeta(text, "status", input.value)), `${status} updated`);
  else if (epic) void act(() => change(taskPath(epic), (text) => setMeta(text, "epic", input.value)), `${epic} moved`);
  else if (depend && input.value) {
    void act(() => change(taskPath(depend), (text) => setMeta(text, "depends_on", formatList([...dependencies(depend), input.value]))));
  } else if (title && input.value.trim()) void act(() => change(title, (text) => setMeta(text, "title", input.value.trim())), "Title saved");
  else if (key === "hideDone") {
    view.hideDone = input.checked;
    render();
  } else if (key === "taskFilter" || key === "wikiFilter" || key === "wikiOrder" || key === "version" ||
    key === "inKind" || key === "inFilter" || key === "inOrder") {
    view[key] = input.value;
    render();
  }
});

async function createNew(): Promise<void> {
  const { id, path, text } = newDoc(tracker, { ...view.draft, epic: view.draft.epic || tracker.epics[0]?.id || "" });
  await create(path, text);
  const page = view.draft.type === "epic" ? "epic" : "task";
  view.draft = { ...view.draft, title: "", about: "", priority: "normal" };
  location.hash = `#/${page}/${id}`;
}

const responses: Record<Ask, { heading: string; status: Status }> = {
  answer: { heading: "Decision", status: "done" },
  play: { heading: "Findings", status: "done" },
  accept: { heading: "Owner note", status: "done" },
  unblock: { heading: "Owner note", status: "todo" },
};

/** Writes what the owner typed in the queue into the task, which brings up the next card. */
async function respondTo(form: HTMLFormElement, words: string, accepted: boolean): Promise<void> {
  const { path = "", task = "", ask = "answer" } = form.dataset;
  const { heading, status } = responses[ask as Ask];
  const needsWords = ask === "answer" || ask === "unblock" || !accepted;
  if (needsWords && !words.trim()) return say("Write something first, or skip it for now.", true);
  await act(async () => {
    await change(path, (text) => respond(text, heading, words, accepted ? status : "todo"));
    comments.delete(commentKey(form));
  }, `${task} saved`);
}

container.addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.target as HTMLFormElement;
  const data = new FormData(form);
  if (form.dataset.form === "new") void act(createNew);
  else if (form.dataset.form === "queue") {
    const verdict = (event as SubmitEvent).submitter?.getAttribute("value") ?? "yes";
    void respondTo(form, String(data.get("answer")), verdict === "yes");
  } else {
    void act(() => editContent(form, text => text, true), `Comment saved on ${form.dataset.name}`);
  }
});

for (const type of ["pointerover", "focusin"]) {
  container.addEventListener(type, (event) => {
    const svg = container.querySelector<SVGSVGElement>(".graph svg");
    if (svg) trace(svg, (event.target as Element).closest<SVGElement>("[data-node]")?.dataset.node);
  });
}

document.addEventListener("keydown", (event) => {
  const target = event.target as HTMLElement;
  const answering = target.closest<HTMLFormElement>("form[data-form=queue]");
  if (answering && event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
    event.preventDefault();
    answering.requestSubmit(answering.querySelector<HTMLButtonElement>("button[value=yes]"));
  }
  const path = target.dataset?.draft;
  if (path && event.key === "s" && (event.metaKey || event.ctrlKey)) {
    event.preventDefault();
    void save(path);
  }
});

window.addEventListener("hashchange", render);
window.addEventListener("beforeunload", (event) => {
  const unsaved = comments.size > 0 || view.draft.title !== "" || view.draft.about !== "" || [...drafts.values()].some((draft) => draft.text !== draft.base);
  if (unsaved) event.preventDefault();
});

import.meta.hot?.on("tracker:changed", async () => {
  const before = [...files.values()].map((file) => file.version).join();
  await load();
  if (before === [...files.values()].map((file) => file.version).join()) return;
  // A redraw would take the cursor away from someone typing.
  if (document.activeElement?.matches("textarea, input[type=text], input:not([type])")) say("Files changed on disk. The page updates when you save.");
  else render();
});

// Coming back to the tab picks up a branch switched elsewhere.
window.addEventListener("focus", async () => {
  const before = locked;
  await load();
  if (before !== locked) render();
});

void act(load);
