---
id: T191
title: Update or remove obsolete ship reviews and enemies in the wiki
epic: E8
kind: build
status: done
depends_on: []
version: beta
---

## Review brief

The starting ship page now explains how seeded hull stats, deck layouts and starting equipment are generated, ahead of the existing experimental ship lab. The three fixed seed examples were removed. The previous enemy catalogue cleanup remains. Accepting this means the generation explanation and the remaining ship and enemy pages are accurate and clear.

The explanation and generated page are on main. The display order adjustment is in the existing uncommitted tracker changes. Chrome checked the live wiki; the previous enemy page screenshots are retained below. No gameplay changed.

![Starting ship generation explanation above the ship lab](../../design/pictures/t191-generated-process.png)
![Beta enemy reviews with updated drop rules](../../design/pictures/t191-enemies.png)
![Enemy catalogue including Act 2 support frigate](../../design/pictures/t191-enemies-in-game.png)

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

- 2026-12-29, `codex/t191-ship-generation`. Started the owner-requested starting ship explanation.
- 2026-12-29, `codex/t191-ship-generation` (5197838, 0787d93). Replaced three seed-1 examples with generator rules and moved the explanation above the existing ship lab. Checked the wiki in Chrome, generated docs, 667 branch tests and typecheck. The enemy pages retain their earlier screenshots; their contents were not re-audited in this revision. The generator is merged into main; the display-order adjustment remains uncommitted with the pre-existing tracker changes.
