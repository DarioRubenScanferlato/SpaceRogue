---
id: T199
title: Add fights against more than one enemy ship
epic: E4
kind: build
status: todo
depends_on: []
version: beta
---

## Goal

Let some fights have more than two ships: the player against two or more enemies.

## Requirements

- A battle can hold several enemies, each with its own hull, reactor, shields, weapons and status effects. The fight is won when all are destroyed.
- The player aims each gun at a ship or a drone, as with drone targeting (T82). A gun moves to another target when its own dies.
- Enemy fire, escape, Overheat, exposed cores, attack countdowns and rewards work with several enemies.
- A multi-enemy fight is about as hard as a single fight at the same place in the act. Lower each ship's strength as needed, and show it with `npm run sim` on matched seeds.
- Only some fights have several enemies. The same seed gives the same fights.
- The screen fits every ship and stays readable.

## Done when

- Fights with two and three enemies can be played to victory, defeat and escape in the browser, with screenshots.
- Tests cover targeting, a target dying, rewards and determinism.
- The sim report compares win rate and hull lost against single-enemy fights at the same rating.
- `npm test` and `npm run typecheck` pass.
