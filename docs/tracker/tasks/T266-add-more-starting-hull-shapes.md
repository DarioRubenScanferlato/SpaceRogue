---
id: T266
title: Add more starting hull shapes
epic: E8
kind: build
status: done
depends_on: []
version: beta
---

## Review brief

**Accepting this adds four starting hull shapes: Hammerhead, Dumbbell, Ziggurat and Teardrop.** It is on `main`, uncommitted.

- About 4 starting offers in 13 use a new shape. The other nine shapes are unchanged, and so are enemies.
- Equipment, reserved cells, deck expansions, the port refit and every pair of station rewards fit on all four, tested over 300 seeds.
- A seed that draws a new shape now offers a different ship, so old seed notes may not match.

Worth knowing:

- Decks are still close to rectangles, so they do not follow the Dumbbell's waist or the Ziggurat's steps as closely as the outline does.
- Station hardware covers part of the outline. A grown Dumbbell loses much of its waist.
- The grown pictures use a staged copy of the game that adds two station rewards directly. The ship lab does not show the new shapes. Not checked: touch and other window sizes.

**Question:** do the four read as different ships, and should any be cut or pushed further? I suggest keeping all four for a few runs.

![Selection on seeds 6, 39 and 3](../../design/pictures/t266-select.png)
![Deck shown on hover: Hammerhead (seed 6), Dumbbell (6), Ziggurat (39), Teardrop (3)](../../design/pictures/t266-hover.png)
![Hammerhead (6), Dumbbell (6), Ziggurat (5) and Teardrop (3) after two station rewards, at the port and in combat](../../design/pictures/t266-grown.png)

## Goal

Increase the variety of starting ships with a few new hull silhouettes that are easy to tell apart on the selection screen.

## Requirements

- Add several distinct profiles to the seeded starter generator alongside the current shapes. Vary the main body outline enough to read at selection size with the same paint and no added hardware.
- Keep the simple starting look and the compact, medium and spacious offer mix. Fit decks to the plating, respecting reserved cells and reinforced weapon bays.
- Keep starter equipment, deck expansions, port refits and station hardware compatible with each new shape.

## Done when

- Fixed-seed tests reproduce each new profile and check legal starter placement, deck bounds, reservations and room for both station rewards across a range of seeds.
- Verify the new shapes in the beta browser build with the grid hidden and visible. Inspect a refitted ship at port and in combat. Embed in-game comparisons with seeds for each new silhouette in the review brief.
- Run `npm test` and `npm run typecheck`.

## Progress log
- 2026-12-30, `main`. Claimed.
- 2026-12-30, `main`. Added Hammerhead, Dumbbell, Ziggurat and Teardrop profiles for starters only, on their own seeded draw. Replaced four fixtures whose seeds now offer other ships. npm test (824) and typecheck pass. Muted Chrome: selection with the deck hidden and shown, then port and combat after two rewards. Not checked: touch, other window sizes, balance of the new deck sizes.
