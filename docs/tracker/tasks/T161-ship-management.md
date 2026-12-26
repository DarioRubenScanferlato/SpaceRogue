---
id: T161
title: Pin the top-bar ship panel to manage modules and cargo
epic: E9
kind: build
status: in_review
depends_on: [T144, T64, T130, D48]
version: beta
---

## Review brief

Click the ship in the top bar to pin the panel. At ports and rest stops, move, rotate, pack or install modules. Discards require confirmation. Close or Escape returns to the previous screen.

Is the distinction between moving and discarding clear? D48 allows dumping at any time. The current battle panel is read-only. Battle and bonus discards remain an implementation gap. A packed bay can leave the ship overloaded until corrected.

![Pinned port panel with cargo and item controls](../../design/pictures/t161-panel.png)

## Goal

Click the ship portrait or name to keep the panel open and work on the ship without losing the current screen.

## Requirements

- Preserve quick hover inspection. Clicking pins the modal after pointer exit. Provide Close and Escape, and prevent clicks from reaching the scene behind it.
- Support moving and rotating modules, packing them into cargo, reinstalling them and managing cargo contents under the rules chosen in D48.
- Reuse deck, reservation, reactor and cargo checks. Explain invalid moves, preserve the original state on failure and confirm irreversible discards.
- Refresh the ship, HUD and inventory together. Keep buying and selling in shops.

## Done when

Verify pinning, closing, legal and illegal edits, a full hold and persistence through travel. Check every allowed screen and verify restricted actions cannot bypass encounter rules.

## Progress log

- 2026-12-26, `main`. Started implementation.
- 2026-12-26, `main`. Added the pinned ship panel (src/scenes/shipPanel.ts) and a dumpItem action; cargo, items and packed modules can be dropped while travelling or at an event. 507 tests and typecheck passed. In headless Chrome, seed 1: opened at the port and the map, moved a rack, saw the refusal for a rack that does not fit, packed it, closed with Close and Escape, dumped one fuel from the map, and saw a move survive travel. Packing a cargo bay can leave the hold over size, as on the port screen; undocking stays blocked. Not checked in the browser: rest stop, event, battle and ship-pick screens, Rotate, Install, Leave, discarding an item.
