---
id: T280
title: Add an Escape menu with Options and Abandon run
epic: E9
kind: build
status: in_review
depends_on: []
version: beta
---

## Review brief

Press Escape anywhere in a run for a menu: **Back to the game**, **Options** and **Abandon run**.

- A fight and any animation stand still while it is open. A fight you had paused stays paused. The music keeps playing.
- With something open, Escape closes that first: the ship panel, the map, a pinned card or chip, a picked-up module, or a pop-up such as the copy picker.
- Options is the home screen's page. Back returns to the menu.
- Abandon run asks first, then goes to the home screen. Nothing carries over.

![The menu at the space port](../../design/pictures/t280-shop-menu.png)

![The menu over a fight](../../design/pictures/t280-fight-menu.png)

![The menu over the map](../../design/pictures/t280-map-menu.png)

![Options opened from a run, with the pads switched off](../../design/pictures/t280-options.png)

![Abandoning asks first](../../design/pictures/t280-abandon.png)

### Not checked

I did not try an event screen, the copy picker or the Exit Interview and Decoy pop-ups in the browser. The home screen's own Escape does nothing.

### Question

**Is there anything else you want in this menu?** Suggested: no.

Accepting this task keeps the menu as it is.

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

## Progress log
- 2026-12-30, `development`. Add an Escape menu over every run screen with Options and Abandon run.
- 2026-12-30, `development`. Added src/scenes/escape.ts and MenuScene.ts; panels, pop-ups, cards and chips now close through one Escape handler. Browser (muted): menu opened and closed at ship pick, port, map and a fight; an option changed; one run abandoned; a running fight stood still; a paused one stayed paused. npm test and typecheck pass.
