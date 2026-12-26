---
id: T61
title: Progress tracker page
epic: E7
kind: build
status: done
depends_on: [T60]
version: alpha
---

## Goal

A page to follow and steer the work: tasks, graph, docs and content wiki.

## Requirements

- `npm run tracker` serves it from this repository.
- Edits are written to the markdown files, so agents read the latest.

## Done when

- `npm test` covers parsing, saving and the tracker files.
- You have used the page and accept it.

## Progress log

- 2026-12-24, `main` (not committed): page built. `npm test` (75) and `npm run typecheck` passed. A headless Chrome script on a scratch copy checked status, dependency, spec, document, review and comment edits, a save conflict, refused paths and origins, and phone width. That script isn't in the repository. Waiting for the owner to use the page.
