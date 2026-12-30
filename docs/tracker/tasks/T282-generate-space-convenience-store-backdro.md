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

**Redrawn from your note.** The Star Stop is bigger and seen from the station's angle, so you look down on a deep roof with its cooling units and skylights. The yard now shows what the shop sells: fuel tanks and pumps, stacked trade containers, a parts deck with the game's own module art, ammunition crates and drones, each under a sign. Colours are softened.

![Seed 58 on both tabs, then two other seeds](../../design/pictures/t282-open.png)

![Leaving: three moments, then another seed](../../design/pictures/t282-leave.png)

**What you see while shopping** is the window in the lower left: the store, a parked ship, ammunition and the pumps. The tanks, containers, parts and drones are further along the deck, behind the stock panels, and show in full as you leave.

The shops were reached in a copy of the game that starts at one, not by travelling there. Other window sizes are not checked.

### Questions

**Is it big enough now, and is the angle right?** Suggested: accept, or say what to change.

**Is it enough that most of the yard shows only as you leave?** Suggested: yes. Showing it while you shop would mean shrinking the stock panels.

Accepting this task keeps the store, its yard, its name and the window. The module counts that the window replaced stay gone.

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

The store looks too small, and the perspective should be angled so we see more of the roof. You should expand the station to show all the stuff the mart would sell - a fuel pump, ammo boxes, containers for trade goods, ship parts, and so on. The colors are a tad saturated

## Progress log
- 2026-12-30, `development`. Claimed. Recorded late: the work began at about 18:49 UTC, before this entry.
- 2026-12-30, `development`. Added src/scenes/art/shopfront.ts (seeded Star Stop store, lot and parked ships) and shopfront.test.ts, replaced the T267 outpost, made the lower left of a map shop a window onto it, and departure now uses the shop's berth. npm test and typecheck pass. Muted Chrome: seeds 58, 7 and 1629, both tabs, a hovered offer and departure, from a scenario that starts at a shop. Not checked: travelling to a shop, other window sizes.
- 2026-12-30, `development`. Claimed for the owner note: a bigger shop seen at a steeper angle with more roof, yard goods (pump, ammo, trade containers, ship parts) and softer colours.
- 2026-12-30, `development`. Owner note: redrew the Star Stop with a deep roof at the station's angle, added a stocked yard (fuel, trade containers, module parts, ammo, drones) and softened colours; scenery outlines are now darker shades (T272) and the scenery helper works only over each piece (drawing a shop went from over a second to about 85 ms). npm test 902 pass, typecheck clean, muted headless Chrome on seeds 58, 7 and 1629 with both tabs and departures. Not checked: travelling to a shop, other window sizes.
- 2026-12-30, `development`. The T286 helper changes altered the yard a little (clear decks, pumps with hoses); `t282-open.png` and `t282-leave.png` recaptured, seeds 58, 7 and 1629.
