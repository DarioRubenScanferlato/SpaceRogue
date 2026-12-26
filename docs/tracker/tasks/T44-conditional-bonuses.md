---
id: T44
title: Conditional bonuses
epic: E4
kind: build
status: done
depends_on: [T28]
version: alpha
---

## Goal

Extra damage while a condition holds.

Size: medium.

## Requirements

- Conditional bonus as written in [assumed mechanics](../../content/modules/README.md#assumed-mechanics).

## Done when

- A test for each of the three conditions, on and just off.

## Progress log

- 2026-12-24, `main` (not committed): started.
- 2026-12-24, `main` (not committed): No-shields condition added with the Flechette rack (approved, now sold); below-half and full-store were already tested. Ward hammer scales with shields rather than being one of the three conditions and is not in the game. `npm test` 222 passed, typecheck clean, port card checked in headless Chrome.
