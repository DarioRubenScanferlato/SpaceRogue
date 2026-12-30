---
id: T250
title: Retest optimal and fixed allocation
epic: E4
kind: build
status: todo
depends_on: [T245]
version: beta
---

## Goal

After Plasma and additional items are in play, repeat the T223 comparison and measure how much better a well-timed pilot can do.

## Requirements

- Use matched seeds, supplies, loadouts and enemies. Include the T223 shield and jet controls, Plasma and newly implemented items.
- Compare the best legal fixed settings against optimized changes. Explain the search limits and distinguish an estimated optimum from a proven one.
- Hold manual release decisions consistent between pilots when measuring allocation alone.

## Done when

- A reproducible report compares wins, hull loss and inputs with the original baseline. Explain when switching is worth it.
- Tests cover deterministic replay and legal power use. Run tests and typecheck.
