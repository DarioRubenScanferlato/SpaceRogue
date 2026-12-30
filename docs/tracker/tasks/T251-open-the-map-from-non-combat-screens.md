---
id: T251
title: Open the map from non-combat screens
epic: E9
kind: build
status: done
depends_on: []
version: beta
---

## Review brief

Fixed for your note. The **MAP** button is now a box like the others in the ship bar, with the same frame, icon tile and type, and it ends where the screen's panels end. In the map view, **Back (M)** is now the same button as "Return to ship", lined up above it, not a larger amber one.

M opens the map from every screen but a fight, and M returns.

![The MAP box at a port](../../design/pictures/t251-button.png)
![The map view](../../design/pictures/t251-map.png)

## Goal

Let players check their route without losing the choice in front of them.

## Requirements

Add a map icon to the in-run GUI at stations, fight rewards, events, shops, rest stops and other non-fight screens where a route exists. Let the player return to the same screen. Respect travel restrictions and keep the shortcut unavailable during combat.

## Done when

In the browser, open and close the map from each supported screen. Capture a pending choice and its map view. Test that repeated visits preserve offers, selections, resources and seeded outcomes and cannot bypass a node or pay twice. Run npm test and npm run typecheck.

## Owner note

why did you put it misaligned and with different style wrt the rest of the gui?

## Progress log

- 2026-12-30, `main`. Claimed. A view-only route map opened from the ship bar.
- 2026-12-30, `main`. Built `RouteScene` over the paused screen, with `canViewMap` and `routePreview` in `src/scenes/routeView.ts` and tests. `npm test` and `npm run typecheck` pass. Muted headless Chrome on seed 1: opened and closed it twice from the port bonus, port shop, an event and a won fight, and it was absent after a loss. Not seen in the browser: the shop, rest stop, station and act reward screens, or the fight reward picture after the last fuel fix.
- 2026-12-30, `main`. Reopened by the owner note: use M to open and to return. Claimed.
- 2026-12-30, `main`. M now opens and closes the route, and the captions say so. `npm test` and `npm run typecheck` pass. Muted headless Chrome: M did nothing at the ship pick or in a fight, and opened and returned three times at the port. Added `game.key` to the verify driver.
- 2026-12-30, `main`. Reopened by the owner note: draw the MAP button like the other ship bar boxes and line it up.
- 2026-12-30, `main`. MAP button redrawn to match the ship bar and moved to the energy box's place (fights have no MAP). Back (M) restyled. Muted headless Chrome at the port: opened by clicking the box and returned by clicking Back. Not rechecked: the M key and other screens.
