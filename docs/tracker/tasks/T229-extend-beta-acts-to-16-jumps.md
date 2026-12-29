---
id: T229
title: Extend beta acts to 16 jumps
epic: E1
kind: build
status: done
depends_on: []
version: beta
---

## Review brief

Beta now takes 16 jumps per act and 48 to finish. The port is jump zero. Choose a lane on jump eight and reach its station on sixteen. The opening seven ordinary layers use the easier Act 1 enemies. Elites can appear from jump seven. No recovery changes are included.

Drag upward or downward on seed 1 after taking the first ship and bonus. The longer map changes seed outcomes, including the local boss shortcut, now seed 2. The simulator will measure survival separately.

![Beta seed 1 at the starting port after departure](../../design/pictures/t229-start.png)
![Commit to a lane on jump eight](../../design/pictures/t229-fork.png)
![All three exits at jump sixteen](../../design/pictures/t229-exits.png)

## Goal

Make each beta route 16 jumps including the station, excluding the starting port.

## Requirements

Use the beta rules and fixed seeds. Preserve the owner’s decisions and document any tuning assumptions.

## Done when

Check all three acts, exit lanes, encounter ratings, seeded replay and the map in Chrome. Run `npm test` and `npm run typecheck`.

## Progress log

- 2026-12-28, `main`. Started implementation.
- 2026-12-28, `main`. Extended beta to 48 jumps, adjusted lane labels and refreshed wing and boss scenario seeds. Verified the full three-act transition fixture, 100 maps and real Chrome panning to the exits and back into combat. Tests and typecheck passed. Recovery remains unchanged.
