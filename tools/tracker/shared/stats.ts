/** The figures behind the tracker's cost dashboard. */
import { costByTask, providerOf, sumCosts, unknownModel, type Cost, type Stretch } from "./cost.ts";
import type { Task } from "./task.ts";

export interface Group extends Cost {
  /** What the group is: an epic id, a model name, a day. */
  key: string;
}

const none: Cost = { tokens: 0, usd: 0 };

/** Adds up entries that share a key, dearest first. */
function groups(entries: readonly (readonly [string, Cost])[]): Group[] {
  const found = new Map<string, Cost>();
  for (const [key, cost] of entries) found.set(key, sumCosts([found.get(key), cost])!);
  return [...found]
    .map(([key, cost]) => ({ key, ...cost }))
    .sort((a, b) => b.usd - a.usd || a.key.localeCompare(b.key, "en", { numeric: true }));
}

function median(sorted: readonly number[]): number {
  const middle = Math.floor(sorted.length / 2);
  if (!sorted.length) return 0;
  return sorted.length % 2 ? sorted[middle]! : (sorted[middle - 1]! + sorted[middle]!) / 2;
}

/** `noTask` is the key for work on no task. A task id with no file keeps its own key. */
export const noTask = "-";

export function costStats(stretches: readonly Stretch[], tasks: readonly Task[]) {
  const priced = stretches.filter((stretch) => stretch.cost);
  const total = sumCosts(priced.map((stretch) => stretch.cost)) ?? none;
  const byId = new Map(tasks.map((task) => [task.id, task]));
  const topTasks = groups([...costByTask(priced)]);
  const onTasks = sumCosts(topTasks) ?? none;
  const offTask = priced.filter((stretch) => stretch.tasks.length === 0);
  const taskGroups = (keyOf: (task: Task) => string) => [
    ...topTasks.map((entry) => {
      const task = byId.get(entry.key);
      return [task ? keyOf(task) : "", entry] as const;
    }),
    ...offTask.map((stretch) => [noTask, stretch.cost!] as const),
  ];
  const models = priced.flatMap((stretch): (readonly [string, Cost])[] =>
    stretch.models ? Object.entries(stretch.models) : [[unknownModel, stretch.cost!] as const],
  );
  return {
    total,
    onTasks,
    offTasks: sumCosts(offTask.map((stretch) => stretch.cost)) ?? none,
    taskCount: topTasks.length,
    average: topTasks.length ? onTasks.usd / topTasks.length : 0,
    median: median(topTasks.map(({ usd }) => usd).sort((a, b) => a - b)),
    /** Rows with no figure, which every total leaves out. */
    unpriced: stretches.length - priced.length,
    topTasks,
    byEpic: groups(taskGroups((task) => task.epic)),
    byVersion: groups(taskGroups((task) => task.version)),
    byKind: groups(taskGroups((task) => task.kind)),
    byModel: groups(models),
    byProvider: groups(models.map(([model, cost]) => [providerOf(model), cost] as const)),
    byDay: groups(priced.map((stretch) => [stretch.from.slice(0, 10), stretch.cost!] as const))
      .sort((a, b) => a.key.localeCompare(b.key)),
  };
}
