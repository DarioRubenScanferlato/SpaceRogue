import { costByTask, sumCosts, type Cost } from "../shared/cost";
import { shownStatus, type Ask, type Shown, type Task } from "../shared/task";
import { escape } from "./html";
import { drafts, editable, tracker } from "./store";

export const shown: Record<Shown, { label: string; icon: string }> = {
  done: { label: "Done", icon: "✓" },
  in_progress: { label: "In progress", icon: "◐" },
  in_review: { label: "In review", icon: "◑" },
  blocked: { label: "Blocked", icon: "✕" },
  ready: { label: "Ready", icon: "▶" },
  waiting: { label: "Waiting", icon: "○" },
};

/** What the owner is asked to do, in words that say whether the game needs to be run. */
export const askNames: Record<Ask, string> = {
  answer: "Clarify requirements",
  play: "Review the app",
  accept: "Check finished work",
  unblock: "Clarify: it's stuck",
};

export function badge(task: Task): string {
  const state = shownStatus(tracker.tasks, task);
  // A decision or playtest that can start is waiting on the owner, not on an agent.
  const label = state === "ready" && task.kind !== "build" ? "Your turn" : shown[state].label;
  return `<span class="badge s-${state}"><i>${shown[state].icon}</i>${label}</span>`;
}

export function kindTag({ kind, status }: Task): string {
  const ask: Ask | undefined =
    status === "done" ? undefined
    : status === "blocked" ? "unblock"
    : status === "in_review" ? "accept"
    : kind === "decision" ? "answer"
    : kind === "playtest" ? "play"
    : undefined;
  return ask ? `<span class="tag yours">${askNames[ask]}</span>` : "";
}

/** Every figure is a share of a session at list prices, so each is marked as an estimate. */
export const tokenCount = (tokens: number) =>
  new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }).format(tokens);

export const dollars = (usd: number) => (usd > 0 && usd < 0.005 ? "<$0.01" : `$${usd.toFixed(2)}`);

/** A bar whose length is this amount's share of the largest one beside it. */
export const costBar = (usd: number, largest: number) =>
  `<span class="bar" aria-hidden="true"><span style="width:${largest ? (100 * usd) / largest : 0}%"></span></span>`;

export function money({ tokens, usd }: Cost): string {
  return `<span class="cost" title="Estimated from this machine's logs at API list prices">${tokenCount(tokens)} tokens · ${escape(dollars(usd))}<sup>est</sup></span>`;
}

export const costOf = (task: Task) => costByTask(tracker.stretches).get(task.id);

/** What a group of tasks cost, or nothing when none has a figure. */
export function spent(tasks: readonly Task[]): string {
  const costs = costByTask(tracker.stretches);
  const total = sumCosts(tasks.map((task) => costs.get(task.id)));
  return total ? ` <span class="muted">· spent</span> ${money(total)}` : "";
}

export const taskLink = (task: Task) =>
  `<a href="#/task/${task.id}"><b>${escape(task.id)}</b> ${escape(task.title)}</a>`;

export function taskItems(tasks: readonly Task[], empty: string): string {
  if (tasks.length === 0) return `<p class="muted">${empty}</p>`;
  return `<ul class="rows">${tasks.map((task) => `<li>${taskLink(task)} ${kindTag(task)} ${task.status !== "done" && task.priority !== "normal" ? `<span class="tag">${task.priority} priority</span>` : ""} ${badge(task)}</li>`).join("")}</ul>`;
}

/** Done, then in progress or review, then the rest. The numbers beside it say the same. */
export function meter(tasks: readonly Task[]): string {
  const done = tasks.filter(({ status }) => status === "done").length;
  const active = tasks.filter(({ status }) => status === "in_progress" || status === "in_review").length;
  const width = (count: number) => `${tasks.length ? (100 * count) / tasks.length : 0}%`;
  return `<span class="meter" title="${done} done, ${active} in progress or review, ${tasks.length - done - active} not started">
    <span class="m-done" style="width:${width(done)}"></span><span class="m-active" style="width:${width(active)}"></span>
  </span> <span class="count">${done} of ${tasks.length} done</span>`;
}

/** The text of a file or spec, with an editor that keeps unsaved work while you look elsewhere. */
export function editor(path: string, rendered: string, actions = ""): string {
  const draft = drafts.get(path);
  if (!draft) {
    return `<div class="toolbar"><button data-act="edit" data-path="${path}">Edit</button>
      <span class="muted">${path}</span>${actions}</div><article class="markdown">${rendered}</article>`;
  }
  const conflict = draft.conflict
    ? `<div class="warning"><b>This changed on disk while you were editing.</b> Your text is below, and the
        version on disk is under it. <button data-act="overwrite" data-path="${path}">Save mine over it</button>
        <details><summary>Version on disk</summary><pre>${escape(editable(path))}</pre></details></div>`
    : "";
  return `${conflict}<textarea data-draft="${path}" spellcheck="true">${escape(draft.text)}</textarea>
    <div class="toolbar"><button class="primary" data-act="save" data-path="${path}">Save</button>
    <button data-act="cancel" data-path="${path}">Discard changes</button>
    <span class="muted">${path} · ⌘S saves</span></div>`;
}
