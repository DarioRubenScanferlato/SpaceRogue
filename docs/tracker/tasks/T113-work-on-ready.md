---
id: T113
title: Work through ready tasks on request
epic: E7
kind: build
status: done
depends_on: []
---

## Goal

Run work_on_ready once or for a requested duration.

## Requirements

- Select ready build tasks and reflect each start and finish in the tracker.
- Check reviews, comments and docs before each selection. Propagate critical owner guidance to the relevant docs or AGENTS.md.

## Done when

- The skill handles one task and timed runs, respects owner-only work and detects changes between selections.
- Verify selection and edit detection without starting real queued work.

## Progress log

- 2026-12-25, `main`. Started the skill and tracker checks.
- 2026-12-25, `main`. Added the project skill, command and scanner. Skill validation, 375 tests and typechecking passed. An isolated copy confirmed dependency changes, comment and doc detection, stale checkpoint rejection and acknowledgement. No live backlog run or hour-long trial.
