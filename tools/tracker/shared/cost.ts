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
  from: string;
  /** Empty while the work is still going on. */
  to: string;
  /** Empty for work on no task: planning, questions. */
  tasks: string[];
  /** Missing until `npm run cost` has found logs for the stretch. */
  cost?: Cost;
}

/** One reply from a model, as the logs count it. */
export interface Usage {
  at: string;
  model: string;
  input: number;
  output: number;
  cacheRead: number;
  cacheWrite5m: number;
  cacheWrite1h: number;
}

/** US dollars per million tokens: Standard list prices. Sources and assumptions in costs.md. */
const prices: Record<string, Omit<Usage, "at" | "model">> = {
  "gpt-6.3-astra": { input: 8, output: 40, cacheRead: 0.4, cacheWrite5m: 0, cacheWrite1h: 0 },
  "claude-fable-5-2": { input: 8, output: 40, cacheRead: 0.2, cacheWrite5m: 10, cacheWrite1h: 16 },
  "claude-opus-5-6": { input: 4, output: 20, cacheRead: 0.2, cacheWrite5m: 5, cacheWrite1h: 8 },
  "claude-sonnet-5-6": { input: 2, output: 10, cacheRead: 0.1, cacheWrite5m: 2.5, cacheWrite1h: 4 },
  "claude-haiku-5-5": { input: 0.1, output: 0.5, cacheRead: 0.01, cacheWrite5m: 0.125, cacheWrite1h: 0.2 },
};

/** Haiku 5.5 charges five times as much for a request whose prompt is longer than this. */
const haikuLongPrompt = 100_000;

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

const row = /^\| *(\d{4}-\d\d-\d\dT[\d:]+Z) *\| *(\d{4}-\d\d-\d\dT[\d:]+Z)? *\|([^|]*)\|([^|]*)\|([^|]*)\|$/;

function parseRow(line: string): Stretch | undefined {
  const match = row.exec(line.trim());
  if (!match) return undefined;
  const [, from = "", to = "", tasks = "", tokens = "", usd = ""] = match;
  return {
    from,
    to,
    tasks: tasks.match(/\b[TDP]\d+\b/g) ?? [],
    ...(tokens.trim() && usd.trim() ? { cost: { tokens: Number(tokens), usd: Number(usd) } } : {}),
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
  return text
    .split("\n")
    .map((line) => {
      const stretch = parseRow(line);
      if (!stretch) return line;
      const from = Date.parse(stretch.from);
      const to = stretch.to ? Date.parse(stretch.to) : Infinity;
      const inside = usages.filter(({ at }) => Date.parse(at) >= from && Date.parse(at) < to);
      if (inside.length === 0) return line;
      if (!inside.every(hasPrice)) return `| ${stretch.from} | ${stretch.to} | ${stretch.tasks.join(" ") || "-"} |  |  |`;
      const tokens = inside.reduce((sum, usage) => sum + parts.reduce((all, part) => all + usage[part], 0), 0);
      const usd = inside.reduce((sum, usage) => sum + priceOf(usage), 0);
      return `| ${stretch.from} | ${stretch.to} | ${stretch.tasks.join(" ") || "-"} | ${tokens} | ${usd.toFixed(4)} |`;
    })
    .join("\n");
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
