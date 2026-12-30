---
id: T276
title: Replace long combat texts with buttons that explain on hover
epic: E9
kind: build
status: todo
depends_on: []
version: beta
---

## Goal

The combat screen reads at a glance, and the detail is there when you point at it.

## Requirements

- Owner request (2026-12-30): "In combat ui, replace long cluttering texts with buttons that have a description on hover."
- Cover every long or repeated line on the combat screen. Examples: the enemy's behaviour note ("Two tow drones. A third launches below half hull. Aim a weapon at a drone to disable it."), shield and status explanations, the stat line under each weapon and the key hints under Pause and Speed. List what was changed on the review card.
- Each becomes a short button or icon. Its description appears on hover and pins on click, as module details do (T173). It can be read while the fight is paused and never covers the control being used.
- What you need to act on stays visible without hovering: hull, charge, the time to the next attack, a shortfall of power and active effects.
- No change to combat rules.

## Done when

- In the browser, play a fight with a drone carrier, one with a shielded enemy and one with two ships. Each replaced description appears on hover and pins on click.
- Include screenshots before and after, and one with a description open.
- Run `npm test` and `npm run typecheck`.
