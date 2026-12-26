---
id: T146
title: Give the ship more room in the shop
epic: E9
kind: build
status: done
depends_on: [T142]
version: alpha
---

## Goal

Give the ship more room in the shop.

## Requirements

Enlarge the installed ship and grid at the space port and shops. Reduce the sales area while keeping prices, stock, actions and cargo accessible.

## Done when

Verify small and large hulls, module rotation, placement, selling and both shop tabs without overlap or clipped controls.

## Progress log

- 2026-12-26, `main`. Started implementation.
- 2026-12-26, `main`. Raised hull zoom from 4 to 6, narrowed stock, added packed and inventory paging and updated browser coordinates. Chrome seeds 9 and 21 checked both tabs, two deck sizes, rotation, stowing, reinstalling and selling. Checked [beta stock](../../design/pictures/t146-outfit.png) and supplies. Typecheck and 475 tests passed. Did not fill multiple inventory pages.
