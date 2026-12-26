---
id: T09
title: Allow several reactors at the port
epic: E2
kind: build
status: done
depends_on: [T08]
version: alpha
---

## Goal

A ship can have several reactors, but the port still allows one installed.

## Requirements

- Install and buy more than one reactor ([combat](../../design/combat.md)).
- The last installed reactor still can't be sold or stowed on leaving.

## Done when

- `src/game/port.test.ts` covers two installed reactors.
- Played in a browser: buy a second reactor, place it, leave.
- The note about one reactor is gone from AGENTS.md and run-start.md.

## Progress log

- 2026-12-24, `main` (not committed): the port takes several reactors, and one can be sold while you own another. `npm test` and `npm run typecheck` passed. Bought a second reactor, placed it and left in headless Chrome. Modules don't choose a reactor yet (T27).
