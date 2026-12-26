---
id: T35
title: Piercing shots
epic: E4
kind: build
status: done
depends_on: [T28]
version: alpha
---

## Goal

Shots that skip shields.

Size: small.

## Requirements

- Piercing as written in [assumed mechanics](../../content/modules/README.md#assumed-mechanics).

## Done when

- Tests: a piercing shot leaves shields untouched; plating still applies.

## Progress log

- 2026-12-24, `main` (not committed): started.
- 2026-12-24, `main` (not committed): piercing shots skip shields and plating still applies. Lancer interceptor uses it. No weapon the player can buy pierces (D23, item 15). `npm test` (178) and typecheck passed.
