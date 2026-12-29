---
id: T236
title: Show act and jump progress in the top bar
epic: E9
kind: build
status: done
depends_on: []
version: beta
---

## Review brief

The top bar now shows act, jump and route length with a progress bar. The starting port counts as zero. The exit is jump 16. Try travelling once and watch the number advance. No change to map generation. I recommend keeping this format. No open decision beyond visual acceptance.

![Starting port at jump zero.](../../design/pictures/t236-map.png)
![After travelling to the first battle on seed 1.](../../design/pictures/t236-jump.png)

## Goal

Keep route progress visible across the run.

## Requirements

Show the act and current jump against the route length, including port zero and the final station.

## Done when

Verify in Chrome with screenshots, test the behavior and pass `npm test` and `npm run typecheck`.

## Progress log

- 2026-12-29, `main`. Started implementation.
- 2026-12-29, `main`. Checked the beta map and first jump in Chrome. Typecheck and 640 tests passed. Recorded the owner’s T210 decisions in encounters.md.
