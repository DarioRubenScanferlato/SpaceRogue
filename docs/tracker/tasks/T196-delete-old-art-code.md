---
id: T196
title: Delete the old art code and pictures
epic: E8
kind: build
status: todo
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
