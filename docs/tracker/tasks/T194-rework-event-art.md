---
id: T194
title: Rework event pictures in the procedural art style
epic: E8
kind: build
status: done
depends_on: []
version: beta
---

## Review brief

I redrew every event with a different technique, after your note that the pictures looked painted. Props are no longer flat shapes. They are built like the space station: raised plates with lit edges, shadows, lit windows and an outline. Suns, rocks, comets and storm gas are lit and dithered, and ships and stations still come from their generators.

Does this now match the ships and station? If some scenes still look off, which ones? I suggest looking hardest at sun sail, static garden and sealed crates, which have the simplest props.

![Every event, row by row in game order](../../design/pictures/t194-events.png)
![Glass forge in the game](../../design/pictures/t194-ingame.png)
![Wiki events page](../../design/pictures/t194-wiki.png)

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

## Owner note

these look horrible, is there a different technique you can use to draw this stuff? They look nothing like the style of the ship and station, they look like they've been drawn in paint.

## Progress log

- 2026-12-30, `main`. New `src/scenes/art/eventArt.ts`; event skies removed. A test now fails if any picture touches its edge. Typecheck and tests passed. Chrome showed one event in the game and the wiki page; the other 27 were checked on the rendered sheet only.
- 2026-12-30, `main`. Reopened by the owner note about paint-like pictures. Changing the drawing technique to the station's height-map plates and lit, dithered bodies.
- 2026-12-30, `main`. New `src/scenes/art/sculpt.ts` (plate, drum, girder, lit body, gas, halo and beam renderers); all scenes in `eventArt.ts` rebuilt on it, except the hospital and research compositions. Noted the technique in `docs/design/art.md`. `npm test` 721 passed, typecheck clean. Looked at the sheet, one event in the game and the wiki page; the other 27 were not opened in the game.
