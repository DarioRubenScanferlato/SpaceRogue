---
id: T275
title: Build the chosen energy bars in combat and the ship panel
epic: E9
kind: build
status: in_progress
depends_on: [T274]
version: beta
---

## Goal

Setting energy looks and works the same in a fight and in the ship panel.

## Requirements

- Build the design the owner picks on T274, with any changes written there. Ask if no choice is recorded.
- Both screens use the same drawing and the same way of changing a setting.
- Keep today's rules: the same settings and steps, the reactor's limit, the last setting carrying into the next fight (T253) and timed defences (T223). No change to `src/game/`.
- A setting can still be changed while a fight is paused, and the tutorial's first power adjustment (T185) still works.

## Done when

- In the browser, set power in a fight and in the Power tab: zero, part, full, a shortfall and two reactors. Include screenshots of both screens.
- Run `npm test` and `npm run typecheck`.

## Progress log

- 2026-12-31, `development`. Claimed. Building design A, the power cells the owner picked on T274.
