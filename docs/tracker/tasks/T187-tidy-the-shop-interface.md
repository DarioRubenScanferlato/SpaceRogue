---
id: T187
title: Tidy the shop interface
epic: E9
kind: build
status: done
depends_on: []
version: beta
---

## Review brief

The ship stays visible beside both tabs. Between inspections the panel shows free deck cells, free shared cargo and installed module counts. Outfit groups stock, identifies where a purchase goes, names the item offers and separates owned equipment. Goods groups trade, resupply and cargo controls. Pinning a module or supply keeps other hover cards from covering it.

Do the deck summary and purchase destinations make it easier to decide what fits? I recommend keeping the two tabs and the summary. Accepting this task covers layout only. Item resale at shops and changes to discard controls belong to the reopened T183. This build still lacks item resale.

Try seed 11, first ship and first bonus. Buy Chaff, reroll and open Goods. The last two images use a staged inventory with eight items, ten packed modules, four blueprints and four consumable types. The other images are normal play.

![Before · Outfit](../../design/pictures/t187-oldOutfit.png)
![After · Outfit with a Chaff pod](../../design/pictures/t187-outfit.png)
![Before · Goods](../../design/pictures/t187-oldGoods.png)
![After · Goods with a carried Chaff pod](../../design/pictures/t187-goods.png)
![Pinned Chaff details](../../design/pictures/t187-pinned.png)
![Sold module after installation](../../design/pictures/t187-sold.png)
![Staged crowded inventory after reroll](../../design/pictures/t187-crowded.png)
![Staged overcapacity and four carried supplies](../../design/pictures/t187-fullGoods.png)

## Goal

Make it easy to scan the shop, compare offers and find the next action.

## Requirements

Group related stock and actions, align prices and controls, and simplify spacing and visual hierarchy. Keep the ship and available deck space easy to inspect. Preserve room for fixed-scale module previews, optional consumables and pinned details. Keep item disposal in the ship panel.

## Done when

Check Outfit and Goods with full stock, sold offers, optional consumables present and absent, and a crowded inventory. Verify prices and controls stay readable and usable without overlap. Play through buying, rerolling and leaving. Include before and after in-game screenshots of both tabs.

## Progress log

- 2026-12-27, `main`. Started implementation.
- 2026-12-27, `main`. Resumed interrupted checks at 11:06 UTC. Split the work intervals at the last pre-interruption test script timestamp to exclude idle time. Confirmed a pinned module could be obscured by a supply hover.
- 2026-12-27, `main`. Chrome reproduced overlapping pins, then verified pinning in both directions. Checked both tabs before and after, buying, selling trade goods, refuelling, rerolling, sold stock, departure to map and staged overflow pagination. Build, typecheck and tests passed. Layout only. Item resale remains open in T183.
