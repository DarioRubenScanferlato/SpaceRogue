---
id: T269
title: Stagger multicast shots so each reads as a hit
epic: E4
kind: build
status: done
depends_on: []
version: beta
---

## Review brief

**What changed.** The shots of a volley now leave 0.1 s apart, for your weapons and enemy weapons, in the battle rules. Each shot has its own projectile and its own number, and later numbers in a volley sit higher so you can count them. The ammo "needles" look drew three needles for every shot, which read as three hits; it now draws one.

**Choices to check.**
- A volley that has started finishes even if the gun is stunned or runs dry. You paid for it.
- Shots still to come are lost when their target, or the ship firing them, is destroyed. They don't jump to another ship.
- Balance moved very little: over 600 whole runs per policy, win rates shift by under 1 point. Flechette rack went from 14 to 18 wins in 37 runs, too few to mean much.

Not checked: touch and other window sizes, and how it feels with sound. The captures use a staged fight that gives the gun 4 shots.

**Question.** Is each shot easy enough to count, also at 4×? Suggested: accept, and ask for wider spacing only if it isn't.

![Normal speed](../../design/pictures/t269-volley.png)
![4× speed](../../design/pictures/t269-fast.png)
![Beam weapon](../../design/pictures/t269-beams.png)

## Goal

A multicast weapon visibly fires more than once. Today you can't tell that it fires twice.

## Requirements

- Owner request (2026-12-30): "for multicast weapon, delay shots by 0.1 seconds and make them look like separate hits. Right now you can't tell the weapon is firing twice".
- Each shot after the first in a volley follows the one before it by 0.1 seconds.
- Each shot is drawn as its own projectile with its own impact, miss and damage number. This holds for your weapons and enemy weapons.
- The energy or ammo cost stays one charge per volley. Each shot keeps resolving on its own, as today.
- Suggested: do the delay in the battle rules, so what you see is what happens, and replays stay deterministic.

## Done when

- Fixed-seed tests show shots landing 0.1 seconds apart, unchanged volley cost, and sensible results when the target or the firing weapon is lost mid-volley.
- In the beta browser build, a multicast weapon shows separate shots and hits at normal and 4× speed. Include in-game captures.
- Run `npm test` and `npm run typecheck`.

## Progress log
- 2026-12-30, `main`. Claimed.
- 2026-12-30, `main`. Volleys leave one 0.1 s step apart in src/game/battle.ts, shot events carry their place in the volley, BattleScene stacks their numbers and the needles look draws one needle a shot. Added src/game/volley.test.ts and updated tests that expected a whole volley in one step. npm test (831) and typecheck pass. Muted headless Chrome captures at 1x and 4x from a staged four-shot gun. npm run sim -- --runs compared with and without the stagger: under 1 point difference. Not checked touch, other window sizes.
