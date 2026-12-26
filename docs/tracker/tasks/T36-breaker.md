---
id: T36
title: Breaker shots
epic: E4
kind: build
status: done
depends_on: [T28]
version: alpha
---

## Goal

An answer to strong shields.

Size: small.

## Requirements

- Breaker as written in [assumed mechanics](../../content/modules/README.md#assumed-mechanics).

## Done when

- The example in the rules is a test: 3 damage against 2 shield points.

## Progress log

- 2026-12-24, `main` (not committed): started.
- 2026-12-24, `main` (not committed): Breaker shots, with the Disruptor (approved, now sold) and its 5-second pause on restoring. Four tests, the rule's example among them. `npm test` 226 passed, typecheck clean, port card checked in headless Chrome. Not checked: a Disruptor fight on screen.
