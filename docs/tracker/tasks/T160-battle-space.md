---
id: T160
title: Give ships more room in combat against a procedural sky
epic: E8
kind: build
status: in_review
depends_on: [T25, T158]
version: beta
---

## Review brief

The battle sky comes from the current chart. The flight area grows by up to 128 pixels when there are fewer module rows and stays fixed during a fight.

Is the ship size and contrast right for an opening fight? Compare the space given to the ships and controls below. A crowded late fight, boss volley and multiple reactors still need verification.

![Starter fight with room for one weapon row](../../design/pictures/t160-start.png)

## Goal

Let both ships and the action between them fill the available combat space.

## Requirements

- Reuse the seeded star chart scenery so the fight feels located along the route. Keep ships, projectiles and attack warnings distinct against bright features.
- Size the flight area around the rows actually needed for equipment, items and controls. Enlarge both ships on sparse loadouts and give space back as the inventory grows.
- Keep the layout steady during combat. Preserve targeting, inspection, timing cues and access to every control.

## Done when

Compare in-game screenshots of a starter fight and a crowded late fight. Check a boss volley, long labels and item use for clipping, overlap and misplaced effects.

## Progress log

- 2026-12-26, `main`. Started implementation.
- 2026-12-26, `main`. The fight now has the run's star chart, dimmed, behind it. When the module rows leave room, the flight area grows by up to 128 px and both ships are drawn bigger; the size is set as the fight starts and doesn't move. Typecheck and tests passed. Checked a starter fight in Chrome seed 1. Not checked: a crowded late fight, a real boss volley, item use or a ship with several reactors. A very long enemy name would run into the hull figure; no current enemy is that long.
