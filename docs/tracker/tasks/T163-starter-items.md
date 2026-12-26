---
id: T163
title: Give every generated starter an item and a distinct strategy
epic: E2
kind: build
status: in_review
depends_on: [T142, D47]
version: beta
---

## Review brief

Each offer has a different usable item before the port bonus. When the item has no special synergy, the ship receives three extra hull. The item can be sold.

Is three hull a fair trade, and should starter items remain sellable? I recommend keeping the sale option until the opening fight and fuel comparisons are complete. Those comparisons are still pending.

![Three starting ships with items and trade-offs](../../design/pictures/t163-picks.png)

## Goal

Make the first choice suggest different ways to play the run.

## Requirements

- Give each offer one permanent item using the approach selected in D47. Keep procedural hulls, decks, stats and starting modules.
- Show the item, benefit and drawback before selection. Apply only the chosen item, exactly once, before the existing port bonus.
- Use approved items and show their effects in previews, combat and route costs where relevant. Avoid offers whose item cannot help the starting build.

## Done when

Show three offers and their trade-offs. Verify repeatability, no item leakage between choices, the separate bonus and persistence across acts. Compare opening fights and fuel budgets across matched seeds.

## Progress log

- 2026-12-26, `main`. Started implementation.
- 2026-12-26, `main`. Each beta ship on offer now brings a different item from the shop pool, shown with its benefit and drawback on the pick screen, and applied to the picked ship before the port bonus. Items the starting build can't use are left out. An item that works no better on that build than on any other comes with 3 extra hull (D47). Ships and maps for a seed are unchanged. Typecheck and 506 tests passed; checked the pick screen in Chrome seed 1. Not done: the opening-fight and fuel-budget comparison across seeds. Also note a starting item can be sold at a shop for credits; say if it shouldn't.
