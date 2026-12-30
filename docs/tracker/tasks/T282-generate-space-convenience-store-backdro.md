---
id: T282
title: Generate space convenience store backdrops for shops
epic: E8
kind: build
status: todo
depends_on: []
version: beta
---

## Review brief

A shop on the map is now the **Star Stop**: a lit glass front with stocked shelves, a roof sign, a pylon saying open 26/7, fuel pumps and a parking deck with ships from the ship generator. Each shop's seed changes the metal, the store's width, the door and who is parked. It replaces the outpost from T267.

To make it visible with the shop open, **the deck summary in the lower left is now a window onto the store.** It keeps a strip with free deck cells and free cargo. The count of installed modules by type is gone from that corner at shops. Hovering or picking something covers the window as before. The space port is unchanged.

![Seed 58 on both tabs, then two other seeds](../../design/pictures/t282-open.png)

![Leaving: three moments, then another seed](../../design/pictures/t282-leave.png)

Your ship flies off at the same size as the parked ones, so it looks smaller than it did at the old outpost.

The shops were reached in a copy of the game that starts at one, not by travelling there. Other window sizes are not checked.

### Questions

**Is the window worth losing the summary's module counts?** Suggested: yes.

**Do you like the name Star Stop?** Suggested: keep it, or give me another.

**Is this the right look?** The art rules ask for one sample before a set. These are all one design varied by seed, so tell me what to change and it changes everywhere.

Accepting this task keeps the store, its name and the window.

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
