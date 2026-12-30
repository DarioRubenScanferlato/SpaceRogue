---
id: T289
title: Show combat shields that thicken and glow with points
epic: E8
kind: build
status: in_review
depends_on: []
version: beta
---

## Review brief

In a fight, a ship that holds shield points now has a shield round its hull. It follows the ship's shape and gets thicker and brighter with every point.

**0, 1, 4 and 10 points**, your ship left and the enemy right. The shield stops getting thicker at 10 and keeps getting brighter.

![No shield, one, four and ten points](../../design/pictures/t289-steps.png)

**Three ships, each with its own shield** (first row), and **a stunned shield**, which stops nothing and so is drawn faint (second row).

![A three-ship encounter and a stunned shield](../../design/pictures/t289-groups.png)

**A break**, frame by frame: the shield holds, a shot lands on it and ripples, and the last of it flies apart.

![A shield taking a hit and breaking](../../design/pictures/t289-break.png)

**Choices I made.** The shield is a shell that follows the hull, not a round bubble, so it stays close and ships in a group don't overlap. In a group it is drawn slimmer. A shot it stops ends on the shell; the shell keeps its strength until the shot arrives.

**Checked** in muted headless Chrome, from a test fight with set point counts. **Not checked:** a long fight played by hand, or other window sizes.

**Question.** Does the look and the thickness at high counts suit you? Suggested: accept, and tell me if 10 points feels too heavy.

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

## Progress log
- 2026-12-30, `development`. Claimed: a shield drawn round each ship in combat that grows thicker and brighter with its points.
- 2026-12-30, `development`. 2026-12-30, `development`. Added a shield shell that follows each hull (`src/scenes/art/shield.ts`, `shieldView.ts`): thicker and brighter per point, slimmer in groups, faint while stunned, shattering at zero; stopped shots and their ripple land on it. No rules changed. Checks: `npm test` (906), `npm run typecheck`, muted headless Chrome with 0, 1, 4 and 10 points, two and three ships, stun, a hit and a break, card pictures in My queue. Not checked: a long hand-played fight, other window sizes.
