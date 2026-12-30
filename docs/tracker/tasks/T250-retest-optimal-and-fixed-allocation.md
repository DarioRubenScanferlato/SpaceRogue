---
id: T250
title: Retest optimal and fixed allocation
epic: E4
kind: build
status: done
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

## Progress log
- 2026-12-30, `main`. Replay T223 with the current beta starts and a matched Plasma and combat mod sample. Compare fixed settings, countdown timing and a bounded search.
- 2026-12-30, `main`. Extended --timing and the [study](../../design/opening-study.md#power-allocation-after-plasma-t250). Replayed 3,008 paired fights twice with identical results, including the T223 controls, four Plasma guns and Focusing lens plus Ballast capacitors. Timing jets saved 2.48 hull per ordinary start versus fixed, shields 0.26. The best of 12 windows, T223 and fixed is a hindsight estimate. No human cadence test or later acts. Legal opening limits, deterministic replays, Plasma releases, standalone simulation typecheck, project typecheck and all 819 tests passed.
