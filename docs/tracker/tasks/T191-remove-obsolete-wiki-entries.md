---
id: T191
title: Update or remove obsolete ship reviews and enemies in the wiki
epic: E8
kind: build
status: todo
depends_on: []
version: beta
---

## Review brief

The starting ship page now draws three real offers from seed 1. Retired the fixed-starter review page and kept its five hulls in the simulator. All twelve enemy templates are still relevant. The generated list now includes the Act 2 Corsair support frigate and the current three-choice rewards. The remaining review fields are unchanged. Please check the three pages below. No gameplay changes.

![Three live offers from beta seed 1.](../../design/pictures/t191-ships.png)
![Beta enemy reviews with updated drop rules.](../../design/pictures/t191-enemies.png)
![Enemy catalogue including Act 2 support frigate.](../../design/pictures/t191-enemies-in-game.png)

## Goal

Make the content wiki show only ship and enemy content that still matters to the beta.

## Requirements

- Check every entry on the Ship reviews, Starting ships, Enemies and Enemies in game pages against what the beta actually uses.
- Update an entry that is still relevant but out of date. Delete one that isn't. The owner asked for this, so a `Review` or `Rating` on an obsolete entry doesn't keep it.
- Ship reviews cover the former fixed starters, which players can no longer pick. The page is a candidate to delete. Keep the benchmark hulls in code while `npm run sim` uses them.
- Keep the owner's reviews, ratings and comments unchanged on entries that stay.
- Change generated pages through `src/content/` or the generator, then run `npm run docs`. Fix links, `docs/content/README.md` and the wiki code that refers to removed pages.
- List what was removed or changed, and why, in the Progress log.

## Done when

- No ship or enemy entry in the wiki describes content the beta can't show.
- The wiki has no broken link or empty page.
- A screenshot of each remaining ship and enemy page is in the review brief.
- `npm test` and `npm run typecheck` pass.

## Owner note

for starting ships it makes no sense to show 3 examples, since they're procedurally generated. Rather, explain the process for generating ships stats, grid, and starting equip

## Progress log

- 2026-12-29, `main`. Started implementation.
- 2026-12-29, `main`. Removed obsolete fixed-starter reviews and replaced benchmark entries with generated offers. Added the missing Act 2 frigate, corrected equipment choices and kept all live enemy reviews. Updated links, checked content paths, npm run docs, typecheck, 642 tests and three Chrome pages.
