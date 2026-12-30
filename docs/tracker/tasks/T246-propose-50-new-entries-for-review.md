---
id: T246
title: Propose 50 new entries for review
epic: E5
kind: build
status: in_review
depends_on: []
version: beta
priority: high
---

## Review brief

[Review pending revisions](http://localhost:5180/#/approvals/revised) or [open all 50 Batch 10 entries](http://localhost:5180/#/wiki/batch-10). Expand **Previous versions and feedback** to compare each change. Your votes on unchanged proposals still stand.

- **Black card** is now a ship mod. I suggest Uncommon at 25 credits. Carrying it takes a cargo slot and adds one Rare module to each shop.
- **Loaned legend** is now an event. Borrow the displayed Legendary module and pay 30 credits at any shop this act to keep it, or return it at the station.
- Both starting versions remain rejected in the revision history. Heirloom gun, Bare and fast and Gunpowder deck keep your approvals. Factory fresh and Trophy claws stay rejected.
- **Foundry twins** has shorter copy. In Batch 09, **Spare barrel** drops the movement explanation, **Crate hooks** moves to Uncommon, **Box of bolts** allows any quantity across four goods and **Gunner’s advance** trades deck space and ammo for an extra shot.

Should the other post-fight bonuses get another pass? I suggest judging these first. Should approved events that use new deck rules proceed to implementation? I suggest starting with sealed and new edge cells.

Accepting this task closes the writing pass. Each proposal still needs its own verdict. No implementation, artwork, feasibility tests or balance trials.

## Goal

Give the owner one new batch of 50 text-only proposals across modules, ship mods, bonuses and random events (T156).

## Requirements

- Check for new ratings, flags and comments. Apply actionable feedback and [reissue changed proposals](../../content/README.md#revising-content) (T261). Keep trade-offs simple and useful during ordinary runs.
- Give each proposal its own wiki entry and follow the catalogue format, including rarity where applicable.
- Start changed designs with fresh review fields. Keep owner feedback on its original version. Leave the new verdict and score to the owner. Rejection automatically scores 1.
- No implementation or artwork.

## Done when

- The tracker shows 50 individually reviewable new entries in one batch, with all four categories represented.
- Verify the rendered cards, link the batch in the review brief and run npm test and npm run typecheck.

## Owner note

ok the random events suck ass. Stop doing lame events that just trade 2 resources - make them completely different. I want events that may directly affect your build, e.g. new unique items, events that modify your existing grid (e.g. with modifiers, reserved cells, expansion, reduction), event that change the currently equipped modules, etc.
Also the starting bonuses you proposed are lame

## Progress log

- 2026-12-29, `main`. Write a text-only ninth batch of 50 proposals with explicit costs and trade-offs.
- 2026-12-29, `main`. Published Batch 09 for local review. Chrome found 50 unique pending cards, each with verdict and comment controls, and no art. Typecheck and 679 tests passed. Owner to rate proposals. No game implementation or balancing.
- 2026-12-30, `main`. Owner rejected Batch 09's events and bonuses. Write Batch 10: build-changing events and stronger starting bonuses.
- 2026-12-30, `main`. Added Batch 10 (20 events, 12 starting bonuses, 9 ship mods, 9 modules). Headless Chrome showed 50 pending cards. `npm test` (687) and typecheck passed. Not checked: balance, feasibility of each new mechanic. Owner to rate.
- 2026-12-30, `main`. Apply Batch 09 and 10 comments and reissue changed proposals under T261.
- 2026-12-30, `main`. Reissued four Batch 09 and eight Batch 10 entries with earlier text and feedback in each card. A second Heirloom gun revision applies the new Overpowered flag and cooldown comment. Chrome showed 50 cards per batch and 12 text-only revisions. Typecheck and 811 tests passed. No gameplay or balance trials. Next, review [the revised entries](http://localhost:5180/#/approvals/revised) individually.
- 2026-12-30, `main`. Propagating new owner comments on Black card and Loaned legend during the Ready scan.
- 2026-12-30, `main`. Moved Black card to ship mods and Loaned legend to events, with both rejected drafts and comments preserved. Chrome verified the [revisions](http://localhost:5180/#/approvals/revised), all 50 text-only Batch 10 entries and this review brief. Typecheck and 811 tests passed. Pending individual verdicts. No game changes or balance trials.
