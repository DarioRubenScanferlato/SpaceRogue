---
id: T192
title: Redraw modules in the procedural ship style everywhere
epic: E8
kind: build
status: done
depends_on: []
version: beta
---

## Review brief

Redone for your second note. These are still examples: the game is unchanged.

- **Guns** are one cannon from breech to muzzle, along the module's longest line of cells.
- **Reactors** are one vessel and **shields** one coil round the edge.
- **Single tiles stay** as the tool draws them, one part to a cell. Thrusters and utilities still use them here, and a new item gets them until it has its own drawing.
- **Grid fit.** My ship picture assumed 8 pixels to a cell; these three ships use 4, 4 and 3. Modules are now scaled to each ship's cell.
- **Reactor.** The vessel on a one-cell-wide line, like the T-shaped Surge core, is round.

Rows: Fission core, Surge core, Pulse laser, Rail driver, Flechette rack, Vector jets, Combat thrusters, Heavy screen, Targeting array, Repair gantry. Columns: the game now, then Ferric, Molten, Glacial and Obsidian paint.

![Types in their game colours](../../design/pictures/t192-tool-type.png)
![Types coloured from each ship's paint](../../design/pictures/t192-tool-livery.png)
![Three starting ships, now above and new below](../../design/pictures/t192-tool-ships.png)

**Question:** shall I put this in the game, with type colours? I suggest yes. The catch: a cell is only 3 or 4 hull pixels wide, so at this size most of the detail is lost. In the game I would draw modules finer than the hull, as large as the screen's cell allows.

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

the squished circle in the T shaped module is awful. The ships look messed up though. I understand they have different resolutions wrt modules, but I expect you to scale the module to the correct size to align with the grid

## Progress log

- 2026-12-30, `main`. Started: draw loose and wiki modules with the fitted-part renderer, with a distinct mark per module.
- 2026-12-30, `main`. `moduleSprite` now enlarges the fitted-part renderer on grey paint; marks in `src/scenes/art/moduleMarks.ts` cover every content module, station rewards included. The reward shortcut caught three missing marks before the test list included them. `npm test` (690) and typecheck passed. Chrome checked wiki, port, act reward and first battle. Not checked: Exit Interview card and every module in play.
- 2026-12-30, `main`. Reopened by the owner note: one cohesive drawing per module, less abstract, no repeated tiles.
- 2026-12-30, `main`. Rewrote `src/scenes/art/installedModule.ts`: one connected drawing per module. `npm test` and typecheck passed. Chrome: port, first battle and the reactor wiki page. The module sheet omits drone ports, boosters and some later modules, which were checked on a temporary sheet. Not checked: act reward screen, every module in play.
- 2026-12-30, `main`. Reopened by the owner note on the module tool in `tools/`: making examples with its generator and ship-based palettes. No game change yet.
- 2026-12-30, `main`. Examples for the owner note: `tools/art/moduleStudy.mjs` runs the unzipped tool from `tools/procedural-spaceship-module-designs.zip` with ship-based palettes, soft halo off (pictures `t192-tool-*.png`, on a sheet and on three starting ships). No game code changed. Not checked: in a browser, moving frames, other rotations than the three ships use, modules outside the ten shown.
- 2026-12-30, `main`. Reopened by the owner note: style liked; fix ship alignment, continuous cannons, one drawing for reactors and shields, keep single tiles for new items.
- 2026-12-30, `main`. `tools/art/moduleStudy.mjs` now draws weapons, reactors and shields as one machine inside the tool's plated rim and paints deck cells on the ships. Looked at the type-colour sheet and ship picture. No game code changed. Not checked: vertical and bent weapons, other reactor and shield shapes, a browser.
- 2026-12-30, `main`. Reopened by the owner note: fix the squashed reactor and fit modules to the ship grid.
- 2026-12-30, `main`. Fitted the study's ship modules to each deck's pitch and made the narrow reactor vessel round. Looked at the ship picture. No game code changed.
