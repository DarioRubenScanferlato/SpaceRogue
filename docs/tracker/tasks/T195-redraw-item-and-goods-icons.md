---
id: T195
title: Redraw item, goods and resource icons in the procedural style
epic: E8
kind: build
status: todo
depends_on: []
version: beta
---

## Goal

Bring the remaining content art, the small icons, into the same style as the ships and stations.

## Requirements

- Match the procedural ships (`src/scenes/art/generatedShip.ts`, `shipPalettes.ts`) and space stations (`station.ts`): pixel scale, palettes, shading and mechanical detail.
- Cover items, consumables, trade goods and the resource instruments drawn by `pictures.ts`, in the game and the wiki.
- Keep each icon readable and distinct at the size it is shown (T176).
- Unconfirmed proposals get no art.

## Done when

- No item, consumable, trade good or resource shows an old-style icon.
- Screenshots of the ship panel, shop tabs, resource strip and wiki pages are in the review brief.
- `npm test` and `npm run typecheck` pass.
