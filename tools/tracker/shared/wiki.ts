/**
 * Reads and writes the proposal format of docs/content/README.md: a `###` heading with a
 * `- Status:` field, an optional `- Review:` field and an `> **Owner comment:**` block.
 */

/** The pictures the page shows. No SVG: opened on its own it could run a script. */
export const picturePath = /^docs\/(?:[\w-]+\/)*[\w-]+\.(png|jpg|gif|webp)$/;

export const reviews = ["Approved", "Rejected"] as const;
export type Review = (typeof reviews)[number];

export const flags = ["Uninteresting", "Overpowered", "Underpowered", "Interesting but rework"] as const;
export type Flag = (typeof flags)[number];

export interface Entry {
  name: string;
  slug: string;
  section: string;
  status: string;
  review: Review | undefined;
  rating?: number;
  flags: Flag[];
  history: string;
  revision: number;
  batch?: string;
  comment: string;
  type: string;
  tier: string;
  cost: string;
  /** The entry's markdown without its heading, status, review and comment. */
  body: string;
}

const commentStart = "> **Owner comment:**";
const noComment = "_none yet_";

export function slugOf(heading: string): string {
  return heading
    .toLowerCase()
    .replace(/[^a-z0-9 -]/g, "")
    .trim()
    .replace(/ /g, "-");
}

interface Span {
  name: string;
  section: string;
  /** Lines of the entry, heading included. `end` is one past the last. */
  start: number;
  end: number;
}

function spans(lines: readonly string[]): Span[] {
  const found: Span[] = [];
  let open: Span | undefined;
  let section = "";
  let fenced = false;
  lines.forEach((line, index) => {
    if (line.startsWith("```")) fenced = !fenced;
    if (fenced) return;
    const heading = /^(##|###) (.*)$/.exec(line);
    if (!heading) return;
    if (open) open.end = index;
    open = undefined;
    if (heading[1] === "##") section = heading[2]!.trim();
    else {
      open = { name: heading[2]!.trim(), section, start: index, end: lines.length };
      found.push(open);
    }
  });
  return found;
}

function field(lines: readonly string[], key: string): string {
  const prefix = `- ${key}:`;
  return lines.find((line) => line.startsWith(prefix))?.slice(prefix.length).trim() ?? "";
}

/** The comment block inside an entry's lines, as [first line, one past the last]. */
function commentSpan(lines: readonly string[]): [number, number] | undefined {
  const start = lines.findIndex((line) => line.startsWith(commentStart));
  if (start < 0) return undefined;
  let end = start + 1;
  while (lines[end]?.startsWith(">")) end++;
  return [start, end];
}

function flagsOf(own: string[]): Flag[] {
  const selected = field(own, "Flags").split(",").map(value => value.trim());
  return flags.filter(flag => selected.includes(flag));
}

function historyStart(lines: string[]): number {
  const index = lines.findIndex(line => line.startsWith("#### Before revision "));
  return index < 0 ? lines.length : index;
}

export function parseEntries(markdown: string): Entry[] {
  const lines = markdown.split("\n");
  return spans(lines).flatMap(({ name, section, start, end }) => {
    const own = lines.slice(start + 1, end);
    const history = own.splice(historyStart(own)).join("\n").trim();
    const status = field(own, "Status");
    if (!status) return [];
    const span = commentSpan(own);
    const comment = span
      ? own
          .slice(...span)
          .map((line, index) => (index === 0 ? line.slice(commentStart.length) : line.slice(1)).replace(/^ /, ""))
          .join("\n")
          .trim()
      : "";
    const review = field(own, "Review");
    const rating = field(own, "Rating");
    const batch = field(own, "Batch");
    const body = own
      .filter((_, index) => !(span && index >= span[0] && index < span[1]))
      .filter((line) => !/^- (Status|Review|Rating|Prior rating|Flags):/.test(line))
      .join("\n")
      .trim();
    return [
      {
        name,
        slug: slugOf(name),
        section,
        status,
        batch: /^\d+$/.test(batch) ? batch : undefined,
        flags: flagsOf(own),
        history,
        revision: history.match(/^#### Before revision /gm)?.length ?? 0,
        rating: review === "Rejected" ? 1 : /^[1-5]$/.test(rating) ? Number(rating) : undefined,
        review: reviews.find((candidate) => candidate === review),
        comment: comment === noComment ? "" : comment,
        type: field(own, "Type"),
        tier: field(own, "Tier"),
        cost: field(own, "Cost"),
        body,
      },
    ];
  });
}

/** Rewrites the lines of one entry and leaves every other line of the file as it was. */
function editEntry(markdown: string, name: string, edit: (own: string[]) => string[]): string {
  const lines = markdown.split("\n");
  const span = spans(lines).find((candidate) => candidate.name === name);
  if (!span) throw new Error(`No entry called ${name}`);
  const own = lines.slice(span.start, span.end);
  const history = own.splice(historyStart(own));
  lines.splice(span.start, span.end - span.start, ...edit(own), ...history);
  return lines.join("\n");
}

/** Takes an entry out, leaving the file as it was before the entry was appended. */
export function removeEntry(markdown: string, name: string): string {
  const lines = markdown.split("\n");
  const span = spans(lines).find((candidate) => candidate.name === name);
  if (!span) return markdown;
  lines.splice(span.start, span.end - span.start);
  return `${lines.join("\n").trimEnd()}\n`;
}

export function setReview(markdown: string, name: string, review: Review | undefined): string {
  return editEntry(markdown, name, (own) => {
    const rejected = field(own, "Review") === "Rejected";
    const kept = own.filter(line => !line.startsWith("- Review:"));
    const status = kept.findIndex((line) => line.startsWith("- Status:"));
    if (status < 0) throw new Error(`${name} has no status`);
    if (review === "Rejected" || rejected) {
      const prior = field(own, "Prior rating") || (rejected && field(own, "Rating") === "1" ? "" : field(own, "Rating"));
      const rest = kept.filter(line => !/^- (Rating|Prior rating):/.test(line));
      const fields = review ? [`- Review: ${review}`] : [];
      if (review === "Rejected") fields.push("- Rating: 1");
      if (prior) fields.push(`- ${review === "Rejected" ? "Prior rating" : "Rating"}: ${prior}`);
      rest.splice(status + 1, 0, ...fields);
      return rest;
    }
    if (review) kept.splice(status + 1, 0, `- Review: ${review}`);
    return kept;
  });
}

export function setRating(markdown: string, name: string, rating?: number): string {
  if (rating !== undefined && (!Number.isInteger(rating) || rating < 1 || rating > 5)) {
    throw new Error("Choose a rating from 1 to 5");
  }
  return editEntry(markdown, name, own => {
    if (field(own, "Review") === "Rejected" && rating !== 1) throw new Error("Rejected entries score 1");
    const kept = own.filter(line => !line.startsWith("- Rating:"));
    const status = kept.findIndex(line => line.startsWith("- Status:"));
    if (status < 0) throw new Error(`${name} has no status`);
    const review = kept.findIndex(line => line.startsWith("- Review:"));
    if (rating !== undefined) kept.splice(Math.max(status, review) + 1, 0, `- Rating: ${rating}`);
    return kept;
  });
}

export function setComment(markdown: string, name: string, comment: string): string {
  const [first = noComment, ...rest] = (comment.trim() || noComment).split("\n");
  const block = [`${commentStart} ${first}`, ...rest.map((line) => (line ? `> ${line}` : ">"))];
  return editEntry(markdown, name, (own) => {
    const span = commentSpan(own);
    if (span) own.splice(span[0], span[1] - span[0], ...block);
    else {
      let end = own.length;
      while (end > 0 && own[end - 1] === "") end--;
      own.splice(end, 0, "", ...block);
    }
    return own;
  });
}

export function setFlag(markdown: string, name: string, flag: Flag, selected: boolean): string {
  return editEntry(markdown, name, own => {
    const current = flagsOf(own);
    const next = flags.filter(value => value === flag ? selected : current.includes(value));
    const kept = own.filter(line => !line.startsWith("- Flags:"));
    const at = kept.findLastIndex(line => /^- (Status|Review|Rating|Prior rating):/.test(line));
    if (at < 0) throw new Error(`${name} has no status`);
    if (next.length) kept.splice(at + 1, 0, `- Flags: ${next.join(", ")}`);
    return kept;
  });
}

/** Keep previous versions quoted so they can never be mistaken for live fields. */
export function reviseEntry(markdown: string, name: string, body: string, task: string): string {
  const entry = parseEntries(markdown).find(candidate => candidate.name === name);
  if (!entry || !body.trim() || body.trim() === entry.body) throw new Error("Supply a changed proposal");
  if (/^(?:#{1,4} |- (Status|Review|Rating|Prior rating|Flags):|> \*\*Owner comment:)/m.test(body)) {
    throw new Error("Supply only proposal fields");
  }
  return editEntry(markdown, name, own => {
    const before = own.slice(1).join("\n").trim().split("\n").map(line => line ? "> " + line : ">");
    return [own[0]!, "", `- Status: ${entry.status}`, body.trim(), "", `${commentStart} ${noComment}`, "",
      `#### Before revision ${task}`, "", ...before, "", ...(entry.history ? [""] : [])];
  });
}

/** Also enforce the rejection score when saving a catalogue in the text editor. */
export function scoreRejections(markdown: string): string {
  const lines = markdown.split("\n");
  for (const { name, start, end } of spans(lines)) {
    const own = lines.slice(start + 1, end);
    if (field(own, "Status") && field(own, "Review") === "Rejected" && field(own, "Rating") !== "1") {
      markdown = setReview(markdown, name, "Rejected");
    }
  }
  return markdown;
}
