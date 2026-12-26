---
id: T90
title: Say what each task needs from the owner
epic: E7
kind: build
status: done
depends_on: [T70]
version: alpha
---

## Goal

It's clear whether a task needs you to clarify requirements or to review the app.

## Requirements

- Every task waiting on you says which, on every page.

## Done when

- Seen in a browser.

## Progress log

- 2026-12-24, `main` (not committed): started.
- 2026-12-24, `main` (not committed): done. Seen in headless Chrome on a throwaway copy: the overview, queue and graph say clarify or review the app. `npm test` (145) and `npm run typecheck` passed.
