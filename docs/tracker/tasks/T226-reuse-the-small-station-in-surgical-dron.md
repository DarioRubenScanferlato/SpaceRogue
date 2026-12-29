---
id: T226
title: Reuse the small station in Surgical drones
epic: E8
kind: build
status: done
depends_on: []
version: beta
---

## Review brief

Accepting this keeps the compact station in Surgical drones. Three marked medical drones scan a generated ship at its berth. The departure port still uses its larger city layout. No choices, odds or rewards changed.

Replay seed 10, first ship and first bonus, then travel to event 1-1. Compare the treatment scene with the enlarged wiki picture. Chrome checked the full-hull refusal and Leave path, plus both wiki catalogues. Treatment rolls were not replayed manually. The scene is static. No open decision.

![Before · the generic station and shuttle](../../design/pictures/t226-before.png)
![After · drones treating a ship on the compact station](../../design/pictures/t226-after.png)
![The same scene enlarged in the events wiki](../../design/pictures/t226-wiki-events-after.png)
![The separate full-size departure port on seed 10](../../design/pictures/t226-port-after.png)

## Goal

Keep the original compact T179 station as scenery for approved events, starting with the hospital swarm in Surgical drones.

## Requirements

Preserve the compact seeded generator in station.ts when the port grows. Show its landing deck, connected structures and distinct medical activity in Surgical drones. Keep the event choices and odds intact. Coordinate with T194 so the game and wiki show the same art. Use only confirmed content.

## Done when

Check the event in a browser and its wiki page. Show before and after screenshots in the review brief, verify replay with a fixed seed and check that the full port still uses its own layout.

## Progress log

- 2026-12-28, `main`. Started implementation.
- 2026-12-28, `main`. Added compact hospital scene shared by game and wiki. Verified seed 10 in Chrome before and after, checked both wiki images, separate city shipyard, replay, build (existing size warning), typecheck and 612 tests. Treatment odds unchanged, manually took Leave.
