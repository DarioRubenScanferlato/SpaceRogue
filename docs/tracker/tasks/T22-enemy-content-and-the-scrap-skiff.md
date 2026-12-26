---
id: T22
title: Enemy content and the Scrap skiff
epic: E3
kind: build
status: done
depends_on: [T19, D13]
version: alpha
---

## Goal

Enemies as typed data in `src/content/enemies.ts`.

## Requirements

- Enemies run on timers: no energy, fuel or ammo.
- Only the fields the Scrap skiff needs.
- A generated catalogue in `docs/content/`, like ships. The proposal becomes In game.

## Done when

- A test runs the Scrap skiff to the end.
- `npm test` fails while the generated catalogue is out of date.

## Progress log

- 2026-12-24, `main` (not committed): started, with the rest of the first battle slice.
- 2026-12-24, `main` (not committed): done. Scrap skiff in `src/content/enemies.ts`, catalogue in `docs/content/enemies-in-game.md`. Added a challenge rating to every proposal in `enemies.md` (my numbers, D23).
