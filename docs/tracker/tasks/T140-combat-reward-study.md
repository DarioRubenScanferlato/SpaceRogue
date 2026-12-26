---
id: T140
title: Compare repair and upgrade rewards
epic: E6
kind: build
status: done
depends_on: [T122]
version: alpha
---

## Goal

Compare repair and upgrade rewards.

## Requirements

Use the matched T122 starts to compare a post-fight repair and an upgrade discount against current rewards before tuning combat.

## Done when

Report boss arrival and victory by hull and recommend a playtest.

## Progress log

- 2026-12-26, `main`. Started implementation.
- 2026-12-26, `main`. Added --rewards and [the matched study](../../design/reward-study.md). Across 3,600 simulated routes, two hull per win improved fight-seeking victory from 7.2% to 13.0% but avoiding fights still paid more. Recommended a paired playtest. Typecheck and 476 tests passed. No live balance change or human playtest.
