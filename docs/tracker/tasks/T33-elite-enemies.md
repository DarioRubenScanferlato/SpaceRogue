---
id: T33
title: Elite enemies
epic: E4
kind: build
status: done
depends_on: [T31, P02]
version: alpha
---

## Goal

Wooden frigate and Pyre carrier.

## Requirements

- The half-hull behaviour changes.
- Rewards include a module or item offer the player can turn down.

## Done when

- The simulator report matches the expectations in [enemies](../../content/enemies.md#level-3), or the entries are updated.

## For you to check

![The frigate's offer, with a hold too full to take it](../../design/pictures/t33-offer.png)

In the picture the frigate's hull was lowered to 4 for the test only.

1. Your D23 answers settled the two things I would have asked: elites now come in the last layers (T101), and you can jettison cargo to take a module (T105).
2. The Wooden frigate still needs your review on the [enemies page](../../content/enemies.md#wooden-frigate).

## Progress log

- 2026-12-24, `main` (not committed): the Warden frigate is now the Wooden frigate, from your comment on it. It needs your review again.
- 2026-12-25, `main` (not committed): started.
- 2026-12-25, `main` (not committed): both elites are in, with double burn on the frigate, the changes below half hull, and a module or item offer after a win. `npm test` and typecheck passed. `npm run sim` now has an elite table. One starting weapon: frigate 0% won, carrier 22%, as the entries expected. With a Slug cannon, the frigate takes about 15 s and 14 hull (the entry said 18 s and 20), and the carrier about 15 s and 11 hull, or 4.5 with a Deflector screen. Both offer screens seen in headless Chrome and the item taken; taking a module was tested in the rules only.
