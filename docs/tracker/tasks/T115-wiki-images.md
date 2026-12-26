---
id: T115
title: Show each entry's game art in the content wiki
epic: E7
kind: build
status: done
depends_on: [T61, T96]
---

## Goal

Let the owner compare each entry's image with its stats and write feedback without leaving the tracker wiki.

## Requirements

- Show the matching illustration beside each wiki entry that has game art, including ships, enemies, modules, items, trade goods and events.
- Use the same art as the game. Keep images in sync when sprites change, including the T114 redraw. Document any regeneration step.
- Preserve pixel edges and proportions. Let the owner open a larger view and return to the same entry.
- Keep entries without artwork readable and reviewable. Never substitute another entry's image.

## Done when

- Tests cover matching entries to artwork, missing images and names shared across categories.
- In the browser, check an example from every illustrated category and an entry without art. Verify images remain paired with their entries after searching and filtering.
- Verify that opening an image preserves the current review and comment, and that saving a review still works using test data.

## Progress log

- 2026-12-25, `main`. Started wiki sprite previews.
- 2026-12-25, `main`. The wiki renders live game sprites, including trade goods and generated references. Chrome verified every category, missing art, filtering, search, enlarged images and draft preservation. Saved and reloaded a review in an isolated copy. No owner reviews modified. All 384 tests and typechecking passed. Did not check other browsers.
