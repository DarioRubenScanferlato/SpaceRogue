---
id: T185
title: Teach the game through a guided tutorial run
epic: E2
kind: build
status: done
depends_on: [T184]
version: beta
---

## Review brief

**Is the next action clear at each step?** Select Tutorial on the home screen. I recommend keeping the route optional. Seed 215 gives everyone the same opening, and normal rules apply throughout. Try Dove of Ashes, Reinforced hull, Vector jets, Leave the port and the red Battle. Move the top blue slider slightly left, then press Space. The guide ends with the first power change and the run continues.

Hover any gold prompt for details. Click it to pin, move away and click outside to dismiss. Acceptance covers this guided opening. I played this path and New Game in desktop Chrome. Other routes and touch input remain untested.

![Ship choice](../../design/pictures/t185-first.png)
![Pinned explanation](../../design/pictures/t185-pin.png)
![Buying equipment](../../design/pictures/t185-shop.png)
![First jump](../../design/pictures/t185-map.png)
![Combat explanation](../../design/pictures/t185-detail.png)
![Prompt cleared after power changed](../../design/pictures/t185-done.png)

## Goal

Let a new player learn by playing a run with contextual tooltips.

## Requirements

Enable Tutorial on the home screen and start a guided run. Explain the next action at the relevant control as the player chooses a ship, equips modules, travels and allocates power in combat. Advance guidance with player actions. Keep tutorial guidance out of New Game. Hover explanations must pin on click until an outside click.

## Done when

Play through the tutorial from the menu, check each prompt against the action it teaches and verify completion clears the prompts. Start a normal game and check it has no tutorial overlays. Include in-game screenshots of an early prompt and a combat prompt.

## Progress log

- 2026-12-29, `main`. Guide a real beta run through the first power adjustment.
- 2026-12-29, `main`. Enabled the guided seed and action prompts. Played Tutorial and New Game through combat in Chrome, verified pinning, unchanged power and completion. Build, typecheck and 676 tests passed. Owner to assess clarity. Touch and alternate routes untested.
