---
id: T104
title: Modules draw energy in steps of 0.5
epic: E4
kind: build
status: done
depends_on: [D23]
version: alpha
---

## Goal

From your answer to D23 (10): avoid rates that aren't a multiple of 0.5 a second.

## Requirements

- Every module in the game, upgraded or not, draws a multiple of 0.5 a second.

## Done when

- A test checks every module.
- The simulator report still meets the level targets.

## Progress log

- 2026-12-25, `main` (not committed): started.

## For you to check

- Uneven rates were rounded up: Ion cannon 2 a second (was 1.6), Rail driver 1.5, shields 1, Twin pulse 3, Needle laser 1.5, Repair gantry 1. The energy you set aside for each is what it was.
- Where an item would leave an uneven draw (Overclocked coils), it is rounded up too.
- **Damage control** now takes 1 a second and its one upgrade halves that. Before, its upgrades saved 0.1 each.

## Progress log

- 2026-12-25, `main` (not committed): every module draws in halves, upgraded or not. `npm test` 370 passed, typecheck clean, `npm run sim` meets every level target.
