---
id: T23
title: Battle simulator and balance report
epic: E3
kind: build
status: done
depends_on: [T20, T22]
version: alpha
---

## Goal

An automated playtest: many fights with no screen, to check length and damage before a person plays.

## Requirements

- Run every starting ship and loadout against an enemy over 200 seeds.
- Report win rate, seconds, hull lost and fuel burned.
- `npm run sim` prints it. It reports; it doesn't fail on balance until you confirm the targets.

## Done when

- The report runs for the Scrap skiff.
- Compared with the targets in [enemies](../../content/enemies.md#balance-targets): 15 to 25 s and 3 to 6 hull.

## Progress log

- 2026-12-24, `main` (not committed): started, with the rest of the first battle slice.
- 2026-12-24, `main` (not committed): done. `npm run sim`: every loadout wins, in 16 to 20 s (target 15 to 25), losing 2 to 4 hull (target 3 to 6: the Rail driver loses only 2) and burning 1 to 3 fuel. Nothing is random yet, so the 200 seeds give the same result.
