---
id: T142
title: Generate starting ships and stats around a usable interior deck
epic: E8
kind: build
status: done
depends_on: []
version: alpha
---

## Goal

Generate three starting offers from the supplied pixel-art spaceship generator.

## Requirements

- Generate silhouettes and stats from the run seed. Place the grid within the body and leave thin wings clear.
- Keep legal starting equipment, grid editing and consistent ship art through selection, port and combat.
- Share in-game screenshots and queue further procedural art ideas for owner decisions.

## Done when

Check reproducibility, variety, fit, grid interactions and screenshots from the game.

## Progress log

- 2026-12-26, `main`. Started implementation.
- 2026-12-26, `main`. Generated seeded exteriors, interior grids and stats. Checked 12,000 offers and reran the route study. Chrome seed 21 expanded twice, moved the gun and fought with the same ship. See [screenshots](../../design/art.md). D43–D45 await review. Docs, typecheck, build and 474 tests passed. Vite warned about chunk size. T154 covers balance.
