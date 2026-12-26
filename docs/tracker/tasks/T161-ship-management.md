---
id: T161
title: Pin the top-bar ship panel to manage modules and cargo
epic: E9
kind: build
status: todo
depends_on: [T144, T64, T130, D48]
version: beta
---

## Goal

Click the ship portrait or name to keep the panel open and work on the ship without losing the current screen.

## Requirements

- Preserve quick hover inspection. Clicking pins the modal after pointer exit. Provide Close and Escape, and prevent clicks from reaching the scene behind it.
- Support moving and rotating modules, packing them into cargo, reinstalling them and managing cargo contents under the rules chosen in D48.
- Reuse deck, reservation, reactor and cargo checks. Explain invalid moves, preserve the original state on failure and confirm irreversible discards.
- Refresh the ship, HUD and inventory together. Keep buying and selling in shops.

## Done when

Verify pinning, closing, legal and illegal edits, a full hold and persistence through travel. Check every allowed screen and verify restricted actions cannot bypass encounter rules.
