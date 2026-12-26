---
id: T106
title: A better way to share energy when it is scarce
epic: E4
kind: build
status: done
depends_on: [T102, D36]
version: beta
---

## Goal

From your answer to D23 (6): the order in T102 is a first one, and we should come up with a better one.

## Requirements

- Propose one or two ways to the owner before building.

## Done when

- The owner has picked one and it is in the game.

## Progress log

- 2026-12-25, `main`. Started implementation.
- 2026-12-25, `main`. Proposed two opening allocations in D36. Waiting for the owner choice. No gameplay changes. Typecheck and tests passed.
- 2026-12-26, `main`. T126 removed the duplicate unblock request. The decision dependency controls readiness.
- 2026-12-26, `main`. Started implementation.
- 2026-12-26, `main`. Implemented D36 across beta battles. Each reactor spreads the same opening weapon budget in seeded half-unit rounds. Preserved alpha, reactor choices and manual reserve use. Typecheck and 480 tests passed. Chrome seed 2 showed Split beam and Disruptor at 1.5 each. Multiple reactors checked in tests.
