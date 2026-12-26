---
id: T110
title: Install purchases automatically and explain shop space limits
epic: E2
kind: build
status: done
depends_on: [T64]
version: alpha
---

## Goal

Let players buy modules that fit on board or in cargo.

## Requirements

- Use the [shop placement rules](../../design/run-start.md#buying-a-module) at the space port and map shops. Recheck after each edit.
- Keep affordability separate. A failed purchase leaves credits, stock and ship unchanged.

## Done when

- Test rotation-only fits, full cargo with a grid fit, exact cargo capacity, a fragmented grid, an impossible shape and both destinations full.
- In both shops, buy into cargo, reinstall the module, and rearrange a ship to turn a warning into an automatic installation.

## Progress log

- 2026-12-25, `main`. Started implementation.
- 2026-12-25, `main`. Both shops now check rotated grid placements, cargo, and legal rearrangements in order. Added rejection and boundary tests. Chrome seeds 6 and 5 verified buying into cargo and installing later, then moving the bay to clear a warning and buying directly onto the grid in each shop. Typecheck and 408 tests passed.
