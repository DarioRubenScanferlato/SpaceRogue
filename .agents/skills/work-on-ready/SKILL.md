---
name: work-on-ready
description: Work through SpaceRogue's Ready build tasks when asked to work_on_ready, work on ready tasks, or spend a duration on the tracker backlog. Check owner reviews and docs before each selection. Skip this workflow for read-only status questions.
---

# work_on_ready

With no duration, take one Ready build task. For “work_on_ready for 1 hour” or another duration, record the UTC start and deadline once. Keep working sequentially until the deadline. Carry the deadline across context changes. Check the clock during long tasks and before each selection. Reserve time for verification and tracker updates. Pick smaller tasks as time runs short.

Read the current AGENTS.md and docs/tracker/README.md. Use the owner's first worktree for tracking. Follow the project rules for branches, verification, pstack and owner-only work. Never switch the owner's branch.

## Before every task, including the first

1. From the owner's project root run `node --experimental-strip-types .agents/skills/work-on-ready/scripts/scan.mjs`. It reads live files, including uncommitted changes, and uses the tracker's own Ready filter. Inspect every changed or deleted file, including tasks outside the candidate list. For historical context use `git log -p refs/tracker/history -- <path>` if available. The live file takes precedence.
2. On the first scan, inspect existing feedback with `rg -n -A 6 '^## (Owner note|Findings|Decision)|^> \*\*Owner comment:|^- (Review|Rating|Flags):' docs/tracker/tasks docs/content`. Read full relevant sections and recent doc changes. On every scan check completed reviews, reopened tasks, decisions, playtests, inline edits and comments. Compare them with current specs. Check the tracker history for intervening edits if a review changed more than once.
3. Propagate clear, durable owner requirements before selecting work. Update the relevant design or hand-written content doc. Use AGENTS.md for project-wide rules and status. Cite the source task, preserve owner wording in its original location, and avoid duplicating settled rules. Keep local feedback on its task. Never hand-edit generated catalogues or change acceptance criteria to fit an implementation. Track actionable follow-ups and dependencies. For conflicting or unclear guidance, queue a decision per AGENTS.md and skip affected work.
4. Acknowledge only what you reviewed. Run the same command with `--ack TOKEN` using the printed review token. It stores hashes in Git's private directory. If anything changed, including your own edits, rescan, inspect changes and retry. Never advance the checkpoint past unread edits.
5. Unless the user explicitly directs otherwise, take the first eligible build in the latest scan. The tracker orders High, Normal (default), then Low, breaking ties by numeric task ID. Never skip a higher priority for convenience. In timed mode, if it cannot fit with verification, explain the skip and take the first eligible task that fits. Recheck priority before claiming and rescan if it changed. Read the full live spec, dependencies, related docs and content reviews. For new feedback in scope, follow [Revising content](../../../docs/content/README.md#revising-content) (T261). Revise and reissue changed proposals, preserve previous feedback and update the related review task. Recheck on handoff. Recheck status immediately before claiming. Do not generate artwork for unconfirmed content. Ratings alone never authorize artwork or removal. Skip owner-only tasks, implementation of rejected or reissued content, open dependencies and tasks someone else claimed.

## Work and close the loop

- Before implementation, set `in_progress`, append the dated branch entry and open the UTC cost row per AGENTS.md. Verify the saved tracker entry. Work on one task at a time.
- Before closing, reread the live task and check for concurrent feedback. Merge edits without overwriting the owner's changes. Verify every Done when item, run required tests and typechecks, and play through visible changes as instructed.
- Immediately record the correct final status, progress, checks, remaining work and any needs from the owner. Close the cost row, run the cost command and rerun tests per AGENTS.md. Verify the saved status. If time alone interrupts work, return it to `todo` with precise resume notes and test results. Reserve `blocked` for actual blockers.
- In timed mode, repeat the full review and selection process after every task, including blocked tasks. If none are eligible, wait up to one minute or the remaining time, then rescan for owner updates. In single-task mode report an empty queue immediately. Stop on cancellation. At the deadline finish bookkeeping without starting new work.
- Report task IDs, statuses, propagated requirements, checks, elapsed time and outstanding decisions. Never claim time spent or work completed without verifying it.

## Usage-based runs and shared checkouts

For a percentage stop, check the active provider's current usage for the requested window before claiming each task and during long work. Use the percentage **used**. At the threshold finish the current task and bookkeeping, then stop. Never estimate from elapsed time, cost, context size or another provider's quota. If the meter is unavailable or stale, report that before claiming further work.

Claude Code and Codex share this skill and the owner's tracker. Check the live task, progress log, working tree and open cost intervals even after a clean scan. Never close another active agent's interval or reimplement work already present. Preserve concurrent edits. At handoff include the task ID, status, checks and any remaining step in the tracker.

Before setting `in_review`, follow the Review cards section of docs/tracker/README.md. Put the summary, questions and evidence in the task itself. Check rendered screenshots in My queue.
