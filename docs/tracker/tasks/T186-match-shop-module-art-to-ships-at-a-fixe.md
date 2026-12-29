---
id: T186
title: Match shop module art to ships at a fixed cell scale
epic: E8
kind: build
status: done
depends_on: []
version: beta
---

## Review brief

Shop and blueprint previews use the fitted machinery and paint of your selected ship. Offer cells stay at 32 pixels, with fine grid lines and an occupied count. A module keeps its gaps. The ship itself has a separate zoom based on its hull. Hover or click the offer to trace its perimeter and see all effects.

Seed 95, first ship and third bonus. Buy the right-hand Armoured hold and compare the four cells to the preview. Seed 39 shows the widest weapon.

Can you distinguish empty cells from occupied ones at a glance? I recommend keeping this grid contrast so it stays visible without covering the ship colours. Acceptance covers the module previews. T187 handles the wider shop layout.

![Previous shop art for seed 95](../../design/pictures/t186-before.png)
![One cell, six cells and four cells on the same grid](../../design/pictures/t186-shop95.png)
![Perimeter of the L-shaped Armoured hold](../../design/pictures/t186-pinned.png)
![The hold installed on the lower left of the deck](../../design/pictures/t186-installed.png)
![Four-cell-wide Siege lance alongside the single-cell Needle laser](../../design/pictures/t186-shop39.png)

## Goal

Let players judge how a module will fit on their ship before buying it.

## Requirements

Match the ship’s pixel art, palette, materials and lighting using approved modules. Use a consistent size per grid cell across offers. Preserve occupied cells, gaps and orientation. Give large shapes enough room without shrinking them to fit their cards. A subtle grid overlay is one option for making cell boundaries readable.

## Done when

Compare a single-cell, large and irregular module side by side. Verify equal cell sizes, legible edges, no clipping and matching footprints after installation. Include in-game screenshots of offers and installed modules.

## Progress log

- 2026-12-27, `main`. Started implementation.
- 2026-12-27, `main`. Chrome compared seeds 95, 39 and 10. Verified the same Armoured hold installed and the largest weapon kept its cell size. Tested preview bounds for every beta shop module. Typecheck, build and suite passed. No new content or game rules.
