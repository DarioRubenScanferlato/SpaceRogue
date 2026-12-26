---
id: T75
title: A clear GUI for the key resources
epic: E9
kind: build
status: done
depends_on: []
version: alpha
---

## Goal

The player reads their key resources at a glance, the same way on every screen.

## Requirements

- Hull, fuel, ammo, cargo space, credits, and energy in a fight.

## Done when

- The same component shows them on the port, map and fight screens.
- Played in a browser.

## For you to check

- The strip sits at the top of the port, map, event and fight screens: ship and bounty, hull, cargo, fuel, ammo, credits, and in a fight the energy stored.
- Energy is every reactor added together. Each reactor's own store and balance stay below it.
- A first look, plain boxes with no icons. Say what is hard to read.

## Owner note

I mean it's ok for now, but it still looks like a prototype GUI rather than a polished game GUI

## Progress log

- 2026-12-24, `main` (not committed): started.
- 2026-12-24, `main` (not committed): `src/scenes/shipStatus.ts` redrawn as boxes and used on all four screens. `npm test` 226 passed, typecheck clean, port, map and a running fight checked in headless Chrome.
