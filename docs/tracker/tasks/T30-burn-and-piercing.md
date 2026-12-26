---
id: T30
title: Burn
epic: E4
kind: build
status: done
depends_on: [T28]
version: alpha
---

## Goal

Damage over time.

Size: medium.

## Requirements

- As described in [assumed mechanics](../../content/modules/README.md#assumed-mechanics).

## Done when

- Tests: shields stop new burn stacks; burn stops when the battle ends.

## Progress log

- 2026-12-24, `main` (not committed): started.
- 2026-12-24, `main` (not committed): burn on either ship, as written; shields stop new stacks, and it ends with the battle. Cinder moth uses it. `npm test` (178) and typecheck passed; seen in headless Chrome. No weapon the player can buy burns (D23, item 15).
