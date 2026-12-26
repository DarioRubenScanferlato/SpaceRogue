---
id: T06
title: Space port bonus
epic: E2
kind: build
status: done
depends_on: [T05]
version: alpha
---

## Goal

Docking offers three bonuses and the player takes one for free.

## What was built

A module, an item, a free upgrade, 25 credits or 4 maximum hull. `src/game/port.ts`, `src/scenes/PortScene.ts`.

## How it is checked

`src/game/port.test.ts`.
