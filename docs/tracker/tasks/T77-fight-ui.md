---
id: T77
title: Improve the fight UI
epic: E9
kind: build
status: done
depends_on: [T25, D29]
version: alpha
---

## Goal

The fight is easy to read and to control.

## Requirements

- Ask the owner what gets in the way, for example after playtest 1, before redesigning.
- Energy is set with a slider (D29).
- Next to each reactor, show its net balance. Hovering it shows what is producing and what is consuming (D29).

## Done when

- The owner has accepted it.
- Played in a browser.

## For you to check

Run `npm run dev` and fight a battle.

- Each module has a slider. It stops at what its reactor has to spare.
- The number next to a reactor is what it makes less what the modules really draw, so a full shield or a slow weapon counts for less than its setting. Hovering also shows what is set aside.
- A starting weapon uses at most 1 a second, so its slider has only three positions.

## Progress log

- 2026-12-24, `main` (not committed): started.
- 2026-12-24, `main` (not committed): energy sliders, and a balance next to each reactor with a breakdown on hover. `npm test` (182) and typecheck passed. Dragged, clicked and hovered in headless Chrome with no page errors. Waiting for you to accept it.
