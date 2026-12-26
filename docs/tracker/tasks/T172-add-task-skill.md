---
id: T172
title: Share a tracker task creation skill across Codex and Claude
epic: E7
kind: build
status: done
depends_on: []
version: beta
---

## Goal

Turn owner requests into tracker tasks with clear acceptance criteria.

## Requirements

Use the project tracker format. Check for similar tasks only when the owner explicitly requests it. Keep ID allocation safe and leave implementation to a separate request.

## Done when

Both agents can read the same skill, the skill validates, and the tracker checks pass.

## Progress log

- 2026-12-26, `main`. Started implementation.
- 2026-12-26, `main`. Added the shared add-task skill with opt-in duplicate searches and independent ID validation. Both paths passed skill validation and resolve to the same file. Typecheck and all 524 tests passed. No separate Claude session was launched.
