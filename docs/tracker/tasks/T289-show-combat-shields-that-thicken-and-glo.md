---
id: T289
title: Show combat shields that thicken and glow with points
epic: E8
kind: build
status: todo
depends_on: []
version: beta
---

## Goal

In a fight, a shield is visible around a ship, and you can read how strong it is at a glance: the more shield points, the thicker and glowier it is.

## Requirements

- Draw a shield around a ship in combat while it holds shield points. A ship with no points has none.
- Thickness and glow both grow with the number of points held, so every point gained or lost changes how it looks. With several shield modules, use their total.
- Apply it to the player and to every enemy ship, including each ship of a split encounter and support ships.
- It follows the points during the fight, including charging, hits, breaking and reaching zero.
- Shots that the shield stops, and the hit effect on it, land on the drawn shield.
- The ship, its modules, charge marks, numbers and targeting stay readable and clickable under the largest shield.
- Rendering only. No change to combat rules or balance.
- Follow `docs/design/art-style.md` and the owner's newest notes on T286: no harsh black edges by default, and colours that are not too saturated or contrasty.

Suggestions: reuse the shield module colour, cap the thickness at a high point count so it never swamps the ship, and dim the shield while it is stunned, because it then stops nothing.

## Done when

- A muted browser check shows both sides with no shield, one point and many points, and the steps between are visibly different.
- The same check shows a hit on a shield and a shield breaking.
- A split encounter shows each ship's own shield without them running into each other.
- The review card has in-game screenshots comparing the point counts.
- `npm test` and `npm run typecheck` pass.
