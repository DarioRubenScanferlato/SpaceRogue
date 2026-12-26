---
id: T158
title: Give the beta map procedural space scenery and encounter icons
epic: E8
kind: build
status: done
depends_on: [T152]
version: beta
---

## Goal

Run beta by default and turn the route graph into a readable star chart.

## Requirements

- Generate stars, galaxies and other space objects that stay consistent while exploring an act.
- Give nodes icons for their encounter types. Preserve scanner information, route availability and fuel costs.
- Launch beta for normal play and browser verification.

## Done when

Check seeded variation, panning, recentering, travel, labels and icons in game. Share screenshots.

## Progress log

- 2026-12-26, `main`. Started implementation.
- 2026-12-26, `main`. Beta is the sole browser configuration. Added a seeded parallax sky and seven pixel markers. Checked seeds 2 and 12 in Chrome, dragged from a live node, inspected labels and costs up to the boss, recentered and entered battle. Scanner hover was not separately exercised. [Start](../../design/pictures/t158-route.png) and [boss](../../design/pictures/t158-boss.png). Typecheck, 487 tests and build passed with the existing bundle warning.
