---
id: T78
title: Polish the post-fight UI
epic: E9
kind: build
status: done
depends_on: [T25]
version: alpha
---

## Goal

The end of a fight says what happened and what it paid.

## Requirements

- Show the result, the rewards, what didn't fit in cargo, and the hull and fuel spent.

## Done when

- Win, loss and draw each seen in a browser.

## Progress log

- 2026-12-24, `main` (not committed): started.
- 2026-12-24, `main` (not committed): done. The result panel shows hull lost, fuel and ammo used, the reward and any fuel there was no room for, from `battleReport` in `src/game/run.ts`. `npm test` (157) and `npm run typecheck` passed. Win, loss and draw seen in headless Chrome. A draw can't happen with today's enemy, so draw and the no-room line were seen in a scratch copy with an unarmed, generous skiff.
