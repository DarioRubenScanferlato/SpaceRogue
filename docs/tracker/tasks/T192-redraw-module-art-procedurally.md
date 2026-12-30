---
id: T192
title: Redraw modules in the procedural ship style everywhere
epic: E8
kind: build
status: todo
depends_on: []
version: beta
---

## Review brief

Every module now uses the fitted-part style of the generated ships, in the wiki, stock, offers, reward cards and battle. Loose parts sit on neutral grey plates. Each has a frame in its type's colour and its own small mark, so about 95 modules stay distinct at 8 pixels a cell.

The trade-off: the old 32 pixel drawings showed more, such as crates and dishes. Are the marks readable enough for you? I suggest keeping them and naming any you confuse, since each is a four-line glyph that is quick to change.

![Module sheet before](../../design/pictures/t192-before.png)
![Module sheet after](../../design/pictures/t192-after.png)
![Wiki before](../../design/pictures/t192-wiki-before.png)
![Wiki after](../../design/pictures/t192-wiki-after.png)
![Space port before](../../design/pictures/t192-port-before.png)
![Space port after](../../design/pictures/t192-port-after.png)
![Act reward before](../../design/pictures/t192-reward-before.png)
![Act reward after](../../design/pictures/t192-reward-after.png)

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

## Owner note

ok they do have a better style. The weapons look ok but other modules seem too abstract, and I don't like that many tiles are copy pasted. Reactors should look like a cohesive unit, not many separate cells.

## Progress log

- 2026-12-30, `main`. Started: draw loose and wiki modules with the fitted-part renderer, with a distinct mark per module.
- 2026-12-30, `main`. `moduleSprite` now enlarges the fitted-part renderer on grey paint; marks in `src/scenes/art/moduleMarks.ts` cover every content module, station rewards included. The reward shortcut caught three missing marks before the test list included them. `npm test` (690) and typecheck passed. Chrome checked wiki, port, act reward and first battle. Not checked: Exit Interview card and every module in play.
