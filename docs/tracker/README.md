# Tracker

The versions, epics and tasks of the game. Each task file holds the current spec, so read the file, not a copy of it.

Run `npm run tracker` and open the address it prints. **My queue** shows each question, suggestion and answer box together. Answer any card directly. A shared decision appears once and lists the tasks it unblocks. Keep builds that only await a decision on `todo` with that dependency. Use `blocked` for a separate obstacle and put the complete question under `## Needs from you`. The page also shows progress, the dependency graph, the task list, what the work cost, these docs and the content wiki, and writes your edits straight to the files. **+ New** adds a task or an epic.

## Your edits and branches

The page saves only while the folder is on `main`, so an edit can't land on another branch. Every save is also kept in a private git ref that no branch, checkout or reset touches. It isn't pushed.

```bash
git log -p refs/tracker/history -- docs/tracker/tasks/T42-rest-stops.md   # what changed
git show <commit>:docs/tracker/tasks/T42-rest-stops.md                    # an older version
```

Edits are only on your machine until you commit them. Agents working in another checkout or in the cloud see what has been pushed.

## Pictures

A task or a doc can show a picture: `![What it shows](../../design/pictures/sample.png)`, with the path from the file that links it. Keep pictures under `docs/`, as `png`, `jpg`, `gif` or `webp`. Click one to open it at full size. The page doesn't upload them.

## Files

- `costs.md`: the tokens and dollars each task took, marked "est" on the page. See [its own notes](costs.md).
- `versions/`: one file per release, with `id`, `title` and the scope it has to reach.
- `epics/`: one file per epic, with `id` and `title`.
- `tasks/`: one file per task.

```markdown
---
id: T19
title: Battle state and fixed-step engine
epic: E3
kind: build
status: todo
depends_on: [T08, D09]
version: alpha
---

## Goal
## Requirements
## Done when
## Progress log
```

| Field | Values |
| --- | --- |
| `id` | `T` for building, `D` for a decision, `P` for a playtest, then a number. Never reused. |
| `kind` | `build`, `decision` (the owner answers) or `playtest` (the owner plays) |
| `status` | `todo`, `in_progress`, `in_review` (waiting on the owner), `blocked` or `done` |
| `depends_on` | Ids of tasks that must be done first |
| `version` | The id of a file in `versions/`. Left out when the task belongs to none yet. |

Set **Priority** on a new task, in the task list or on an open task’s page (T247). The optional frontmatter field accepts `priority: high`, `normal` or `low`. Selecting Normal removes the field. Closing a task hides the control and reopening restores the saved choice.

Ready to build and the work-on-ready skill rank eligible builds High first, then Normal, then Low, with lower task IDs first for ties. The task list ranks within each epic. Priority never bypasses dependencies or makes owner work eligible.

The page shows a `todo` task as Ready when everything it depends on is done, and as Waiting otherwise.

`npm test` fails on an unknown id, a repeated id, a loop of dependencies or a value not listed above.

The rules for agents are in [AGENTS.md](../../AGENTS.md#tracking-progress).

## Game art in the wiki

Select a thumbnail to enlarge it. Press Escape or Close to return to the same entry. The wiki draws images from the game code when it loads. Reload after an art change. No export or gallery regeneration is needed. Entries without matching art keep their text and review controls.

## Rating content

Use Quality on each wiki card. A 1 suggests replacement, 2 needs rework, 3 is useful, 4 is strong and 5 stands out. Clear removes the score. Approvals and comments are independent. Filter for Unrated or Rated 1–2 and sort by score within a catalogue. Unrated entries come last when sorting by quality.

For each pass, compare alternatives serving a similar role. Note why the weakest choice loses, propose a replacement and compare both before rejecting one. Keep unusual builds represented. Revisit scores after playtesting. A low score alone never removes content.

Use the **Review batches** links in the wiki to score one round across catalogues. Add the same numeric field, for example `- Batch: 02`, to every new proposal in the next round. Keep its original batch when editing an entry so its history stays together. Generate no art until the owner confirms the proposal.

## Review cards

Start each task awaiting owner review with a `## Review brief` before the goal. Summarize the proposal or shipped behavior, specific trade-offs, what remains unverified, and every open question with a recommendation. State what accepting the task means. Link to the full design or rating batch as optional detail. Never ask again for a settled decision.

For visible implementations, embed current in-game screenshots in the brief using the Pictures format. Show the states needed for comparison, label any staged setup and say how to check motion or interaction. Inspect the rendered card and confirm images load in My queue. Keep unapproved content proposals text-only.
