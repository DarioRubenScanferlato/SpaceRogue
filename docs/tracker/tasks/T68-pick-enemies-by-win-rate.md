---
id: T68
title: Pick enemies by how often they are beaten
epic: E4
kind: build
status: todo
depends_on: [T23, T31, D26, D37]
version: beta
---

## Goal

From D13 and D26: balance how enemies appear by how often they win in simulations, in the beta. The alpha picks at random.

## Requirements

- Rate each enemy from the simulator's win rate.
- Say which ratings appear where on the map. Ask the owner first.

## Done when

- Tests with fixed seeds.

## Progress log

- 2026-12-25, `main`. Started implementation.
- 2026-12-25, `main`. Queued the rating and placement proposal in D37 before changing the map. Corrected the stale T93 reactor note in the enemy catalogue. Typecheck and tests passed. No beta map built.
- 2026-12-26, `main`. T126 removed the duplicate unblock request. The decision dependency controls readiness.
