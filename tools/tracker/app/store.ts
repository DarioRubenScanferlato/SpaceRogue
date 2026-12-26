/** The files as last read, unsaved drafts, and saving. */
import { parseDoc, readTracker, setBody, type SourceFile, type Tracker } from "../shared/task";

export let files = new Map<string, SourceFile>();
export let tracker: Tracker = { versions: [], epics: [], tasks: [], stretches: [], problems: [] };

/** Text being edited. `base` is what it started from, to notice a change on disk. */
export interface Draft {
  base: string;
  text: string;
  conflict: boolean;
}
export const drafts = new Map<string, Draft>();

/** Why nothing can be saved, such as the folder being on another branch. */
export let locked: string | undefined;

export async function load(): Promise<void> {
  const response = await fetch("/api/files");
  if (!response.ok) throw new Error(`Couldn't read the files (${response.status})`);
  const answer = (await response.json()) as { files: SourceFile[]; locked?: string };
  locked = answer.locked;
  files = new Map(answer.files.map((file) => [file.path, file]));
  tracker = readTracker([...files.values()]);
}

async function put(path: string, text: string, baseVersion: string | null): Promise<number> {
  const response = await fetch("/api/files", {
    method: "PUT",
    headers: { "content-type": "application/json", "x-tracker": "1" },
    body: JSON.stringify({ path, text, baseVersion }),
  });
  if (!response.ok && response.status !== 409) {
    throw new Error(((await response.json()) as { error: string }).error);
  }
  return response.status;
}

/**
 * A small change, such as a status or a review, made to the newest copy of the file.
 * If the file changes under it, the change is made again on the new text.
 */
export async function change(path: string, edit: (text: string) => string): Promise<void> {
  for (let attempt = 0; attempt < 3; attempt++) {
    await load();
    const file = files.get(path);
    if (!file) throw new Error(`${path} no longer exists`);
    if ((await put(path, edit(file.text), file.version)) !== 409) return load();
  }
  throw new Error(`${path} keeps changing. Try again in a moment`);
}

export async function create(path: string, text: string): Promise<void> {
  if ((await put(path, text, null)) === 409) throw new Error(`${path} already exists`);
  await load();
}

/** Task, epic and version drafts hold only the spec, so a status change by an agent isn't a conflict. */
const editsSpec = (path: string) => /^docs\/tracker\/(tasks|epics|versions)\//.test(path);

export function editable(path: string): string {
  const text = files.get(path)?.text ?? "";
  return editsSpec(path) ? parseDoc(text).body : text;
}

/** Returns false, and marks the draft, when someone else changed the same text meanwhile. */
export async function saveDraft(path: string, overwrite = false): Promise<boolean> {
  const draft = drafts.get(path);
  if (!draft) return true;
  await load();
  const file = files.get(path);
  if (!file || (!overwrite && editable(path) !== draft.base)) {
    draft.conflict = true;
    return false;
  }
  const text = editsSpec(path) ? setBody(file.text, draft.text) : `${draft.text.replace(/\n+$/, "")}\n`;
  if ((await put(path, text, file.version)) === 409) {
    draft.conflict = true;
    return false;
  }
  drafts.delete(path);
  await load();
  return true;
}
