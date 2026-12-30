---
id: T196
title: Delete the old art code and pictures
epic: E8
kind: build
status: done
depends_on: [T192, T193, T194, T195]
version: beta
---

## Goal

Leave only the procedural art style in the code and the current docs.

## Requirements

- Delete the old drawing code that nothing needs any more, such as `modules.ts`, the hand-drawn parts of `ships.ts` and `pictures.ts`, and shared helpers that lose their last user. Remove their tests, texture functions and wiki registrations.
- Check the backgrounds, star chart, map markers and shot effects too. Report any that still look like the old style, and add a task for each.
- Update or remove `tools/art/gallery.mjs`, `tools/art/sample.mjs`, the old sprite sheets in `docs/design/pictures/` and the sections of `docs/design/art.md` that describe the old style.
- Keep pictures that finished tasks link to as history.

## Done when

- No code on `main` draws in the old style, and searching for the removed functions finds nothing.
- `docs/design/art.md` describes only the current style, and no doc has a broken picture link.
- `npm run build` passes, and a play through port, shop, event and battle, with the wiki open, shows no missing art.
- `npm test` and `npm run typecheck` pass.

## Progress log
- 2026-12-30, `main`. Audit remaining art paths and retire fixed hulls and obsolete samples.
- 2026-12-30, `main`. Removed the fixed hull renderer, deckless grid layout, stale starter registrations, sample tool and unused shape helpers. The module scaler and icon dispatcher already use the current renderers. Rebuilt all three galleries and updated the art guide. No removed symbols remain in source. All 358 local picture links resolve. Chrome with the wiki open showed the port, Goods, chart, Glass forge and Scrap skiff on seed 1 and Sealed crates, Ion squall and the shop on seed 58. The sky, planetary detail and layered shot effects fit. Checked one fight through impact, not every projectile family. Two live scenery details still look dated, tracked separately as requested in T267 (shop outpost) and T268 (markers). Build, typecheck and 817 tests passed. Vite still warns about bundle size.
