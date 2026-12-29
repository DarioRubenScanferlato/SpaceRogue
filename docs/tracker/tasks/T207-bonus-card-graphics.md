---
id: T207
title: Give each starting bonus card a graphic
epic: E8
kind: build
status: done
depends_on: []
version: beta
---

## Review brief

All ten starting bonus types have illustrations. Seven new icons use the ship palette, while modules, blueprints and ship mods show their own art. The same icons carry into act rewards. These are seeded offers shown directly in the port, including the Blockade reward shortcut. Click Take this to enter the shop. I recommend keeping the illustrated layout. Tested at 1280×720.

![Trade goods, extra fuel and an installed module preview.](../../design/pictures/t207-set0.png)
![Ship mod, bounty target and credits.](../../design/pictures/t207-set3.png)
![Blueprint, module and grid expansion.](../../design/pictures/t207-set5.png)
![Act 2 reward with maximum hull, upgrades and grid expansion.](../../design/pictures/t207-set7.png)

## Goal

Each of the bonus choices at the start of a run has a picture of what it gives.

## Requirements

- Every possible starting bonus has its own graphic, such as a free upgrade, fuel or extra credits.
- Match the procedural ships and stations in scale, palette and shading.
- Keep the cards' text readable.
- Suggestion: reuse the graphics on the reward cards between acts.

## Done when

- Every bonus in the pool shows a distinct graphic, with screenshots of them all.
- `npm test` and `npm run typecheck` pass.

## Progress log

- 2026-12-29, `main`. Started implementation.
- 2026-12-29, `main`. Checked all ten seeded bonus kinds and took a reward in Chrome. Typecheck and 640 tests passed.
