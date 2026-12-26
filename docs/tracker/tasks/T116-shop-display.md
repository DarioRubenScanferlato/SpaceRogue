---
id: T116
title: Simplify shop offers and highlight leaving
epic: E9
kind: build
status: done
depends_on: [T73]
version: alpha
---

## Goal

Try the picture and price layout in the T73 owner note. Include supplies and re-roll.

## Requirements

Follow the owner note on T73 and the [run start rules](../../design/run-start.md).

## Done when

Check both shops in a browser. Hover reveals stats, circular arrows identify re-roll and Leave stands out when the player cannot buy more.

![Hover details](../../design/pictures/t116-shop.png)

![Leave highlighted after shopping](../../design/pictures/t116-leave.png)

## Progress log

- 2026-12-25, `main`. Started implementation.
- 2026-12-25, `main`. Outfit cards now show art, price and placement constraints. Hover shows the stats in the side panel, including supply and reroll details. Checked both shops in Chrome seed 10, including buying down to zero credits, the highlighted Leave button and returning to the map. Typecheck and 414 tests passed.
