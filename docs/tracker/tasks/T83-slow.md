---
id: T83
title: Slow
epic: E4
kind: build
status: done
depends_on: [D27]
version: beta
---

## Goal

A Slowed module gets less charge for the energy it takes.

## Requirements

- Half the charge for the same energy, on either side.
- It hits a random module, all of them or a named one, as its source says. The source sets how long.
- Applying it again adds time; it doesn't get stronger.
- The fight screen shows the effect and how long it has left.

## Done when

- Tests with fixed seeds, including the effect running out.
- Played in a browser.

## Progress log

- 2026-12-25, `main`. Started implementation.
- 2026-12-25, `main`. Half charge for equal cost, with seeded random, named and all-module targets, additive durations and a shot forecast accounting for Brownout. Typecheck and 443 tests passed. Chrome seed 2 with temporary sources showed simultaneous timers on both ships. T124 covers stock.
