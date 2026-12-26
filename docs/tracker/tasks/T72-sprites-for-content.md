---
id: T72
title: Sprites and pixel art for each content type
epic: E8
kind: build
status: done
depends_on: [D24]
version: alpha
---

## Goal

Every kind of content has its own art.

## Requirements

- Ships, player and enemy.
- Modules, for each module type.
- Items and consumables.
- Trade goods.
- Random events.

## Done when

- Each content type in the game shows its art.
- The licence and source of every asset are recorded.
- Played in a browser.

## For you to check

![Every module](../../design/pictures/t72-modules.png)

![The player's three hulls and the nine enemies](../../design/pictures/t72-ships.png)

![Items, trade goods and events](../../design/pictures/t72-pictures.png)

- Done from D24: less saturated, modules in the light grey of the ship's edge, 32 px cells.
- The initials on modules are gone, since each now has its own drawing. Only upgrade marks and reactor numbers are written on them. Do you miss the initials?
- The five enemies you hadn't seen are plainer than the skiff and the wisp. Say which to redraw.
- There are no consumables in the game yet, so none are drawn.

## Owner note

These are quite bad to be honest, but we'll make do for the moment.
Tips:
- In players ship, the edge of the ship doesn't have to perfectly follow the grid. While modules can only be placed on the grid, the sprite can have a more triangular or rounder shape to connect the edges of a concave set of squares.
- The color palette is a bit too saturated still, and the grey should have a tiny bit of tint to it
- The brown, red, and purple ships are just horrible, don't do that. The shape looks bad, the cannons are too large, they don't look like ships
- THe last screenshot is just horrible, don't do that

## Progress log

- 2026-12-25, `main` (not committed): started.
- 2026-12-25, `main` (not committed): art in `src/scenes/art/`, used in the port, ship pick, fight and event screens. `npm test` 339 passed, typecheck clean, port, trade tab, fight and event played in headless Chrome. The browser driver's click positions moved with the layout. Not checked: a ship grid extended to 5 rows, and a window scaled to another size.
- 2026-12-25, `main`. Started graphics work.
- 2026-12-25, `main`. Verified the existing first pass and asset provenance in the art guide. Preserved original sheets under t72-*, corrected the enemy count. Chrome seed 1 covered selection, port, trade and Ore crawler. All 375 tests and typechecking passed. No consumables exist yet. Redraw tracked in T114.
