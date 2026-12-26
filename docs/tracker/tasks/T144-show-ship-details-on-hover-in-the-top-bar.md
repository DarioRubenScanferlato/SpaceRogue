---
id: T144
title: Show ship details on hover in the top bar
epic: E9
kind: build
status: done
depends_on: [T142]
version: alpha
---

## Goal

Show ship details on hover in the top bar.

## Requirements

Hover the ship portrait or name in the top GUI to see the exterior, usable deck, installed equipment and ship stats wherever a ship is shown. Keep the underlying scene interactive.

## Done when

Verify the panel follows the current ship after edits, closes on pointer exit and stays on screen in port, on the map and in battle.

## Progress log

- 2026-12-26, `main`. Started implementation.
- 2026-12-26, `main`. Hover the ship icon or name to compare exterior and enlarged deck with live hull, occupancy and equipment. Chrome seed 21 verified the panel before and after two extensions and moving the gun, pointer exit, [map](../../design/pictures/t144-map.png) and combat. Typecheck and 474 tests passed. Did not play a fully occupied 40-cell ship.
