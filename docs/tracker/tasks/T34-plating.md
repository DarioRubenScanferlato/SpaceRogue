---
id: T34
title: Plating
epic: E4
kind: build
status: done
depends_on: [T26, D14]
version: alpha
---

## Goal

Damage reduction on each shot.

Size: small.

## Requirements

- Plating as written in [assumed mechanics](../../content/modules/README.md#assumed-mechanics).

## Done when

- Tests: plating against a 1-damage shot and a large one; it doesn't reduce burn.

## Progress log

- 2026-12-24, `main` (not committed): started.
- 2026-12-24, `main` (not committed): enemy plating, tested against 1-damage and large shots; burn ignores it. Ore crawler has it. The player has none: no module gives it yet. `npm test` (178) and typecheck passed.
