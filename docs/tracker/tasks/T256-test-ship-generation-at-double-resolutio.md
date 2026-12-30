---
id: T256
title: Test ship generation at double resolution
epic: E8
kind: build
status: done
depends_on: []
version: beta
---

## Review brief

I drew the same six starting hulls today, enlarged, and generated at twice the resolution. **I suggest not adopting it:** at game size you can hardly tell, the thinner outline reads worse against the sky, and modules, enemies and damage would all need the same work. Every deck cell stays solid. Nothing in the game changed. [Method, checks and how to reproduce](../../design/ship-2x-study.md).

Columns are marked with one, two and three bars: today, enlarged, generated at double.

![Normal size](../../design/pictures/t256-normal.png)

![Enlarged detail](../../design/pictures/t256-detail.png)

## Goal

Find out whether generating ships at twice the width and height improves their appearance at game scale.

## Requirements

Experiment with the generation procedure at native 2× resolution. Compare the same approved ships and seeds with the current generator and a simple enlargement. Keep the experiment outside the shipped game.

## Done when

Provide labelled side-by-side captures at normal display size and enlarged detail. Check silhouette, deck and mount alignment, readability and rendering cost across several hulls. Document how to reproduce the comparison and whether to adopt the change. Run npm test and npm run typecheck.

## Progress log

- 2026-12-30, `main`. Claimed. A throwaway generator at 2× under `tools/art/`.
- 2026-12-30, `main`. Wrote `tools/art/ship2x.ts` and `ship2x-sheet.mjs`, captured both sheets and recorded `docs/design/ship-2x-study.md`. Curves and finishing are native 2×; rectangular hardware is unchanged by nature. `npm test` and `npm run typecheck` pass. The captures are rendered sheets, not screens of the running game.
