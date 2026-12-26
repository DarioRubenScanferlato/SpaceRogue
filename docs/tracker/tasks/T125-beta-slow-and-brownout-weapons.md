---
id: T125
title: Make Slow and Brownout playable with the Tar launcher and Leech beam
epic: E4
kind: build
status: done
depends_on: [T83, T84, D08]
version: beta
---

## Goal

Playtest the two approved weapons whose effects are complete while the other beta effects await D39. T124 covers the whole set and their interactions.

## Requirements

- Sell the approved Tar launcher and Leech beam only in beta. Match their weapon catalogue entries.
- Show a distinct icon and describe the effect, its strength, duration and target in the shop.

## Done when

- Test real shots and resource costs, and confirm neither weapon enters alpha stock.
- Buy and fire each weapon in a seeded browser run.

## Progress log

- 2026-12-25, `main`. Started implementation.
- 2026-12-25, `main`. Added the Tar launcher and Leech beam to the beta pool with descriptions, sprites, shot styles and wiki art. Typecheck and 451 tests passed, including rotation and alpha exclusion. In Chrome bought and fired both on seeds 21 and 13, verifying ammo use, Slow and Brownout timers.
- 2026-12-25, `main`. The final wiki check rejected a combined status and version. Kept the standard In game status and marked Beta separately.
