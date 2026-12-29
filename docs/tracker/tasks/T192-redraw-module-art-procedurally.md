---
id: T192
title: Redraw modules in the procedural ship style everywhere
epic: E8
kind: build
status: todo
depends_on: []
version: beta
---

## Goal

Show every module in the same style as the generated ships, in the wiki and in the game.

## Requirements

- Match the procedural ships (`src/scenes/art/generatedShip.ts`, `shipPalettes.ts`) and space stations (`station.ts`): pixel scale, palettes, shading and mechanical detail.
- The content wiki still draws modules with `moduleSprite` in `modules.ts`, the old plate style. Fitted modules already use `installedModule.ts` (T143, T186), which may be the place to start.
- Cover every place that shows a module: the wiki pages, loose and packed stock, inspection panels, offers and battle. Keep shapes, rotations and module types easy to tell apart.
- Only draw modules that are already in the game or approved. An unconfirmed proposal shows text only.

## Done when

- No wiki page or game screen shows a module in the old plate style.
- Before and after screenshots of the wiki and the game are in the review brief.
- `npm test` and `npm run typecheck` pass.
