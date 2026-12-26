---
id: T129
title: Break up repetitive routes
epic: E1
kind: build
status: done
depends_on: [P04]
version: alpha
---

## Goal

Break up repetitive routes based on P04.

## Requirements

Exclude first-step rests, consecutive service stops and forced stretches of more than three battles or events. Preserve the elite bypass.

## Done when

Verify all paths over fixed seeds and play a generated map.

## Progress log

- 2026-12-26, `main`. Started implementation.
- 2026-12-26, `main`. P04 spacing now checks every incoming path and preserves the elite bypass. Reproduced adjacent stops at seed 0 and impossible elite spacing at 463. Added regression tests, then checked every route on 10,000 seeds separately. Chrome played seed 463 into its first fight. Typecheck and 468 tests passed. Single-kind simulator fixtures retain their requested encounters.
