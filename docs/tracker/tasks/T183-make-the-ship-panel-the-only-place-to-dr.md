---
id: T183
title: Make the ship panel the only place to drop items
epic: E9
kind: build
status: done
depends_on: []
version: beta
---

## Review brief

Your latest note supersedes the original shop rule. Sell owned items from Outfit or the docked ship panel for half list price. At rest stops and after ordinary wins, open SHIP to discard possessions. Choose supplies only accepts or declines new loot. Combat stays read-only. Shop unloading of supplies and trade in goods remain available.

Is the direction to SHIP clear on both screens? I recommend keeping it beside the reward choices. In seed 1 buy a second Cargo netting, then sell for 10 credits. Alternatively, keep it to a rest stop, cancel a discard and then confirm. Capacity drops from 90 to 75 and hull recovers from 13 to 16. Discarding pays nothing.

![Live starting shop after purchase · Sell +10](../../design/pictures/t183-market.png)
![Staged rest stop · no disposal controls](../../design/pictures/t183-restplain.png)
![Rest stop · ship panel confirmation](../../design/pictures/t183-restcancel.png)
![Staged fight · inspection only](../../design/pictures/t183-battlepanel.png)
![Staged win · choose rewards or open Ship](../../design/pictures/t183-wonplain.png)
![Adjusting two fuel units in the ship panel](../../design/pictures/t183-quantity.png)
![Choosing new supplies after unloading two fuel](../../design/pictures/t183-supplies.png)

## Goal

Give players one predictable place to discard owned items.

## Requirements

Remove dedicated item disposal and sale screens and all item drop or sale controls elsewhere, including shop sell buttons. Keep unrelated functions on shared screens. Open the ship panel from the ship icon in the top bar to inspect and confirm a discard. Keep discards unavailable during combat (D51). Preserve item purchases, module sales and trade in goods.

## Done when

Check shops, rewards, stops and the map for stray item sale or discard actions. Acquire an item, cancel a discard, then confirm it from the ship panel. Verify the effect disappears without a credit payout and combat remains read-only. Include in-game screenshots of the shop and ship panel.

## Owner note

No in the shop it doesn't make sense to discard or drop, you should sell it. But in rest sites and fight rewards, you are supposed to drop from the ship ui, so confirm rest sites and fight rewards don't have the jettison/drop option

## Progress log

- 2026-12-27, `main`. Started implementation.
- 2026-12-27, `main`. Removed item resale from UI and action types. Added explicit Cancel. Regression type check failed first. Verified purchase, cancel, discard, effects and no payout in Chrome, then staged a shop, rest, route and battle. Inspected reward code. Build, typecheck and tests passed.
- 2026-12-27, `main`. Started implementation.
- 2026-12-27, `main`. Followed revised shop sale rule. Moved rest and victory disposal to Ship and kept supply selection separate. Regression tests failed first. Chrome checked a purchase, payout, rest and post-win cancel and discard, quantity adjustment, map, shop and battle inspection with staged nodes. Build, typecheck and tests passed. Elite reward layout not played.
