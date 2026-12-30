---
id: T156
title: Revise reviewed item proposals for the next rating pass
epic: E7
kind: build
status: done
depends_on: [T139]
version: beta
---

## Review brief

**Accept the proposed rarities across the earlier batches?** I recommend keeping the [T132 examples and rarity guide](../../design/rarity.md) as the reference. All 208 item and module cards now have one label. I added 178 and kept 30 existing labels, including Powder room at Uncommon. No reviews, ratings, comments, batches, prices, gameplay or artwork changed.

- Common (65) covers basics such as Deflector screen. Uncommon (82) includes Tar launcher and Targeting array.
- Rare (48) includes Arc net, Surge lattice and Flywheel barrier. Legendary (7) includes Hair-trigger relays, which change the opening of every fight, and Exit Interview, which lets the player choose enemy equipment.
- Unique (6) retains the existing special proposals. Catalogue counts do not set drop rates.

[Batch 03](http://localhost:5180/#/wiki/batch-03) retains separate ratings for Clean-hands rebate and Manifest reader. The later Heat reclamator conversion superseded Heat rivets. Recycler still pays scrap for accumulated damage. Seven entries are already in game and Slip-drive coil stays rejected. Acceptance covers the labels only. The effect of rarity on live offers remains untested.

## Goal

Revise reviewed item proposals for the next rating pass.

## Requirements

Follow the owner comments on Survey warrant, Cold rivets and Dented recorder. Separate the shop effects and strengthen each. Offer fresh replacement proposals for rejected entries, retaining original reviews.

## Done when

Catalogue the alternatives for separate ratings. No implementation or art before confirmation.

## Owner note

Don't retain original reviews if you changed an item. I reviewed a bunch of batches. In the new batch, you should add 50 new items to review (modules, ship mods, bonuses, random events). Also add a task, and update wiki to introduce the mechanic of "Plasma" weapons, that can store energy continuously up to a cap and are released manually. When they are released, they have different effects and deal damage based on energy stored up to that point

## Progress log

- 2026-12-26, `main`. Started implementation.
- 2026-12-26, `main`. Added Review batch 03 to the item catalogue: Survey warrant split into two stronger items, Heat rivets and Recycler revised per your comments, and four replacements for the other rejected entries of batch 01. No code or art. Needs your ratings.
- 2026-12-29, `main`. Reviewing the earlier proposal batches for the owner’s requested rarity pass.
- 2026-12-29, `main`. Added 178 missing rarity labels across 208 cards and refreshed the Batch 03 summary to reflect later owner feedback. Kept all prior labels, comments and verdicts. Checked nine wiki pages and Batch 03 in Chrome with five rating choices per entry. Fixed field order after the tracker round-trip test caught it. Typecheck and 660 tests passed. No gameplay, new ratings or artwork.
- 2026-12-30, T261. Use the [revision workflow](../../content/README.md#revising-content) for new feedback. Keep previous versions with their own feedback and return edits to [Revised](http://localhost:5180/#/approvals/revised).
