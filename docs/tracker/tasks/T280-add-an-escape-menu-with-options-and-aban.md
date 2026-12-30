---
id: T280
title: Add an Escape menu with Options and Abandon run
epic: E9
kind: build
status: todo
depends_on: []
version: beta
---

## Goal

You can reach Options or give up a run from anywhere in it.

## Requirements

- Owner request (2026-12-30): "add in-game menu when pressing esc, to show options or abandon run".
- Escape opens the menu from every screen of a run, and Escape closes it again.
- The menu offers Options, Abandon run and a way back to the game.
- Options is the same as on the home screen, and closing it returns you where you were.
- Abandon run asks for confirmation, then ends the run and returns to the home screen. Nothing carries over.
- A fight and any animation that changes the run stand still while the menu is open. A fight that was paused stays paused.
- Escape already closes the pinned ship panel. With a panel or pop-up open, the first Escape closes that, and the next one opens the menu.

## Done when

- In the browser, open and close the menu on the map, at a shop and in a fight, change an option, and abandon one run. Include screenshots. Keep the sound off while testing.
- Run `npm test` and `npm run typecheck`.
