---
id: T43
title: Remaining items and consumables
epic: E5
kind: build
status: done
depends_on: [T31, D05, D38]
version: beta
---

## Goal

The approved items that need battle mechanics.

## Requirements

- Consumables take cargo space.

## Done when

- A test for each effect.

## Progress log

- 2026-12-24: moved to beta on your D05 answer (skip for now, consumables in beta).
- 2026-12-25, `main`. Started implementation.
- 2026-12-25, `main`. Added Plating weave, Bounty licence and Hair-trigger relays to the common item pool with icons, shop descriptions, trade-offs and tests. Regenerated docs, typecheck and 427 tests passed. Bought each separately in Chrome seed 242 and verified the jump, enemy hull and opening volley. D38 awaits consumable reviews. No consumables or extra alpha controls added.
- 2026-12-25, `main`. Started implementation.
- 2026-12-25, `main`. D38 resolved from live reviews. The four approved consumables use one cargo each and are available in the beta Cargo shop. Four new passives including Load-bearing spine are beta-only to preserve alpha seeds. Added sprites, descriptions, wiki status and tests. Docs, typecheck and 458 tests passed. Chrome seeds 4, 8 and 12 covered all purchases and activations, including a Chaff counter correction. Patch kit is unreviewed and rejected entries stay excluded.
