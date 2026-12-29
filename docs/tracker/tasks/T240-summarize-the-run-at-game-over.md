---
id: T240
title: Summarize the run at game over
epic: E6
kind: build
status: done
depends_on: []
version: beta
---

## Review brief

The flight log shows the original seed, act, distance, fights won and enemy hull damage. It includes the last fight and damage before escape, excluding shields, drones and overkill. The existing message explains the end of the run. Chrome checked a battle loss and fuel exhaustion, including New run. Event and victory layouts were not separately played. I recommend keeping hull damage as the damage metric.

![Blockade shortcut staged at one remaining hull.](../../design/pictures/t240-loss.png)
![Act 2 port shortcut with fuel set to zero after departure.](../../design/pictures/t240-fuel.png)

## Goal

Help playtesters understand why a run ended.

## Requirements

Show cause, distance, fights won and damage dealt. Verify fresh runs reset totals.

## Done when

Verify in Chrome with screenshots, test the behavior and pass `npm test` and `npm run typecheck`.

## Progress log

- 2026-12-29, `main`. Started implementation.
- 2026-12-29, `main`. Checked destruction, fuel loss and restart in Chrome. Typecheck and 641 tests passed including carryover and overkill.
