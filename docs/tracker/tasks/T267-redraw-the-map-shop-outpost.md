---
id: T267
title: Redraw the map shop outpost
epic: E8
kind: build
status: done
depends_on: []
version: beta
---

## Review brief

**Accepting this keeps the shop's new outpost.** It is on `main`, uncommitted.

The towers and crates are now built from the station's own plates: a quay along the bottom, stacked decks with glazed walls at each edge, a domed tower with a mast, and freight blocks. The metal follows the shop's seed. The sky, planet, rocks and port departure are unchanged.

Worth knowing:

- The panels hide most of it. You see the two edges and a thin strip along the bottom, so the freight blocks barely show.
- The shop route was staged in a copy of the game that jumps straight to the jump 3 shop on seed 58. The backdrop depends only on that node.
- Not checked: other window sizes.

**Question:** does it sit with the space port now? I suggest keeping it.

![Top row: seed 58 shop before and after. Bottom row: the Goods tab after, and the space port](../../design/pictures/t267-shop.png)

## Goal

Match the buildings visible along the edges of a map shop to the procedural station art. T196 found the old window towers and striped crates still visible below the stock panels.

## Requirements

Use the station materials, lighting and panel detail on the trading outpost in backgrounds.ts. Keep the seeded sky, planet, rocks and port departure intact. Check the visible margins with both shop tabs open.

## Done when

- Revisit the shop at jump 3 on seed 58, following Sealed crates and Ion squall. Compare the shop with the space port in the beta browser build.
- Include before and after screenshots in the review brief.
- Run `npm test` and `npm run typecheck`.

## Progress log
- 2026-12-30, `main`. Claimed.
- 2026-12-30, `main`. Replaced the window towers and striped crates in backgrounds.ts with plates from the station sculptor, in the seed's station metal. npm test and typecheck pass. Muted Chrome: seed 58 jump 3 shop before and after, both tabs, staged in a scratchpad copy. Not checked: other window sizes.
