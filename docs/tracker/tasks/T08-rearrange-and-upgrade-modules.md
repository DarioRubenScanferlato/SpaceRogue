---
id: T08
title: Rearrange and upgrade modules
epic: E2
kind: build
status: done
depends_on: [T07]
version: alpha
---

## Goal

At a port the player moves, turns, removes, sells and upgrades modules.

## What was built

`src/game/port.ts`, `src/scenes/PortScene.ts`. A change that would leave cargo without room is rejected.

## How it is checked

`src/game/port.test.ts`.
