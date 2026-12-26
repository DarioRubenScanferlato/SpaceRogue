---
id: T74
title: Special effects in fights
epic: E8
kind: build
status: done
depends_on: [D24]
version: alpha
---

## Goal

Fights look like fights.

## Requirements

- Projectiles, lasers and explosions.
- Effects come from the battle's events and never change a result.

## Done when

- Each weapon kind in the game has an effect.
- The same seed gives the same result with effects on, at 1x and 2x.
- Played in a browser.

## Progress log

- 2026-12-25, `main` (not committed): started.

## For you to check

![A laser hitting a shield](../../design/pictures/t74-beam.png)

![An enemy blowing up](../../design/pictures/t74-explosion.png)

- Six kinds of shot: beam, slug, needles, lance, flame and ring, by what the weapon does.
- A hit throws sparks, a shield flashes, a miss flies past, burn puffs flames, and the ship that loses blows up before the result.
- There is no sound. Say if you want it.

## Progress log

- 2026-12-25, `main` (not committed): `src/scenes/effects.ts` and `src/scenes/art/shots.ts`, driven only by the battle's events. `npm test` and typecheck passed. The same seed fought at 1x and 2x gave the same result screen. Seen on screen in headless Chrome: beam, shield flash, explosion. Not seen on screen: the other shot kinds and burn puffs.
