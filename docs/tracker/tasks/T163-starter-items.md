---
id: T163
title: Give every generated starter an item and a distinct strategy
epic: E2
kind: build
status: todo
depends_on: [T142, D47]
version: beta
---

## Goal

Make the first choice suggest different ways to play the run.

## Requirements

- Give each offer one permanent item using the approach selected in D47. Keep procedural hulls, decks, stats and starting modules.
- Show the item, benefit and drawback before selection. Apply only the chosen item, exactly once, before the existing port bonus.
- Use approved items and show their effects in previews, combat and route costs where relevant. Avoid offers whose item cannot help the starting build.

## Done when

Show three offers and their trade-offs. Verify repeatability, no item leakage between choices, the separate bonus and persistence across acts. Compare opening fights and fuel budgets across matched seeds.
