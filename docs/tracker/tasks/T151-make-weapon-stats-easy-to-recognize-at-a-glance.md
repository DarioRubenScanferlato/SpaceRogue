---
id: T151
title: Make weapon stats easy to recognize at a glance
epic: E9
kind: build
status: done
depends_on: [T127]
version: beta
---

## Goal

Make weapon stats easy to recognize at a glance.

## Requirements

Pair readable numbers with consistent icons and graphics for damage, shots, timing, power, ammo and special effects. Use the same visual language across offers, inspection and battle.

## Done when

Compare slow, rapid, multi-hit and status weapons side by side. Verify units and meaning remain clear without relying on colour alone.

## Progress log

- 2026-12-26, `main`. Started implementation.
- 2026-12-26, `main`. Added labelled pixel icons and volley metrics to beta offers, hover inspection and combat. Chrome seeds 154, 634 and 2 covered rapid, slow, multi-shot and status weapons. [Evidence](../../design/combat.md). Typecheck and 483 tests passed. Crowded battle rows keep hover details.
