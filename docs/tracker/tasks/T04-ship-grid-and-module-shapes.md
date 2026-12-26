---
id: T04
title: Ship grid and module shapes
epic: E2
kind: build
status: done
depends_on: [T01]
version: alpha
---

## Goal

Modules with shapes that fit a ship grid without overlapping.

## What was built

`src/game/ship.ts`: shapes, rotation, placement, ship-wide effects and upgrades. Ships in `src/content/ships.ts`.

## How it is checked

`src/game/ship.test.ts`.
