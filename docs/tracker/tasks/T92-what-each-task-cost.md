---
id: T92
title: Show what each task cost
epic: E7
kind: build
status: done
depends_on: [T61]
version: alpha
---

## Goal

You see the tokens and dollars spent to develop each task.

## Requirements

- Tokens and US dollars per task, and in total.
- An estimate is marked with a small "est" above it.

## Done when

- Seen in a browser.

## Progress log

- 2026-12-24, `main` (not committed): started.
- 2026-12-24, `main` (not committed): done. `docs/tracker/costs.md` and `npm run cost`; a stretch on several tasks is split evenly. Seen in headless Chrome on a throwaway copy. `npm test` (145) and `npm run typecheck` passed.
