---
id: T279
title: Swap two modules on the grid
epic: E2
kind: build
status: in_review
depends_on: []
version: beta
---

## Review brief

Pick up a module, then click another one: they trade places. It works at a port, at a rest stop and in the pinned ship panel, never in a fight.

- Each module takes a spot over the other's old cells. It may turn or use a free cell beside it when the shapes differ.
- Hover the other module to see where both would go, in green. Red means they can't.
- If they can't, nothing changes and the game says why, for example "W cells only accept weapons."
- Upgrades, reactor and power setting stay with the module.

**The catch:** with a module picked up, clicking a different one now swaps instead of picking that one up. To pick another, first click outside the deck, or press **Let go** in the ship panel.

![Before the swap: both new places are outlined](../../design/pictures/t279-port-preview.png)

![After the swap at a port](../../design/pictures/t279-port-swapped.png)

![After the swap in the ship panel](../../design/pictures/t279-panel-swapped.png)

![A swap that isn't allowed](../../design/pictures/t279-panel-refused.png)

The refused case is staged by marking the weapon's cells as weapon cells.

### Not checked

Swaps between different shapes are covered by tests only; the browser check swapped two three-cell modules. I did not play a swap at a rest stop in the browser; a test covers it.

### Question

**Should one click swap, or should swapping need a Swap button first?** Suggested: keep one click, and change it if you swap by mistake.

Accepting this task keeps the one-click swap.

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

## Progress log
- 2026-12-30, `development`. Swap two modules by clicking one and then another, at a port, rest stop and in the pinned ship panel.
- 2026-12-30, `development`. Added swapModules (src/game/port.ts), swapSpots (src/game/ship.ts), src/game/swap.test.ts (8 tests) and swap clicks with a preview in PortScene and the ship panel, plus a Let go button there. Browser (muted): swapped at a port and in the ship panel, and tried one refused swap in each. npm test and typecheck pass.
