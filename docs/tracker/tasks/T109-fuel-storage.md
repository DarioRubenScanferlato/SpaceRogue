---
id: T109
title: Reduce the cargo space fuel takes
epic: E2
kind: build
status: done
depends_on: [D32]
version: alpha
---

## Goal

Leave room for ammo and purchases at the first shop.

## Requirements

- Use the same fuel volume for all cargo checks, displays, purchases, rewards, sales and jettisoning. Keep travel costs and reactor consumption separate.
- Check every starting bay with starting fuel and an ammo purchase.

## Done when

- Test exact capacity and one unit over, including mixed cargo and repeated single-unit purchases.
- Play through the first shop with the smallest bay and verify the displayed free space matches what can be bought.

## Progress log

- 2026-12-25, `main`. Started implementation.
- 2026-12-25, `main`. Applied D32. Fuel still takes one cargo unit. Starting fuel is 35, travel costs 1–2 and each reactor runs an extra second per fuel. Seed 2 in Chrome filled the smallest bay from 35/45 to 45/45 with 10 ammo and refused the next unit. All bays and mixed cargo covered. Typecheck, docs and 404 tests passed. No-shopping simulated fuel defeats fell from 12 to 6 per 600 runs. T122 tracks the pressure on resources.
