---
id: T238
title: Show floating resource changes
epic: E9
kind: build
status: done
depends_on: []
version: beta
---

## Review brief

Hull, drone stock, fuel, ammo and credit changes float beneath their counters for about a second. Ship previews and continuously changing energy are excluded. Try buying a repair and switching tabs. Chrome verified the labels disappear and do not replay. Please check the timing during fast combat.

![One hull repair shows +1 hull and −3 credits in the Act 2 shortcut shop.](../../design/pictures/t238-repair.png)

## Goal

Make gains and costs easy to see.

## Requirements

Display signed changes without blocking input or repeating them on redraw.

## Done when

Verify in Chrome with screenshots, test the behavior and pass `npm test` and `npm run typecheck`.

## Progress log

- 2026-12-29, `main`. Started implementation.
- 2026-12-29, `main`. Chrome verified two simultaneous changes, fade and no duplicates on tab switch. Typecheck and 640 tests passed.
