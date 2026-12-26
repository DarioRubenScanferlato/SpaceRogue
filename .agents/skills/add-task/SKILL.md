---
name: add-task
description: Create one or more SpaceRogue tracker tasks when asked to add, open or log work, decisions or playtests, including add_task. Skip for brainstorming, status questions and working through Ready tasks.
---

# Add tasks

Use the owner's main worktree identified by `git worktree list`. Read its current `AGENTS.md` and `docs/tracker/README.md`. Follow their branch and cloud rules.

## Duplicate checks are opt-in

By default, create the requested tasks directly. Skip searches for similar titles, descriptions, goals or completed work. Do not ask whether to check, silently merge requests or skip a task because it sounds familiar. The owner may intentionally want another pass.

Only check for overlapping work when explicitly asked, including “if missing” or “unless we already have one”. Apply that condition only to the items it covers. Compare scope and acceptance criteria, including completed tasks. For conditional creation, report a full match by ID and create only missing work. If the owner asks only for a search, report the results without writing.

Always allocate unused IDs and validate the graph. Reading IDs, named source tasks, prerequisites, owner feedback and relevant specs for that purpose is allowed. A follow-up to T72 means read T72 and carry its relevant feedback into the new task.

## Write the requested work

- Preserve the requested grouping, version, constraints and examples. Separate independently deliverable requests. Choose an existing epic and the stated release, using beta for current game work unless directed otherwise. Omit version for unassigned work.
- Follow `tools/tracker/shared/task.ts` (`newDoc`) for filenames and frontmatter. Use the next number for each prefix, padded to at least two digits. Recheck IDs immediately before writing, create new files exclusively and never overwrite another writer's work.
- Start at `todo`. List only genuine prerequisites in `depends_on`, including dependencies among new tasks. Leave readiness to the tracker.
- For a build (T), write Goal, Requirements and observable Done when criteria. Distinguish suggestions from requirements. Include relevant checks and in-game evidence for visual work.
- For an unresolved owner decision (D), put the full Question, options, trade-offs and Suggested answer on the card. Leave Decision empty. Link affected builds through dependencies. For a playtest (P), write Goal and a reproducible Script, and leave Findings empty. Follow the tracker review brief rules for work awaiting review.
- Keep the task understandable without opening a linked document. Preserve owner-only decisions, ratings and approvals. Do not generate art for unconfirmed content.

Run `npm test` to validate the tracker. Report IDs, titles, release, prerequisites and any validation failures. Stop after creation unless the owner also asked to start work. Leave the new tasks' cost rows and progress logs for implementation.

## Examples

- “Add a task to improve shop lighting” creates a build directly.
- “Add a task for shop lighting if missing, and another for cargo sorting” checks only shop lighting.
