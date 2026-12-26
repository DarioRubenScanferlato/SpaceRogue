---
id: T117
title: Compare ship offers against the selected ship
epic: E9
kind: build
status: done
depends_on: [T76]
version: alpha
---

## Goal

Show a few comparison bars and relative stat triangles as requested in T76.

## Requirements

Follow the owner note on T76 and the [run start rules](../../design/run-start.md).

## Done when

In a browser, change the selected ship and verify the other offers show better and worse stats correctly, including ties.

![Comparison against the Bulwark](../../design/pictures/t117-compare.png)

## Progress log

- 2026-12-25, `main`. Started implementation.
- 2026-12-25, `main`. Hover selects the reference ship. Click still launches the pick. Four bars compare hull, direct volley damage, energy per fuel and free cells. Chrome seed 2 checked all three references, including equal damage and efficiency, pointer exit and picking the Hauler. Typecheck and 409 tests passed.
