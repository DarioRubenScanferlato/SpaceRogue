---
id: T70
title: Versions in the tracker
epic: E7
kind: build
status: done
depends_on: [T61]
version: alpha
---

## Goal

Plan by release: alpha and beta.

## Requirements

- Each version has its scope and its progress.
- A task belongs to one version or to none.

## Done when

- Alpha and beta are on the page, and a task can be moved between them.
- Tried in a browser.

## Progress log

- 2026-12-24, `main` (not committed): done. Versions live in `docs/tracker/versions/`, tasks have a `version` field, and the page shows progress, a version page and filters. `npm test` (140) and `npm run typecheck` passed. Tried in headless Chrome on a throwaway copy of the docs.
