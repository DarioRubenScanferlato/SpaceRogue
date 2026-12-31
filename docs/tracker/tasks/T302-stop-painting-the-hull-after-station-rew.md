---
id: T302
title: Stop painting the hull after station rewards
epic: E10
kind: build
status: todo
depends_on: []
version: beta
---

## Goal

Colour is no longer given for free. A ship keeps its starting primer until the player takes a paint ship part.

## Requirements

- Owner request (2026-12-31): "Remove automatic color upgrades after boss - color upgrade should be a ship part reward that grants no additional cells - only a bonus".
- Today the first station reward paints the new hardware and a stripe in the seed's colours, and the second paints the whole hull (T258, T265). Remove both steps. Newly grown hardware is drawn in the primer too.
- The four starting finishes stay. The hardware's shapes, cells and effects don't change.
- Paint parts arrive with T306, so until then no ship changes colour.
- Update the colour rules in AGENTS.md and [edge rewards](../../design/edge-rewards.md).

## Done when

- A test shows that a ship keeps its primer after one and after two station rewards, and that the rewards still change its shape.
- In the browser, take a station reward and show the hull in the preview, the ship panel and a fight. Include screenshots.
- Run `npm test` and `npm run typecheck`.
