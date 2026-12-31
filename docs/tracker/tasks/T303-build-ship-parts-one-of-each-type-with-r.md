---
id: T303
title: Build ship parts, one of each type, with replacement
epic: E10
kind: build
status: todo
depends_on: [D64]
version: beta
---

## Goal

A ship part is a reward that changes the ship's look, gives a bonus and, for most types, adds deck cells.

## Requirements

- Owner request (2026-12-31): the player gets wings, thrusters, colour and the like "along with a bonus after a boss, or in particular events". It is called "Ship parts".
- Each part has a type. A ship holds at most one of each type. Taking another of the same type replaces it.
- A part can add deck cells on the part itself, such as on top of its wings. This is an exception to the rule that every cell stays within the main body (T142), which still covers starting hulls and other expansions. Update that line in AGENTS.md.
- A paint part adds no cells.
- A part shows on the ship everywhere the ship is drawn.
- Stations offer ship parts as D64 decides, including what happens to the other station rewards, to modules on replaced cells and to the port's hull refit.
- Don't add new parts here: they are T306. Build only the bonuses of parts that reach the game through D64.

## Done when

- Fixed-seed tests cover taking a part, replacing one of the same type, the one-per-type limit, a part without cells, and modules on replaced cells when there is room and when there is none.
- In the browser, take a part after a station and replace it at the next. Show the ship panel and a fight, with screenshots.
- Run `npm test` and `npm run typecheck`.
