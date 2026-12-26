---
id: T31
title: Level 1 and 2 enemies
epic: E4
kind: build
status: done
depends_on: [T28, T29, T30, T34, T35, T37, D15]
version: alpha
---

## Goal

Enough variety that the right switches differ from fight to fight.

## Requirements

- Add the approved enemies to `src/content/enemies.ts`.
- Place them on the map as D13 says.

## Done when

- The simulator report covers each, against the level targets.

## Progress log

- 2026-12-24, `main` (not committed): Static wisp, Cinder moth, Ore crawler, Corsair cutter, Lancer interceptor and Bastion picket are in, picked at random as in the alpha. `npm run sim` reports each against its level targets. Also built enemy shields and evasion, and ammo and ore rewards, which they need. Fought five of them in headless Chrome with no page errors.
