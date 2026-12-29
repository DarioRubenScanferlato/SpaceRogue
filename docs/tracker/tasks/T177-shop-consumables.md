---
id: T177
title: Randomize consumables next to shop items
epic: E2
kind: build
status: done
depends_on: []
version: beta
---

## Review brief

Each shop or reroll has a provisional 50% chance of one extra consumable beside three permanent items. All four approved supplies are eligible. You can buy multiple copies while credits and cargo allow. Click the offer to pin its effect. Use Buy separately. Goods lists only carried supplies for disposal.

Is one offer in roughly half of shops frequent enough? I recommend testing this before reducing permanent item slots. Accepting keeps this distribution for the beta. No new consumables were introduced.

Seed 11, first ship and first bonus. Buy Chaff, reroll and open Goods. The Chaff remains in cargo even though the shelf disappeared.

![Pinned Chaff pod offer](../../design/pictures/t177-pinned.png)
![Three items after reroll](../../design/pictures/t177-empty.png)
![Carried Chaff pod on Goods](../../design/pictures/t177-goods.png)

## Goal

Make consumables an occasional shop find.

## Requirements

Offer consumables near items. Allow shops with no consumables and vary the selection using seeded shop randomness. Preserve purchase, stock and reroll rules. Any hover details must pin on click and stay visible until a click outside.

## Done when

Show both availability states, test seed replay and purchases, and capture shop screenshots.

## Progress log

- 2026-12-27, `main`. Started implementation.
- 2026-12-27, `main`. Moved random supplies beside items, enforced stock in the rules and retained repeat buying. Chrome checked pinning, buying, reroll, carried supply and dumping. Forty seeded shop cases, typecheck, build and tests passed. Frequency remains provisional.
