---
id: T237
title: Display the original run seed
epic: E9
kind: build
status: todo
depends_on: []
version: beta
---

## Review brief

The top left now shows the original numeric seed throughout the run. Include it with your ship and route when reporting issues. It stays fixed even as the random generator advances. Verified in Chrome and across two act transitions in the 48-jump test. This does not add a seed entry field. I recommend keeping it visible for playtests.

![Seed 1700000000123 on the starting offers.](../../design/pictures/t237-pick.png)
![Same seed after leaving port.](../../design/pictures/t237-map.png)

## Goal

Make playtest reports reproducible.

## Requirements

Keep the initial seed readable through travel, fights and act transitions.

## Done when

Verify in Chrome with screenshots, test the behavior and pass `npm test` and `npm run typecheck`.

## Owner note

make it only visible if you hover on the Act/jump text in the gui

## Progress log

- 2026-12-29, `main`. Started implementation.
- 2026-12-29, `main`. Original seed verified in Chrome through travel and in the full replay. Typecheck and 640 tests passed.
