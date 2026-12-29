---
id: T161
title: Pin the top-bar ship panel to manage modules and cargo
epic: E9
kind: build
status: done
depends_on: [T144, T64, T130, D48]
version: beta
---

## Review brief

Open the top-bar ship, hover an item icon and click it. Its name and effects remain until an outside click. Discard has its own confirmation. Bonus and station screens now allow discards too. Only ports and rest stops let you move equipment. Full holds can prevent departure.

Do the icons and pinned details make the inventory clear? I recommend keeping the separate discard button. Acceptance covers the panel and item presentation. Combat stays read-only as requested in D51. The first two images show a normal bonus screen. The last uses a staged rest stop.

![Pinned Cargo netting effects](../../design/pictures/t161-pin.png)
![Confirm before discarding](../../design/pictures/t161-confirm.png)
![Packed weapon at a rest stop](../../design/pictures/t161-packed.png)

## Goal

Click the ship portrait or name to keep the panel open and work on the ship without losing the current screen.

## Requirements

- Preserve quick hover inspection. Clicking pins the modal after pointer exit. Provide Close and Escape, and prevent clicks from reaching the scene behind it.
- Support moving and rotating modules, packing them into cargo, reinstalling them and managing cargo contents under the rules chosen in D48.
- Reuse deck, reservation, reactor and cargo checks. Explain invalid moves, preserve the original state on failure and confirm irreversible discards.
- Refresh the ship, HUD and inventory together. Keep buying and selling in shops.

## Done when

Verify pinning, closing, legal and illegal edits, a full hold and persistence through travel. Check every allowed screen and verify restricted actions cannot bypass encounter rules.

## Owner note

also display items as their image and on hover it should tell me what they are

## Progress log

- 2026-12-26, `main`. Started implementation.
- 2026-12-26, `main`. Added the pinned ship panel (src/scenes/shipPanel.ts) and a dumpItem action; cargo, items and packed modules can be dropped while travelling or at an event. 507 tests and typecheck passed. In headless Chrome, seed 1: opened at the port and the map, moved a rack, saw the refusal for a rack that does not fit, packed it, closed with Close and Escape, dumped one fuel from the map, and saw a move survive travel. Packing a cargo bay can leave the hold over size, as on the port screen; undocking stays blocked. Not checked in the browser: rest stop, event, battle and ship-pick screens, Rotate, Install, Leave, discarding an item.
- 2026-12-27, `main`. Started implementation.
- 2026-12-27, `main`. Added paginated inventory with pinnable item icons, bonus and gate discards. Saw the new test fail before the fix. Tests, typecheck and build passed. Chrome checked pick, bonus, port, map and staged rest, event, gate and battle screens, including confirmation, removal, rotating, packing and reinstalling. Full hold checked by tests. Combat changes await D51 and T182.
