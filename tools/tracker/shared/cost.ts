/**
 * What the work cost. docs/tracker/costs.md lists stretches of time and the tasks worked
 * on in each; the token and dollar figures come from the coding agent's own logs.
 */

export const costsPath = "docs/tracker/costs.md";

export interface Cost {
  tokens: number;
  usd: number;
}

export interface Stretch {
  session?: string;
  from: string;
  /** Empty while the work is still going on. */
  to: string;
  /** Empty for work on no task: planning, questions. */
  tasks: string[];
  /** Missing until `npm run cost` has found logs for the stretch. */
  cost?: Cost;
  /** The same figures for each model. Missing on rows filled in before models were recorded. */
  models?: Record<string, Cost>;
}

/** One reply from a model, as the logs count it. */
export interface Usage {
  session?: string;
  at: string;
  model: string;
  input: number;
  output: number;
  cacheRead: number;
  cacheWrite5m: number;
  cacheWrite1h: number;
}

/** US dollars per million tokens: Standard list prices. Sources and assumptions in costs.md. */
const prices: Record<string, Omit<Usage, "at" | "model" | "session">> = {
  "gpt-6.3-astra": { input: 8, output: 40, cacheRead: 0.4, cacheWrite5m: 0, cacheWrite1h: 0 },
  "claude-fable-5-2": { input: 8, output: 40, cacheRead: 0.2, cacheWrite5m: 10, cacheWrite1h: 16 },
  "claude-opus-5-6": { input: 4, output: 20, cacheRead: 0.2, cacheWrite5m: 5, cacheWrite1h: 8 },
  "claude-sonnet-5-6": { input: 2, output: 10, cacheRead: 0.1, cacheWrite5m: 2.5, cacheWrite1h: 4 },
  "claude-haiku-5-5": { input: 0.1, output: 0.5, cacheRead: 0.01, cacheWrite5m: 0.125, cacheWrite1h: 0.2 },
};

/** Haiku 5.5 charges five times as much for a request whose prompt is longer than this. */
const haikuLongPrompt = 100_000;

export const unknownModel = "Unknown model";

const parts = ["input", "output", "cacheRead", "cacheWrite5m", "cacheWrite1h"] as const;

export function hasPrice(usage: Usage): boolean {
  return Object.hasOwn(prices, usage.model);
}

export function priceOf(usage: Usage): number {
  const price = prices[usage.model];
  if (!price) throw new Error(`No price for ${usage.model}. Add it to tools/tracker/shared/cost.ts`);
  const prompt = usage.input + usage.cacheRead + usage.cacheWrite5m + usage.cacheWrite1h;
  if (usage.model === "gpt-6.3-astra" && prompt > 272_000) {
    return (16 * usage.input + 0.8 * usage.cacheRead + 60 * usage.output) / 1_000_000;
  }
  const tier = usage.model === "claude-haiku-5-5" && prompt > haikuLongPrompt ? 5 : 1;
  return (tier * parts.reduce((sum, part) => sum + usage[part] * price[part], 0)) / 1_000_000;
}

const row = /^\| *(\d{4}-\d\d-\d\dT[\d:]+Z) *\| *(\d{4}-\d\d-\d\dT[\d:]+Z)? *\|([^|]*)\|([^|]*)\|([^|]*)\|(?:([^|]*)\|)?(?:([^|]*)\|)?$/;

/** The Models column: `model tokens usd`, one group per model, separated by semicolons. */
function parseModels(cell: string): Record<string, Cost> {
  return Object.fromEntries(
    cell.split(";").flatMap((group) => {
      const [model, tokens, usd] = group.trim().split(/ +/);
      return model && tokens && usd ? [[model, { tokens: Number(tokens), usd: Number(usd) }]] : [];
    }),
  );
}

function formatModels(usages: readonly Usage[]): string {
  return [...new Set(usages.map(({ model }) => model))]
    .sort()
    .map((model) => {
      const { tokens, usd } = figures(usages.filter((usage) => usage.model === model));
      return `${model} ${tokens} ${usd.toFixed(4)}`;
    })
    .join("; ");
}

function figures(usages: readonly Usage[]): Cost {
  return {
    tokens: usages.reduce((sum, usage) => sum + parts.reduce((all, part) => all + usage[part], 0), 0),
    usd: usages.reduce((sum, usage) => sum + priceOf(usage), 0),
  };
}

function parseRow(line: string): Stretch | undefined {
  const match = row.exec(line.trim());
  if (!match) return undefined;
  const [, from = "", to = "", tasks = "", tokens = "", usd = "", cell = "", session = ""] = match;
  const models = parseModels(cell);
  return {
    from,
    to,
    ...(session.trim() && { session: session.trim() }),
    tasks: tasks.match(/\b[TDP]\d+\b/g) ?? [],
    ...(tokens.trim() && usd.trim() ? { cost: { tokens: Number(tokens), usd: Number(usd) } } : {}),
    ...(Object.keys(models).length ? { models } : {}),
  };
}

export function parseCosts(text: string): Stretch[] {
  return text.split("\n").flatMap((line) => parseRow(line) ?? []);
}

/**
 * Writes the figures into the table. A stretch the logs know nothing about keeps what
 * it had, so numbers survive on a machine without the logs.
 */
export function fillCosts(text: string, usages: readonly Usage[]): string {
  const lines = text.split("\n");
  const windows = lines.flatMap((line, index) => {
    const stretch = parseRow(line);
    if (!stretch) return [];
    return [{ stretch, index, from: Date.parse(stretch.from), to: stretch.to ? Date.parse(stretch.to) : Infinity,
      replies: [] as Usage[] }];
  });
  // An explicit session wins over a legacy time-only row. Within either group
  // a newer start supersedes an earlier interval that was left open.
  windows.sort((a, b) => Number(!!b.stretch.session) - Number(!!a.stretch.session) || b.from - a.from);
  for (const usage of usages) {
    const at = Date.parse(usage.at);
    const owner = windows.find(({ stretch, from, to }) =>
      from <= at && at < to && (!stretch.session || stretch.session === usage.session));
    owner?.replies.push(usage);
  }
  for (const { stretch, index, replies } of windows) {
    if (!replies.length) continue;
    const prefix = `| ${stretch.from} | ${stretch.to} | ${stretch.tasks.join(" ") || "-"} |`;
    const tag = stretch.session ? ` ${stretch.session} |` : "";
    if (!replies.every(hasPrice)) {
      lines[index] = prefix + "  |  |" + (tag ? "  |" + tag : "");
      continue;
    }
    const { tokens, usd } = figures(replies);
    lines[index] = `${prefix} ${tokens} | ${usd.toFixed(4)} | ${formatModels(replies)} |${tag}`;
  }
  return lines.join("\n");
}

const add = (a: Cost, b: Cost, share = 1): Cost => ({ tokens: a.tokens + b.tokens * share, usd: a.usd + b.usd * share });

/** A stretch on several tasks is split evenly between them. */
export function costByTask(stretches: readonly Stretch[]): Map<string, Cost> {
  const found = new Map<string, Cost>();
  for (const { tasks, cost } of stretches) {
    if (!cost) continue;
    for (const id of tasks) found.set(id, add(found.get(id) ?? { tokens: 0, usd: 0 }, cost, 1 / tasks.length));
  }
  return found;
}

/** The sum over some tasks, or nothing when none of them has a figure. */
export function sumCosts(costs: readonly (Cost | undefined)[]): Cost | undefined {
  const known = costs.filter((cost) => cost !== undefined);
  return known.length ? known.reduce((sum, cost) => add(sum, cost), { tokens: 0, usd: 0 }) : undefined;
}

export const providerOf = (model: string): string =>
  model.startsWith("claude-") ? "Anthropic" : model.startsWith("gpt-") ? "OpenAI" : unknownModel;
