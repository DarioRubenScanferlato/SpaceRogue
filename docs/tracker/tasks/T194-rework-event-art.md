---
id: T194
title: Rework event pictures in the procedural art style
epic: E8
kind: build
status: todo
depends_on: []
version: beta
---

## Goal

Replace the event pictures, which the owner finds poor, with art that belongs with the ships and stations.

## Requirements

- Match the procedural ships (`src/scenes/art/generatedShip.ts`, `shipPalettes.ts`) and space stations (`station.ts`): pixel scale, palettes, shading and mechanical detail.
- Cover every event in the game, on the event screen and on the wiki's event pages. `eventPicture` in `pictures.ts` draws them now.
- Each picture shows its own situation, and reuses the ship and station generators where the scene has a ship or a station.
- Rejected or unconfirmed events get no art.
- Remove the rectangular frame and background generation inside the event.

## Done when

- No event shows an old-style picture, in the game or the wiki, and no two events look the same.
- Screenshots of all events, as a sheet or one by one, are in the review brief.
- `npm test` and `npm run typecheck` pass.
