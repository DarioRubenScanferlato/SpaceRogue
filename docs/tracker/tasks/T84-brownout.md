---
id: T84
title: Brownout
epic: E4
kind: build
status: done
depends_on: [D27, T93]
version: beta
---

## Goal

A reactor makes less energy for a while.

## Requirements

- A reactor makes less energy, on either side, by the amount and for the time its source says.
- Brownouts stack, and each runs out on its own.
- The fight screen shows the effects and how long each has left.

## Done when

- Tests with fixed seeds, including the effect running out.
- Played in a browser.

## Progress log

- 2026-12-25, `main`. Started implementation.
- 2026-12-25, `main`. Implemented stacked reductions, independent expiry, output and countdowns. A hit affects the opposing reactors together. Typecheck and 424 tests passed. Chrome seed 2 with temporary shot effects showed concurrent timers on both ships. No alpha stock changes. T124 tracks approved beta sources.
