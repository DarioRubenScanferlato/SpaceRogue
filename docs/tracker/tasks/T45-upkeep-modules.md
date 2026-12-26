---
id: T45
title: Upkeep modules
epic: E4
kind: build
status: done
depends_on: [T21, D14]
version: alpha
---

## Goal

Modules that drain energy while powered.

Size: medium.

## Requirements

- Upkeep as written in [assumed mechanics](../../content/modules/README.md#assumed-mechanics).

## Done when

- Tests with stored energy running out and recovering.

## Progress log

- 2026-12-24, `main` (not committed): started.
- 2026-12-24, `main` (not committed): upkeep is paid before anything charges, in full or not at all. Tests cover stored energy running out and recovering. `npm test` (164) and `npm run typecheck` passed. Seen in headless Chrome. My picks are in D23.
