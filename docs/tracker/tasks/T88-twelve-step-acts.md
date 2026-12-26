---
id: T88
title: An act is 12 steps long
epic: E1
kind: build
status: done
depends_on: [D25]
version: alpha
---

## Goal

From D25: each act has 12 steps. The map has 6 today.

## Requirements

- Twelve jumps from the start to the boss.
- The map stays readable.
- A run can still be finished without running out of fuel by bad luck alone.

## Done when

- Tests with fixed seeds.
- Played in a browser.

## For you to check

- An act is now 12 jumps. To keep it winnable on fuel I lowered the cost of a jump from 2-5 to **1-3**. This is my pick, not your decision.
- Why: over 3000 maps at 2-5, the cheapest route needed 44.5 fuel on a typical map (battles included) and the ship starts with 40. At 1-3 it needs 27.5, and 36.5 on 99 maps in 100. Picking routes carelessly still runs short about 1 time in 10, before counting fuel found or bought.
- If you would rather keep 2-5, say so and the other lever is more starting fuel.

## Progress log

- 2026-12-24, `main` (not committed): started.
- 2026-12-24, `main` (not committed): 11 encounter layers and fuel cost 1-3 in `src/content/run.ts`; two fixed-seed tests in `map.test.ts`. `npm test` 215 passed, typecheck clean, map screenshot checked in headless Chrome. Not checked: a whole act played to the boss. In review for the fuel pick.
