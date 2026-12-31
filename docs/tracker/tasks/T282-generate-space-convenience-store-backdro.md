---
id: T282
title: Generate space convenience store backdrops for shops
epic: E8
kind: build
status: done
depends_on: []
version: beta
---

## Review brief

**Do the diagonals and the sign look right now?** I recommend accepting. The slanted lines were each sheared by eye, so no two agreed. Every angled piece is now placed on a ground plan and drawn through one projection, at the space port's viewing angle.

- **Lines.** The dock steps forward at one slant and its cut corners show their walls. Ramps leave the edge square on and slope to the deck. The fuel lines keep their width round the bend.
- **Freight and crane.** The crates are solid boxes at the same slant. The crane has a level jib, with a crate hanging under its tip.
- **Bays.** Corner marks square with the ships replace the leaning stripes.
- **Sign.** STAR STOP is now thick cream letters on a box along the front of the roof, with its lid showing. Pale liveries get a dark board with trim bands.
- **Fewer words.** I removed FUEL, OPEN 26/7 and the second STAR STOP. The pylon shows a star on a board turned to the yard's slant.

**Accepting keeps this yard and sign.** The store, stock and ships still come from the shop's seed. The dock plan and the slant are the same at every shop.

### Leaving the shop

**Seed 58**

![Seed 58 leaving the store](../../design/pictures/t282-leave.png)

**Seed 7**, in flight over a full lot. Its trim is near-black, so the deck markings use plain metal.

![Seed 7 flying over the yard](../../design/pictures/t282-7fly.png)

**Seed 46**

![Seed 46 departure](../../design/pictures/t282-46leaving.png)

### With the shop open

![Seed 58 Outfit](../../design/pictures/t282-open.png)

![Seed 58 Goods](../../design/pictures/t282-58goods.png)

To see it, start seed 58, take the first ship and the second bonus, then go through Drift trader and Auction pod, choosing Leave at both. The shop is jump three. Leave it to see the yard for 3.5 seconds. Checked at 1280 × 720 only.

## Goal

A shop on the map looks like a roadside store in space.

## Requirements

- Owner request (2026-12-30): "procedurally generate shop backgrounds - they should look like a space 7/11 and have a parking lot or docks for spaceships. The style must be aligned with the ship and station procedural generators".
- Generate the backdrop from the shop's seed, so shops differ and the same shop looks the same.
- Each has a convenience store with a lit front and sign, and a parking lot or docks with ships.
- Use the materials, palette, lighting and pixel scale of the ship and station generators. Parked ships come from the ship generator.
- The store gets its own name and sign. Don't use 7-Eleven's name, logo or stripes.
- The store and parked ships can be seen with the shop open, on both tabs. Today the stock panels hide most of the backdrop (T267).
- Leaving the shop shows the whole store while your ship flies off (D45).
- This covers shops on the map. The space port keeps its station.

## Done when

- Tests show that a seed gives the same backdrop and that different seeds differ.
- In the browser, show several seeds, both shop tabs and a departure. Include screenshots.
- Run `npm test` and `npm run typecheck`.

## Owner note

I like the direction of how you're integrating the shop elements, but the diagonal lines look completely off. Can you try reworking the generation script so the lines are drawn with the correct perspective? The signs with text also look horrible. Fix the tone of the text, and make the sign look with the correct perspective

## Progress log
- 2026-12-30, `development`. Claimed. Recorded late: the work began at about 18:49 UTC, before this entry.
- 2026-12-30, `development`. Added src/scenes/art/shopfront.ts (seeded Star Stop store, lot and parked ships) and shopfront.test.ts, replaced the T267 outpost, made the lower left of a map shop a window onto it, and departure now uses the shop's berth. npm test and typecheck pass. Muted Chrome: seeds 58, 7 and 1629, both tabs, a hovered offer and departure, from a scenario that starts at a shop. Not checked: travelling to a shop, other window sizes.
- 2026-12-30, `development`. Claimed for the owner note: a bigger shop seen at a steeper angle with more roof, yard goods (pump, ammo, trade containers, ship parts) and softer colours.
- 2026-12-30, `development`. Owner note: redrew the Star Stop with a deep roof at the station's angle, added a stocked yard (fuel, trade containers, module parts, ammo, drones) and softened colours; scenery outlines are now darker shades (T272) and the scenery helper works only over each piece (drawing a shop went from over a second to about 85 ms). npm test 902 pass, typecheck clean, muted headless Chrome on seeds 58, 7 and 1629 with both tabs and departures. Not checked: travelling to a shop, other window sizes.
- 2026-12-30, `development`. The T286 helper changes altered the yard a little (clear decks, pumps with hoses); `t282-open.png` and `t282-leave.png` recaptured, seeds 58, 7 and 1629.
- 2026-12-30, `development`. Integrate merchandise into the deck and vary the approach angles. Previous yard is committed at f2f9281.
- 2026-12-30, `development`. Rebuilt the yard around a freight crane, shared dock, workshop, ramps and fuel lines. Muted Chrome took normal routes to shops on seeds 58, 7 and 46, used both tabs and watched departure back to travel. 1280 × 720 only. Typecheck and all 906 tests passed, including repeated seeds. Review the dock on departure.
- 2026-12-31, `development`. Claimed for the owner note: redraw every diagonal from one projection, and remake the signs.
- 2026-12-31, `development`. Added src/scenes/art/ground.ts, one projection for anything at an angle, with tests that lengths, square corners, strip widths and wall heights hold in every direction. Redrew the dock, ramps, fuel lines, freight, crane, pylon, bays and deck edge through it, and remade the store sign. Muted headless Chrome on seeds 58, 7 and 46: travelled to the shop, opened both tabs, left and returned to the map. Not checked: other window sizes. Not committed.
