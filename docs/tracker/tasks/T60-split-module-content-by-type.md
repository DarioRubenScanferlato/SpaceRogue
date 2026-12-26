---
id: T60
title: Split module content by type
epic: E7
kind: build
status: done
depends_on: [T08]
version: alpha
---

## Goal

One file for each module type, in code and in docs.

## Requirements

- `src/content/modules/` and `docs/content/modules/`.
- No value or draw order changes.

## Done when

- The run config is identical before and after.
- `npm test` passes.

## Progress log

- 2026-12-24, `main` (not committed): split done. The run config was byte-identical before and after. `npm test`, `npm run typecheck` and `npm run build` passed. The game was not played in a browser, since no value changed.
