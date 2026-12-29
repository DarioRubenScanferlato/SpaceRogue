---
id: T193
title: Redraw the remaining hand-drawn ships and enemies procedurally
epic: E8
kind: build
status: todo
depends_on: []
version: beta
---

## Goal

Retire the old hand-drawn ships, so every ship the player or the wiki shows looks generated.

## Requirements

- Match the procedural ships (`src/scenes/art/generatedShip.ts`, `shipPalettes.ts`) and space stations (`station.ts`): pixel scale, palettes, shading and mechanical detail.
- Beta map battles already use generated fleets (T171). The Wooden frigate, bosses, station guards and event fights can still use the hand-drawn path in `ships.ts`. So do the wiki's ship and enemy pages.
- Keep a boss or special enemy recognisable, and keep the same picture for the same seed.
- This changes art only. Enemy stats and rules stay as they are.

## Done when

- Every enemy that can appear in a beta run, and every ship and enemy entry in the wiki, is drawn by the procedural generator.
- Screenshots of the boss, a station guard, an event fight and the wiki enemy page are in the review brief.
- `npm test` and `npm run typecheck` pass.
