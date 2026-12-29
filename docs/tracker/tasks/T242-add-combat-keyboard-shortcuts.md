---
id: T242
title: Add combat keyboard shortcuts
epic: E3
kind: build
status: done
depends_on: []
version: beta
---

## Review brief

Space toggles pause. Keys 1, 2 and 4 select a speed directly. The button lists all three keys. Chrome checks covered key repeat, changing speed while paused and a staged finished flag. I recommend these bindings for playtesting. No controls were added for aiming.

![Paused Blockade shortcut after selecting 4x from the keyboard.](../../design/pictures/t242-keys.png)

## Goal

Control pause and speed without moving the pointer.

## Requirements

Keep Space for pause and support keyboard speed selection with visible hints. Ignore held keys and finished battles.

## Done when

Verify in Chrome with screenshots, test the behavior and pass `npm test` and `npm run typecheck`.

## Progress log

- 2026-12-29, `main`. Started implementation.
- 2026-12-29, `main`. Verified Space and all three number keys, auto-repeat suppression and finished guard in Chrome. Typecheck and 640 tests passed.
