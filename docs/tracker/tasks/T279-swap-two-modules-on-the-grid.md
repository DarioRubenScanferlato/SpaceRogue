---
id: T279
title: Swap two modules on the grid
epic: E2
kind: build
status: todo
depends_on: []
version: beta
---

## Goal

You can exchange two installed modules in one move instead of packing one away first.

## Requirements

- Owner request (2026-12-30): "allow users to swap modules on the grid (if the space allows it)".
- A swap happens only when both modules fit afterwards, without overlapping anything else or breaking a reserved cell (T147). Otherwise nothing changes and the game says why.
- Swapping works wherever modules can be moved now: at a port and at a rest stop, on the deck and in the pinned ship panel. No changes during a fight (D48, D51).
- A swapped module keeps its upgrades, its reactor and its power setting. Adjacency effects follow the new places.
- Suggested: with a module selected, clicking another one swaps them. Each takes the other's place, and may turn or use free cells beside it when the shapes differ.

## Done when

- Tests cover equal shapes, different shapes that fit only with a free cell or a turn, one cell too few, and a reserved cell.
- In the browser, swap two modules at a port and in the ship panel, and try one swap that can't fit. Include screenshots.
- Run `npm test` and `npm run typecheck`.
