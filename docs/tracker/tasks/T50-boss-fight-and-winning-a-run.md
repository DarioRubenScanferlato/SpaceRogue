---
id: T50
title: Boss fight and winning a run
epic: E6
kind: build
status: done
depends_on: [T33, D06]
version: alpha
---

## Goal

The run has an end to reach.

## Requirements

- The boss node starts the boss fight.
- Winning shows a victory screen and offers a new run. Nothing carries over.

## Done when

- Tests for winning and losing at the boss.
- Played in a browser.

## For you to check

![Dreadnought in overdrive](../../design/pictures/t50-overdrive.png)

![Victory](../../design/pictures/t50-victory.png)

## Progress log

- 2026-12-25, `main`. Started implementation.
- 2026-12-25, `main`. Implemented the two-phase Dreadnought, victory and fresh run. Chrome seeds 92 and 115 reached the boss by routes avoiding ordinary battles. Verified both endings and reset. Simulation, 396 tests, typecheck and production build passed. Whole-run balance remains for T51.
