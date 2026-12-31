---
id: T300
title: Keep module rows from overlapping on a crowded ship
epic: E9
kind: build
status: in_review
depends_on: [T275]
priority: low
version: beta
---

## Review brief

Crowded fights no longer overlap. With five or six modules the Overclock button now sits beside its shield's countdown. From seven, names are a size smaller, charge bars thinner, and Stun and Slow are written after the name. One to four modules look as before. No combat rule changed.

No questions. Check that the small layout is still easy to read.

![Eight modules](../../design/pictures/t300-eight.png)

![Eight modules, two reactors, with Stun and Slow showing](../../design/pictures/t300-worst.png)

![Five modules](../../design/pictures/t300-five.png)

![One module, unchanged](../../design/pictures/t300-one.png)

## Goal

A fight stays readable when the ship has many powered modules.

## Requirements

- Found while checking T275, and present before it: with eight powered modules the rows are 31 px apart, and each charge bar covers the next module's name.
- Keep every row's name, charge, setting and countdown readable. No change to combat rules.

## Done when

- In the browser, a fight with one, five and eight powered modules has no overlapping text or bars. Include screenshots.
- Run `npm test` and `npm run typecheck`.

## Progress log

- 2026-12-31: started on `development`.
- 2026-12-31: added a closer row layout in `src/scenes/BattleScene.ts` (under 57 px a row) and a tight one (under 44 px). Also fixed a Plasma gun's Release button clipping its charge figure at any size. `npm test` and `npm run typecheck` pass. Screenshots from muted headless Chrome with one, five and eight powered modules on a deck the port could sell. Clicked the moved Overclock and Release buttons with eight modules; both took. Not checked: an escort fight, and nine or more modules.
