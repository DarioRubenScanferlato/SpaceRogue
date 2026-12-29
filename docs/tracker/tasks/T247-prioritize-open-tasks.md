---
id: T247
title: Prioritize open tasks
epic: E7
kind: build
status: done
depends_on: []
version: beta
---

## Goal

Let the owner rank open tasks so work-on-ready takes higher priority eligible builds first.

## Requirements

- Save priority in task files. Keep existing tasks usable without edits.
- Show the same order in the tracker and the Ready scan. Preserve dependencies, owner-only work and active claims.

## Done when

- Verify editing, clearing, persistence, ties and readiness filtering.
- Run the tracker tests, full tests and typecheck. Confirm the editor in a browser.

## Progress log

- 2026-12-29, `main`. Implement shared priority ordering for the task editor and Ready skill.
- 2026-12-29, `main`. Added High, Normal and Low on new tasks, the task list and open task pages. The overview and work-on-ready scan share eligibility and numeric tie-breaking. Chrome verified changing, reloading and clearing priority on T247 and confirmed it stayed excluded while claimed. Fixtures cover ties, waiting tasks and owner work. Typecheck, 667 tests and build passed with the existing bundle warning. No owner priorities were assigned.
