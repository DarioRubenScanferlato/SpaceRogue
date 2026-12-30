---
id: T282
title: Generate space convenience store backdrops for shops
epic: E8
kind: build
status: in_review
depends_on: []
version: beta
---

## Review brief

**Does the yard feel like part of the store now?** I recommend keeping this layout. A raised loading dock links the store to the workshop doors. Angled ramps meet the parking bays. The crane carries a trade container, the drone rack has an attendant, and twin fuel lines lead to the pumps. The stock itself identifies each area, so I removed the row of category signs.

**Accepting keeps the new yard.** The shop window still favours the store and the first parked ship. The full freight deck shows on departure. The space port stays unchanged.

### Leaving the shop

**Seed 58** shows the junction between the tanks, pump lines and loading ramps.

![Seed 58 leaving the store](../../design/pictures/t282-leave.png)

**Seed 7** shows the ship in flight with a busier lot.

![Seed 7 flying over the yard](../../design/pictures/t282-7fly.png)

**Seed 46** shows another layout.

![Seed 46 departure](../../design/pictures/t282-46leaving.png)

### With the shop open

![Seed 58 Outfit](../../design/pictures/t282-open.png)

![Seed 58 Goods](../../design/pictures/t282-58goods.png)

In Chrome I picked the first ship and bonus, took the first two events and visited the shop on jump three. For seed 58 take Drift trader and Auction pod, choosing Leave at both. Switch tabs and leave to see the yard for 3.5 seconds. Checked 1280 × 720 only.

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

This is going in the right direction, but the various merchandise areas are just floating there, they're not integrated oranically into their surroundings. Also, everything being placed at right angles seems unnatural. Commit what you have right now, and see if you can improve it further

## Progress log
- 2026-12-30, `development`. Claimed. Recorded late: the work began at about 18:49 UTC, before this entry.
- 2026-12-30, `development`. Added src/scenes/art/shopfront.ts (seeded Star Stop store, lot and parked ships) and shopfront.test.ts, replaced the T267 outpost, made the lower left of a map shop a window onto it, and departure now uses the shop's berth. npm test and typecheck pass. Muted Chrome: seeds 58, 7 and 1629, both tabs, a hovered offer and departure, from a scenario that starts at a shop. Not checked: travelling to a shop, other window sizes.
- 2026-12-30, `development`. Claimed for the owner note: a bigger shop seen at a steeper angle with more roof, yard goods (pump, ammo, trade containers, ship parts) and softer colours.
- 2026-12-30, `development`. Owner note: redrew the Star Stop with a deep roof at the station's angle, added a stocked yard (fuel, trade containers, module parts, ammo, drones) and softened colours; scenery outlines are now darker shades (T272) and the scenery helper works only over each piece (drawing a shop went from over a second to about 85 ms). npm test 902 pass, typecheck clean, muted headless Chrome on seeds 58, 7 and 1629 with both tabs and departures. Not checked: travelling to a shop, other window sizes.
- 2026-12-30, `development`. The T286 helper changes altered the yard a little (clear decks, pumps with hoses); `t282-open.png` and `t282-leave.png` recaptured, seeds 58, 7 and 1629.
- 2026-12-30, `development`. Integrate merchandise into the deck and vary the approach angles. Previous yard is committed at f2f9281.
- 2026-12-30, `development`. Rebuilt the yard around a freight crane, shared dock, workshop, ramps and fuel lines. Muted Chrome took normal routes to shops on seeds 58, 7 and 46, used both tabs and watched departure back to travel. 1280 × 720 only. Typecheck and all 906 tests passed, including repeated seeds. Review the dock on departure.
