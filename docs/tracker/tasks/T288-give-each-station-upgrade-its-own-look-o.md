---
id: T288
title: Give each station upgrade its own look on the hull
epic: E8
kind: build
status: todo
depends_on: [T262]
version: beta
---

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
