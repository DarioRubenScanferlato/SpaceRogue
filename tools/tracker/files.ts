/** The only file access the page has: markdown under docs/ and AGENTS.md, and pictures under docs/ to look at. */
import { createHash } from "node:crypto";
import { mkdir, readdir, readFile, rename, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { lockReason, snapshot } from "./git.ts";
import type { SourceFile } from "./shared/task";
import { picturePath, scoreRejections } from "./shared/wiki.ts";

export function isAllowed(path: string): boolean {
  return path === "AGENTS.md" || /^docs\/(?:[\w-]+\/)*[\w-]+\.md$/.test(path);
}

function describe(path: string, text: string): SourceFile {
  const version = createHash("sha256").update(text).digest("hex").slice(0, 16);
  return { path, text, version, readOnly: /^<!-- Generated from /m.test(text) };
}

async function read(root: string, path: string): Promise<SourceFile | undefined> {
  try {
    return describe(path, await readFile(join(root, path), "utf8"));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return undefined;
    throw error;
  }
}

export async function readPicture(root: string, path: string): Promise<{ type: string; bytes: Buffer } | undefined> {
  const extension = picturePath.exec(path)?.[1];
  if (!extension) return undefined;
  try {
    return { type: `image/${extension === "jpg" ? "jpeg" : extension}`, bytes: await readFile(join(root, path)) };
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return undefined;
    throw error;
  }
}

export async function listFiles(root: string): Promise<SourceFile[]> {
  const under = await readdir(join(root, "docs"), { recursive: true });
  const paths = ["AGENTS.md", ...under.map((name) => `docs/${name.replaceAll("\\", "/")}`)].filter(isAllowed).sort();
  const files = await Promise.all(paths.map((path) => read(root, path)));
  return files.filter((file) => file !== undefined);
}

export type WriteResult =
  | { ok: true; file: SourceFile }
  | { ok: false; status: 403 | 409 | 423; error: string };

// Keep the version check and rename together when two tracker tabs save at once.
let writes = Promise.resolve();

/** `baseVersion` is the version being replaced, or null to create a new file. */
export function saveFile(root: string, path: string, text: string, baseVersion: string | null): Promise<WriteResult> {
  const result = writes.then(() => writeVersion(root, path, text, baseVersion));
  writes = result.then(() => undefined, () => undefined);
  return result;
}

async function writeVersion(
  root: string,
  path: string,
  text: string,
  baseVersion: string | null,
): Promise<WriteResult> {
  if (!isAllowed(path)) return { ok: false, status: 403, error: `${path} can't be edited here` };
  const locked = await lockReason(root);
  if (locked) return { ok: false, status: 423, error: locked };
  const current = await read(root, path);
  if (current?.readOnly) return { ok: false, status: 403, error: `${path} is generated. Edit its source instead` };
  if ((current?.version ?? null) !== baseVersion) {
    return { ok: false, status: 409, error: `${path} changed on disk` };
  }
  // What is about to be replaced may be an edit made by hand, so it is kept too.
  await snapshot(root, `before saving ${path}`);
  const target = join(root, path);
  if (path.startsWith("docs/content/")) text = scoreRejections(text);
  await mkdir(dirname(target), { recursive: true });
  // Written beside the target and renamed, so an agent never reads half a file.
  const temporary = `${target}.tmp`;
  await writeFile(temporary, text);
  await rename(temporary, target);
  await snapshot(root, `saved ${path}`);
  return { ok: true, file: describe(path, text) };
}
