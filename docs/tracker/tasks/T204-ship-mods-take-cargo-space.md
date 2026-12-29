---
id: T204
title: Make ship mods take cargo space
epic: E2
kind: build
status: done
depends_on: []
version: beta
---

## Review brief

**Keep one shared cargo unit per ship mod?** I recommend it. Of 3,000 beta offers, every ship could carry the starting mod and fuel with at least four units left. 1,987 could add 12 ammo without unloading fuel. The check measures space alone. Human balance and the feel of a crowded hold remain open.

Acceptance keeps the one-unit rule. A mod must fit after its effects apply, including changes to ammo size or capacity. A capacity mod cannot be sold or discarded if doing so would overload the hold. D01 still allows rearranging modules temporarily while docked. Unload cargo in Ship or decline the reward.

On seed 3, choose the first ship and the credits bonus. Buy Overclocked coils, then eight ammo in Goods. Hover Cargo. Sell the coils on Outfit to reopen the last slot.

![Seed 3 with the starting mod](../../design/pictures/t204-start.png)
![Two mods and eight ammo fill the hold](../../design/pictures/t204-full.png)
![Selling the coils restores a slot](../../design/pictures/t204-sold.png)

On seed 83, choose the second ship. Weak-point charts reduce capacity as well as using a slot. Open Ship, dump two fuel, then take the bonus.

![Charts would overload the hold](../../design/pictures/t204-blocked.png)
![The charts fit exactly after unloading](../../design/pictures/t204-taken.png)

## Goal

Ship mods compete with fuel, ammo and trade goods for cargo space.

## Requirements

- Each ship mod the player owns takes cargo space. Suggestion: one unit each.
- Reject buying or claiming a ship mod that doesn't fit, and say why. Rewards and events let the player make room or turn it down. Never drop one silently.
- Cover the starting ship mod, so every generated ship starts within capacity.
- Losing cargo capacity can't leave the ship overfull.
- A thrown-away ship mod frees its space.
- Check that early runs still have room for fuel and ammo, with `npm run sim`.

## Done when

- Tests cover exactly enough space, one too few, every way of getting a mod and the starting ships.
- The cargo readout includes ship mods, shown in the browser with screenshots.
- `npm test` and `npm run typecheck` pass.

## Progress log

- 2026-12-29, `main`. Auditing all ship mod acquisition and capacity checks for the suggested one cargo unit per mod.
- 2026-12-29, `main`. Counted each mod in shared cargo, checked capacity and ammo effects on acceptance and removal, updated offers and manifest. Preserved D01 and corrected stale T183 status in AGENTS.md. New regression tests failed first. Chrome seeds 3 and 83 verified full holds, sale and unloading for a bonus. npm run sim and --runs showed 0 of 3,000 overloaded. Typecheck, build and 653 tests passed. Existing bundle warning and a nonfatal Vite socket conflict during overlapping simulator checks. No human playtest.
