---
id: T174
title: Show the blueprint bonus module and its stats
epic: E9
kind: build
status: done
depends_on: []
version: beta
---

## Review brief

The blueprint card shows the module shape, stats, effects and Scrap cost. Hover for details or click the card to pin them. Only Take this grants the blueprint. Does the cost line make it clear that the module still needs building? I recommend keeping the cost directly above the button. Acceptance covers the preview, with crafting rules unchanged.

Seed 10, first ship. The offered Arc net became the same 12 Scrap blueprint in the shop. Crafting itself was covered by tests.

![Pinned Arc net blueprint before choosing](../../design/pictures/t174-pin.png)
![Matching Build Arc net option after choosing](../../design/pictures/t174-taken.png)

## Goal

Know what the blueprint will grant before choosing a bonus.

## Requirements

Show the actual offered module, its shape and stats before selection. Keep the bonus choice explicit. Any hover details must pin on click and stay visible until a click outside.

## Done when

Compare preview to reward in game. Capture the bonus screen.

## Progress log

- 2026-12-27, `main`. Started implementation.
- 2026-12-27, `main`. Added blueprint footprint, effective base stats, cost and pinnable detail. Chrome confirmed pinning left the choice open and the selected module matched the owned blueprint. Build, typecheck and tests passed.
