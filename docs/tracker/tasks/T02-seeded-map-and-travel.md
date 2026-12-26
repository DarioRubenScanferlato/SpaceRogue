---
id: T02
title: Seeded map and travel
epic: E1
kind: build
status: done
depends_on: [T01]
version: alpha
---

## Goal

A generated map that only moves forward, ends in a boss and costs fuel to cross.

## What was built

`src/game/map.ts`, travel and the out-of-fuel end in `src/game/run.ts`, `src/scenes/MapScene.ts`. Arriving at a node does nothing yet.

## How it is checked

`src/game/map.test.ts` and the travel tests in `src/game/run.test.ts`.
