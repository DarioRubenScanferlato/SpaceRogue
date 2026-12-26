---
id: T73
title: Backgrounds for ports, shops and random events
epic: E8
kind: build
status: done
depends_on: [D24, T40]
version: alpha
---

## Goal

Each place looks like a place.

## Requirements

- A background for the space port, for shops and for random events.
- Text and controls stay readable over it.

## Done when

- Played in a browser on all three screens.

## Owner note

try showing  just the item picture and price in the shop, and stats are shown on hover. For fuel and ammo, re-roll as well. Re-roll should be an icon of 2 arrows in a circle.
Leave the shop should be a bit more eye-catching, especially after you can't buy any more things

## Progress log

- 2026-12-25, `main` (not committed): started.

## For you to check

![The space port](../../design/pictures/t73-port.png)

![A shop](../../design/pictures/t73-shop.png)

![An event](../../design/pictures/t73-event.png)

- The port has docking arms, a shop has a lit outpost and crates, an event has drifting rocks. Each visit gets its own planet.
- Rest stops and the map have no background. Should they?

## Progress log

- 2026-12-25, `main` (not committed): backgrounds drawn by code, each in about 30 ms. `npm test` and typecheck passed, the port, a shop and an event played in headless Chrome.
