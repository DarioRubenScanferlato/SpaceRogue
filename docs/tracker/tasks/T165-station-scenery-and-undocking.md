---
id: T165
title: Procedural station scenery and undocking
epic: E8
kind: build
status: done
depends_on: [D45]
version: beta
---

## Review brief

Ports use seeded windows, trusses and docking arms. On departure the interface clears and the ship lifts off over 3.5 seconds. Shops keep their rocky outposts. Rest stops are unchanged.

Is 3.5 seconds comfortable for repeat visits, or should repeat departures be shorter or skippable? Try leaving a port in the browser to judge the timing.

![Liftoff from the starting station](../../design/pictures/t165-depart.png)

## Goal

Ports look like stations.

## Requirements

- As D45: scenery behind the shop, and on leaving, 3 to 5 seconds of the full station while the ship flies off.

## Done when

Played in a browser.

## Owner note

its horrible but we have a new task to improve it

## Progress log

- 2026-12-26, `main`. Started implementation.
- 2026-12-26, `main`. Stations now have seeded hangars, lit windows, docking arms and a truss. Leaving a port or shop hides the interface and shows the station while the ship lifts off and flies away for 3.5 s, then the map opens. Typecheck and tests passed; watched as frames in Chrome seed 1. Shops keep their rock outpost, now also seen on leaving, and rest stops are unchanged.
