---
id: T05
title: Pick a starting ship
epic: E2
kind: build
status: done
depends_on: [T02, T04]
version: alpha
---

## Goal

The player picks one of three ships, each with a random reactor, weapon and cargo bay.

## What was built

`createRun` in `src/game/run.ts`, `src/scenes/ShipSelectScene.ts`, starting modules in `src/content/modules/`.

## How it is checked

`src/game/run.test.ts`, `src/content/content.test.ts`.
