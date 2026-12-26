---
id: T102
title: Cheapest modules get energy first, and hits pick a shield at random
epic: E4
kind: build
status: done
depends_on: [D23]
version: alpha
---

## Goal

From your answer to D23 (6 and 7).

## Requirements

- As a fight starts, weapons get energy first, the one that draws least before the others. Then the other modules, the same way. Ties are settled by the seed.
- A hit on a ship with several shields up takes its damage from one of them at random.

## Done when

- Tests for both, with the same seed giving the same result.

## Progress log

- 2026-12-25, `main` (not committed): started.
- 2026-12-25, `main` (not committed): done.
