---
id: T198
title: Rename items to ship mods
epic: E9
kind: build
status: done
depends_on: []
version: beta
---

## Review brief

Accepting this adopts Ship mod and Ship mods in the game, current docs and wiki. Consumables, modules and trade goods retain their names. The catalogue path and internal identifiers remain stable. Reviews, ratings, owner comments and completed tasks retain their original wording.

Seed 1 shows a starting mod on each card. Pick the first ship and Nanite paste, then inspect Outfit and open the top-bar ship panel. The wiki shows all 65 entries. Labels were checked in Chrome at the game’s native layout. Individual combinations of long names and effects were not exhaustively replayed. No open decision.

![Starting ship mod on each ship card](../../design/pictures/t198-pick.png)
![Two-line ship mod bonus title](../../design/pictures/t198-bonus.png)
![Ship mods and separate consumable slot](../../design/pictures/t198-shop.png)
![Ship mods in the pinned ship panel](../../design/pictures/t198-panel.png)
![Ship mods catalogue with ratings and original review controls](../../design/pictures/t198-wiki.png)

## Goal

Call what the game now calls items "Ship mods".

## Requirements

- Use "Ship mod" and "Ship mods" everywhere the player or the owner reads "item" in that sense: game screens, hover text, events, the content wiki and current docs.
- Consumables, trade goods and modules keep their names.
- Renaming code identifiers and `docs/content/items.md` is optional. If the file is renamed, keep every entry's review, rating and comment, and fix the wiki code and links.
- Finished tasks keep their wording.

## Done when

- No current game screen or wiki page calls a ship mod an item.
- Longer text still fits, with screenshots of the shop, ship pick and ship panel.
- `npm test` and `npm run typecheck` pass.

## Progress log

- 2026-12-28, `main`. Started implementation.
- 2026-12-28, `main`. Renamed visible terminology and current docs, kept catalogue path and metadata. Verified Chrome ship selection, bonus, shop, ship panel and wiki. Confirmed unchanged reviews, ratings, comments and links. Docs, build (existing size warning), typecheck and 614 tests passed. Reached 70% during final verification.
