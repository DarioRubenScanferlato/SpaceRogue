---
id: T263
title: Simplify ship selection with hover details
epic: E9
kind: build
status: done
depends_on: []
version: beta
---

## Review brief

The icon beside each name is the ship mod. Hover for its name and effects or click to pin. On the deck, hover a gold W or T for its restriction. Clicking a module pins its stats. Empty cells and the gaps around weapon bays are safe to inspect. Choose the ship with **Pick this ship** or the card outside the preview.

**Keep the cleaner cards?** I recommend this layout. It leaves space between equipment rows, though players now need to hover to compare mod effects. Chrome checks covered all six offers on seeds 2 and 3, including weapon bays and an unrestricted deck. Touch input was not tested.

![The three offers on seed 3](../../design/pictures/t263-idle3.png)

![Hovering the Manifest reader icon](../../design/pictures/t263-icon3-1.png)

![Thruster socket on Gilded Spur](../../design/pictures/t263-thrusters3-0.png)

![Weapon socket on the same deck](../../design/pictures/t263-weapon3-0.png)

![Detached weapon bay on seed 2](../../design/pictures/t263-bay2-0.png)

## Goal

Make the three ships easier to compare while keeping mod effects and deck restrictions easy to discover.

## Requirements

- On each offer, show the starting ship mod only as its icon beside the ship name. Hovering the icon reveals the mod name and effect. Remove the separate mod text and description from the card.
- Keep reserved cells marked on the preview grid. Remove the permanent explanation and show the applicable restriction when hovering a reserved cell, including cells in weapon bays.
- Keep the deck visible while inspecting it. Preserve module inspection, pinned details and ship selection.

## Done when

- All three cards show the correct icon without crowding the ship name. Hovering different icons shows the corresponding effects.
- Check weapon-only and thruster-only cells, an unrestricted cell and a deck with no reservations. Moving away clears unpinned hints. Inspecting the grid never selects a ship.
- Play through selection into the port in the beta browser build. Include screenshots of the idle cards and both kinds of hover in the review brief.
- Run `npm test` and `npm run typecheck`.

## Progress log
- 2026-12-30, `main`. Move the starting mod beside the ship name and show restrictions over inspected cells. Verify pinning, bay coverage and port entry.
- 2026-12-30, `main`. Mod details now live behind the icon and W/T hints appear at the hovered deck. Chrome checked six offers on seeds 2 and 3, empty and occupied cells, pin and dismiss, all reserved cells including both bays, the unrestricted deck and both first ships through to port. Updated the verification helper to pick via the button and replayed the pick. Typecheck and 822 tests passed. No touch check. Owner to review spacing and discovery.
