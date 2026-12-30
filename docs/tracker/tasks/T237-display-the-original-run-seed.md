---
id: T237
title: Display the original run seed
epic: E9
kind: build
status: done
depends_on: []
version: beta
---

## Review brief

The seed appears when hovering over the Act / Jump text and hides when the pointer leaves. The flight log no longer repeats it. Accepting this means the hover presentation is ready for playtesting. The change is on main (commit `d6a552d`). Port and map were checked with seed 215 in Chrome; terminal screens and act transitions were not replayed for this change.

![Port without hover](../../design/pictures/t237-hover-hidden.png)
![Port with hover](../../design/pictures/t237-hover-port.png)
![Map with hover](../../design/pictures/t237-hover-map.png)

## Goal

Make playtest reports reproducible.

## Requirements

Keep the initial seed readable through travel, fights and act transitions.

## Done when

Verify in Chrome with screenshots, test the behavior and pass `npm test` and `npm run typecheck`.

## Owner note

make it only visible if you hover on the Act/jump text in the gui

## Progress log

- 2026-12-29, `main`. Started implementation.
- 2026-12-29, `main`. Original seed verified in Chrome through travel and in the full replay. Typecheck and 640 tests passed.

- 2026-12-29, `codex/t237-seed-hover`. Started the owner-requested hover change.
- 2026-12-29, `codex/t237-seed-hover` (d6a552d). Seed appears on Act / Jump hover and is removed from the flight log. Chrome checked the port and map on seed 215; 667 tests and typecheck passed in the branch. Terminal screens and act transitions were not replayed; Merged into the owner checkout; terminal screens and transitions remain unverified for this change.
