---
id: T103
title: Shield and thruster upgrades add half again
epic: E4
kind: build
status: done
depends_on: [D23]
version: alpha
---

## Goal

From your answer to D23 (8 and 12): an upgrade costs 50 credits, so it has to be worth it.

## Requirements

- Each upgrade of a shield adds 50% of its points.
- Each upgrade of thrusters adds 50% of their evasion.

## Done when

- Tests for one and two upgrades of each.
- Catalogues and proposals say the same.

## Owner note

Evasion should increase based on the bonus, not 50% of the total. E.g. if the evasion is 10%, you increase by 50% of 10%, which is 5%, so the upgraded version is 15%

## Progress log

- 2026-12-25, `main` (not committed): started.

## For you to check

- A shield gains half its starting points per upgrade, rounded up: a Deflector screen goes 2, 3, 4 and a Heavy screen 5, 8, 11. Thrusters gain half their evasion: Vector jets 25%, 38%, 50%.
- **Evasion is capped at 60%**, so upgrading an Afterburner (50%) or Combat thrusters (40%) twice wastes some or all of the second upgrade. Say whether to raise the cap.
- Weapons (+1 damage), reactors (+1 energy a second, +2 cap) and cargo bays (+15) are as they were. Say if any of them isn't worth 50 credits either.

## Progress log

- 2026-12-25, `main` (not committed): shield and thruster upgrades add half of the base. `npm test` 368 passed, typecheck clean.
- 2026-12-25, `main`. Started implementation.
- 2026-12-25, `main`. Verified the existing base-relative upgrade rule, including Drift fins at 10%, 15% and 20%. Added first-level tests for Emergency bubble and Micro-jets and a generated upgrade table linked from both proposal lists. Kept the 60% total cap. Typecheck and 409 tests passed. No gameplay change.
