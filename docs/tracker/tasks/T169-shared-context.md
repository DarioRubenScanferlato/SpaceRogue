---
id: T169
title: Share project memory and the Ready workflow with Claude Code
epic: E7
kind: build
status: done
depends_on: []
version: beta
---

## Goal

Keep the same project constraints and handoff process available to both coding agents.

## Requirements

Use a shared source for instructions and project decisions. Check skill discovery paths and avoid importing private chat logs or credentials.

## Done when

Verify the Claude entry point, both skill paths and the tracker scan. Document handoff and usage limits.

## Progress log

- 2026-12-26, `main`. Started implementation.
- 2026-12-26, `main`. Linked CLAUDE.md to AGENTS.md. Verified shared file contents, Claude skill path, live scanner and browser driver doctor. Added handoff and percentage rules. Typecheck and 511 tests passed. No provider session launched.
