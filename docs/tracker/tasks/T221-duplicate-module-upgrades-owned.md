---
id: T221
title: Upgrade a module when another copy is obtained
epic: E2
kind: build
status: done
depends_on: []
version: beta
---

## Review brief

You answered A, so a module that couldn't improve yours is no longer offered. Shops, re-rolls, port bonuses, blueprints, fight prizes and events swap it for another one, without changing anything else a seed rolls. If you come to own it after it was put on offer, taking it says "You have one, and it can't be upgraded". This replaces the requirement that such a copy is added as a spare.

Two consequences: you can no longer run two drone ports of one kind or stack two identical upgrade modules, and three spare guns for the last station's dealer must be three different guns or lower-level ones. The three station rewards can still be taken twice. I suggest accepting.

![A shop after buying, with no card for anything already owned that can't be upgraded](../../design/pictures/t221-shop-now.png)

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

A

## Decided (was Needs from you)

You asked that an installed module and an identical packed one should never happen. Copies now upgrade in every case where an upgrade exists. Two cases are left, and the requirements above say the copy is added:

1. **The module has no upgrade:** all 6 drone ports, all 9 upgrade modules (Punch die, Fast fuse and the rest) and the Sensor mast.
2. **Your copy is already at its last level.**

What should a second copy do there?

- **A. Never offer it.** Shops, rewards and events leave out modules you can't improve. You can't run two drone ports of one kind or stack two identical upgrade modules.
- **B. Offer it, but sell it on the spot** for half its price, in credits.
- **C. Keep it as now** for modules with no upgrade, so two drone ports stay possible, and apply A to maxed modules.

I suggest C. Separately, the three station rewards (Outrigger battery, Keel bunker, Vane reactor) can be taken twice today. T258 covers what a second one does, so I have left them.

## Progress log

- 2026-12-30 (`main`): claimed and built. `upgradeTargets` and `claimModule` in `src/game/port.ts` are used by shop buys, blueprints, port bonuses, event offers, the drift trader, fight prizes and salvaged modules. `src/scenes/copies.ts` shows the change and the picker. Station rewards that add edge cells are left as they were. A refitted copy from the drift trader raises an owned one by one level. `npm test` 748 passed, `npm run typecheck` clean. Browser: bought a copy in a real run (seed 155), and claimed one with the picker on a staged copy of the game. Not checked in the browser: the fight reward, event and blueprint screens. Whole-run sims were not rerun.
- 2026-12-30, `main`. Reopened by the owner note. Checked every path that adds a module: all use `claimModule`, so identical pairs only come from copies with no upgrade. That needs an owner choice. No code changed.
- 2026-12-30, `main`. The owner answered A: never offer a module that cannot improve what you own. Claimed.
- 2026-12-30, `main`. Built answer A: `offerable` and `usable` in `src/game/port.ts`, applied to every draw, to `claimModule` and to `purchaseDestination`. Tests in `copies.test.ts`. `npm test` 766 passed, typecheck clean. Chrome: re-rolled, bought and left the port on seed 155. The refusal card was not seen in the browser, only tested. Whole-run sims were not compared.
