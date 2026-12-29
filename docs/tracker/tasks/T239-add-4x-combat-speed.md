---
id: T239
title: Add 4x combat speed
epic: E3
kind: build
status: done
depends_on: []
version: beta
---

## Review brief

Click Speed to cycle 1×, 2×, 4× and back. The simulation still advances the same fixed steps. Verified the full cycle twice and resumed in Chrome. I recommend retaining 1× as the default. Please check the pacing on your device.

![Blockade shortcut paused at 4x.](../../design/pictures/t239-speed.png)

## Goal

Let players accelerate familiar fights.

## Requirements

Cycle through 1x, 2x and 4x without changing fixed-step combat or pause.

## Done when

Verify in Chrome with screenshots, test the behavior and pass `npm test` and `npm run typecheck`.

## Progress log

- 2026-12-29, `main`. Started implementation.
- 2026-12-29, `main`. Cycled speed and verified fixed steps advancing in Chrome. Typecheck and 640 tests passed.
