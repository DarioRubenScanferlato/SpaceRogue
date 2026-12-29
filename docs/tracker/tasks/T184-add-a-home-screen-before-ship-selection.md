---
id: T184
title: Add a home screen before ship selection
epic: E2
kind: build
status: done
depends_on: []
version: beta
---

## Review brief

The beta opens on a flight scene with New Game, Tutorial and Options. The latter two are grey and have no input handlers. The title ship uses a fixed illustration seed. New Game draws the real starting ships. Restarting after a run still goes straight to ship selection.

Does the menu make the available choice clear? I recommend keeping the two future choices visible until they are ready. Accepting this task covers the home screen only. Reload the beta, try both grey choices, then select New Game and pick a ship. These screenshots show the live flow with seed 11.

![Fresh launch · New Game is the only active choice](../../design/pictures/t184-home.png)
![After New Game · the three generated ships](../../design/pictures/t184-newGame.png)
![After picking the first ship · port bonus](../../design/pictures/t184-bonus.png)

## Goal

Give players a clear starting point before a run begins.

## Requirements

Show New Game, Tutorial and Options in that order when the game opens. New Game starts the existing ship selection flow. Grey out Tutorial and Options and prevent activation until each feature is implemented.

## Done when

Check a fresh launch, both disabled choices and starting a new run through ship selection. Include in-game screenshots of the menu and the next screen.

## Progress log

- 2026-12-27, `main`. Started implementation.
- 2026-12-27, `main`. Added the beta home screen, documented the flow and updated the browser driver. Verified fresh launch, both disabled choices, New Game, ship selection, port, automatic driver entry and local boss and reward shortcuts in Chrome. Build, typecheck and tests passed. Mobile input not checked.
