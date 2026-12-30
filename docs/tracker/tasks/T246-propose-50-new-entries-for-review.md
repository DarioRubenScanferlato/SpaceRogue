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

[Review all 50 proposals in Batch 10](http://localhost:5180/#/wiki/batch-10): 20 events, 12 starting bonuses, 9 ship mods and 9 modules. It replaces the direction of Batch 09's events and bonuses, whose verdicts stay as you left them.

Every event now changes your build: the deck's shape, a fitted module, or a unique item only that event gives. Outcomes are fixed and shown before you choose. The bonuses are space port bonuses that change how the whole run plays.

I suggest looking first at **Foundry twins**, **Hull barnacle**, **Vow of one gun**, **Trophy claws** and **Chain reaction**.

Two questions:

1. Batch 09 called its bonuses post-fight choices, and your note says starting bonuses. I wrote starting bonuses. Did you want post-fight ones reworked too? I suggest judging these first.
2. Several events need new deck rules (sealed, reserved and charged cells). Are you happy to build them if you like the events? I suggest yes, starting with sealed and new edge cells, which most of these events use.

Text only, with provisional numbers. No art, balance trials or implementation.

## Goal

Give the owner one new batch of 50 text-only proposals across modules, ship mods, bonuses and random events (T156).

## Requirements

- Read the latest owner ratings and comments. Keep trade-offs simple and useful during ordinary runs.
- Give each proposal its own wiki entry and follow the catalogue format, including rarity where applicable.
- Start changed designs with fresh review fields. Keep owner feedback on its original version. Leave approval and scoring to the owner.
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
