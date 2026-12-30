---
id: T282
title: Generate space convenience store backdrops for shops
epic: E8
kind: build
status: todo
depends_on: []
version: beta
---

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
