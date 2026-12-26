---
id: T42
title: Rest stops
epic: E5
kind: build
status: done
depends_on: [T02, D02]
version: alpha
---

## Goal

Recovering on the way, rearrange modules.

## Requirements

- As D02 says.

## Done when

- Hull never exceeds maximum.
- Hull health increases after resting at rest stop
- A player can rearrange modules at rest stop, and leave with modules in a different order.
- A player can gain a resource by exploring at a rest stop.
- A player can't both rest and explore at a rest stop, they must pick one.
- Played in a browser.

## Owner note

Great

## Progress log

- 2026-12-24, `main` (not committed): rest stops repair 30% or explore, and modules can be moved. Amounts are in `src/content/rest.ts`, my first guesses. `npm test` and `npm run typecheck` passed. In headless Chrome: explored, was refused a rest, moved a module and left. Nothing damages the hull yet, so repair is covered by tests only.
