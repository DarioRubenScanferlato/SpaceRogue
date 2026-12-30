---
id: T288
title: Give each station upgrade its own look on the hull
epic: E8
kind: build
status: in_review
depends_on: [T262]
version: beta
---

## Review brief

Each of the nine station rewards now has its own shape on the hull. Cells, placement and effects are unchanged.

**Before** (six rewards drew only three looks between them):

![Station rewards before](../../design/pictures/t288-before.png)

**After:**

![Station rewards after](../../design/pictures/t288-after.png)

**Salvage welder with Reactive plating in a fight**, before and after. Before, one covered the other and looked like a single pair of wings:

![Salvage welder and Reactive plating in a fight](../../design/pictures/t288-fight.png)

**Trade-offs.**

- The big armoured wings and engine pods are gone: the new shapes are smaller and more open.
- A shape takes the nearest free place that no deck cell covers, so buying deck cells can move it.
- With many rewards at once the hull gets crowded. Pairs are tested never to overlap; three or more are not tested for it.

**Question.** Do any two still look too alike, or does one not read as what it does? Suggested: accept, and name any to redraw. My weakest is the Outrigger battery beside Long barrels, both pale guns pointing forward.

Accepting this task means these nine shapes are how the rewards look.

## Goal

You can tell from the hull which station rewards a run has taken.

## Requirements

- Owner request (2026-12-30): "boss reward ship upgrades should look different from each other - in a run I had 2 bonuses that resulted in the same-looking wings or thrusters."
- Today the nine station rewards grow only three kinds of hardware. Trim fins, Salvage welder, Reactive plating and the Keel bunker all grow armoured wings. Exhaust feed, Auxiliary coil and the Vane reactor grow a drive assembly. Long barrels and the Outrigger battery grow gun mounts.
- Each of the nine gets its own shape, not only its own colour, and reads as what it does.
- Any two of them on one ship are told apart at the fight's pixel scale.
- Follow [the art style rules](../../design/art-style.md) and keep the hull's own materials and lighting.
- Keep the rules as they are: the same cells, placement and effects (T258, T262). Equipment details still leave with the module.

## Done when

- Tests show that each reward draws differently from every other, alone and in pairs, on several hull seeds.
- In the browser, show a sheet of all nine and a fight with two rewards that shared a look before. Include screenshots.
- Run `npm test` and `npm run typecheck`.

## Progress log
- 2026-12-30, `development`. Claimed for work-on-ready.
- 2026-12-30, `development`. Each station reward has its own shape (`rewardShapes.ts`), placed so none covers another or sits under a deck cell; `Part.from` records which reward grew it. Checks: `npm test` 901 pass (new tests: all nine differ alone and in pairs on five hulls, no overlap), `npm run typecheck`, `npm run build`, muted headless Chrome sheet and fight, before and after. Not checked: the ship panel and port reward preview screens with the new shapes, or three or more rewards for overlap.
