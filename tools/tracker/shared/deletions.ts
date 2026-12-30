import { section, setSection, type SourceFile } from "./task.ts";

export const deletionsPath = "docs/tracker/deletions.md";
const heading = "Pending deletion";
const pagePath = /^docs\/(?:design|content)\/(?:[\w-]+\/)*(?!README\.md$)[\w-]+\.md$/;

export function canRequestDeletion(file: SourceFile): boolean {
  return !file.readOnly && pagePath.test(file.path);
}

export function deletionRequests(text: string): Map<string, string> {
  const requests = new Map<string, string>();
  for (const line of section(text, heading).split("\n")) {
    const match = /^- `([^`]+)` at `([a-f0-9]{16})`$/.exec(line);
    if (match && pagePath.test(match[1]!)) requests.set(match[1]!, match[2]!);
  }
  return requests;
}

export function setDeletion(text: string, path: string, version: string, request: boolean): string {
  const pending = section(text, heading);
  const existing = deletionRequests(text).get(path);
  if (existing && existing !== version) throw new Error("The request changed. Reload the page and try again.");
  if (request === !!existing) return text;
  const entry = `- \`${path}\` at \`${version}\``;
  const next = request ? `${pending}\n${entry}` : pending.split("\n").filter(line => line !== entry).join("\n");
  return setSection(text, heading, next) + "\n";
}

export const reviewText = (text: string) => setSection(text, heading, "");
