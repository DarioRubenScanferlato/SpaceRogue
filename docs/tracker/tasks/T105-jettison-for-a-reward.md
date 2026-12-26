---
id: T105
title: Choose your rewards and jettison cargo to make room
epic: E4
kind: build
status: done
depends_on: [D23]
version: alpha
---

## Goal

From your answer to D23 (16): you pick what reward to take, and can always jettison cargo to make room for it.

## Requirements

- After a win, cargo can be thrown away on the result screen.
- Each reward can be left behind, so another one fits.

## Done when

- Tests for making room, one unit short and exactly enough.
- Played in a browser.

## Owner note

looks so cluttered. And I hate -1 and -5 buttons as a way for jettisoning stuff

## Progress log

- 2026-12-25, `main` (not committed): started.

## For you to check

![Reward summary](../../design/pictures/t105-summary.png)

![Choose an amount before jettisoning](../../design/pictures/t105-slider.png)

- Manage cargo opens after any ordinary win. Select a reward to skip it or restore it. Pick a cargo type and amount, then confirm the discard.
- Events still leave behind what doesn't fit. Say if they should let you throw cargo away too.

## Progress log

- 2026-12-25, `main` (not committed): after a win, cargo can be thrown away and each supply reward left or taken. `npm test` 375 passed, typecheck clean. In headless Chrome: threw fuel away so the ammo fitted, and left and took the ammo. Not clicked on screen: throwing trade goods away, and taking a module after making room (tested in the rules).
- 2026-12-25, `main`. Started implementation.
- 2026-12-25, `main`. Moved cargo and reward toggles into a separate view with an amount slider. Chrome seed 13 skipped and restored ore, jettisoned three ammo, took all six ore and returned to the map at 45/45. Typecheck and 409 tests passed, including exact capacity and one short. Elite prizes checked by tests only.
