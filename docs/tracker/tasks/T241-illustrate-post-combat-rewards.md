---
id: T241
title: Illustrate post combat rewards
epic: E8
kind: build
status: done
depends_on: []
version: beta
---

## Review brief

All six fight reward kinds now show what you receive. Fuel and credits match their port illustrations. Ammo and repairs get distinct icons. The rewards and chances are unchanged. Chrome used three staged wins at low enemy hull and selected the credit card from each. Please check the layout at your normal screen size.

![Fuel, ammo and salvage payment.](../../design/pictures/t241-normal.png)
![Packed thrusters, repairs and credits.](../../design/pictures/t241-elite.png)
![Ship mod and full hull warning.](../../design/pictures/t241-item.png)

## Goal

Give the new post-combat reward cards distinct visuals.

## Requirements

Show graphics for every reward kind while preserving stats, fit warnings and controls.

## Done when

Verify in Chrome with screenshots, test the behavior and pass `npm test` and `npm run typecheck`.

## Progress log

- 2026-12-29, `main`. Started implementation.
- 2026-12-29, `main`. Checked all six kinds, full hull warning and payout navigation in Chrome. Typecheck and 640 tests passed.
