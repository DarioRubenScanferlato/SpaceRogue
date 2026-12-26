---
id: T24
title: Battle nodes, rewards and run over
epic: E3
kind: build
status: done
depends_on: [T21, T22]
version: alpha
---

## Goal

Arriving at a battle node starts a battle, and it has consequences.

## Requirements

- A `battle` stage in the run state. Travel is rejected until it ends.
- Hull, fuel and ammo carry over to the run. Energy doesn't.
- Winning gives the rewards; what doesn't fit in cargo is lost.
- Hull 0 ends the run.
- The out-of-fuel check happens after the node is resolved.

## Done when

- Run tests for winning, losing, rewards into a full cargo bay, and running out of fuel after a win.

## Progress log

- 2026-12-24, `main` (not committed): started, with the rest of the first battle slice.
- 2026-12-24, `main` (not committed): done, tested in `src/game/encounter.test.ts`.
