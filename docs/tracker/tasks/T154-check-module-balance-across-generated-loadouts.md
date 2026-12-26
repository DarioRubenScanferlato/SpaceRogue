---
id: T154
title: Check module balance across generated loadouts
epic: E4
kind: build
status: done
depends_on: [P03, T128, T142]
version: alpha
---

## Goal

Check module balance across generated loadouts.

## Requirements

Extend P03 and T128 beyond starter guns. Compare shield, thruster, reactor and weapon upgrades against alternative purchases at real prices, accounting for available room and power.

## Done when

Document outliers and proposed price or stat changes with matched fights and a playtest plan. Coordinate with T140 on discounts.

## Evidence from T142

The matched route simulation (200 starts per band) won 25% of avoid routes on 14–16 cells and 11% on 21–24 cells. Account for the simulator’s ability to exploit extra space before tuning hull budgets.

## Progress log

- 2026-12-26, `main`. Started implementation.
- 2026-12-26, `main`. Added --modules and a [matched study](../../design/module-study.md) of 120 generated starts. Compared four upgrade types with two guns, including powered and idle jets. Recommended pricing tests and no live stat changes. Typecheck and 477 tests passed. No human playtest.
