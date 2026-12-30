---
id: T221
title: Upgrade a module when another copy is obtained
epic: E2
kind: build
status: todo
depends_on: []
version: beta
---

## Review brief

Buying or claiming a module you already own now upgrades it where it is, for the offer's price. The card shows the changes first, and with two copies you pick one.

One question, because duplicates no longer pile up as spares: what should the dealer at the last station count as a spare gun? Today it still takes any two of your guns if you own three, so you need three guns that are different, or copies of a gun already at its last level. I suggest keeping that rule.

![A shop offering a copy of the Vector jets](../../design/pictures/t221-before.png)
![The same shop after buying it](../../design/pictures/t221-after.png)
![A free copy when two are owned](../../design/pictures/t221-claim.png)
![Picking which one to upgrade](../../design/pictures/t221-pick.png)

## Goal

Getting a second copy of a module you own upgrades that module.

## Requirements

- Buying or claiming a copy of an owned module upgrades it one level instead of adding a second one. This covers shops, fight rewards, events and port bonuses.
- Show before taking it that the copy upgrades, and what changes. The upgraded module stays where it is.
- With several matching copies installed or packed, say which one is upgraded. Suggestion: the player picks.
- When the module can't be upgraded further, or has no upgrade, the copy is added as a normal module. Upgrades that need more cells don't apply.
- Keep the station exit that takes two spare guns reachable. If duplicates no longer make spares, ask the owner what counts as spare.
- Owned duplicates from a ship's start or an earlier action stay as they are.

## Done when

- Tests cover buying and claiming a copy, the last level, several matches, exact credits and determinism.
- A duplicate is bought and claimed in the browser, with before and after screenshots.
- `npm test` and `npm run typecheck` pass.

## Owner note

we should never find a scenario in which we have a packed module and one installed that are identical, since getting a copy of the same module should upgrade, rather than create a copy. other than that, looks good

## Progress log

- 2026-12-30 (`main`): claimed and built. `upgradeTargets` and `claimModule` in `src/game/port.ts` are used by shop buys, blueprints, port bonuses, event offers, the drift trader, fight prizes and salvaged modules. `src/scenes/copies.ts` shows the change and the picker. Station rewards that add edge cells are left as they were. A refitted copy from the drift trader raises an owned one by one level. `npm test` 748 passed, `npm run typecheck` clean. Browser: bought a copy in a real run (seed 155), and claimed one with the picker on a staged copy of the game. Not checked in the browser: the fight reward, event and blueprint screens. Whole-run sims were not rerun.
