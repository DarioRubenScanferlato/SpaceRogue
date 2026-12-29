---
id: T208
title: Keep shops out of the first two map layers
epic: E1
kind: build
status: done
depends_on: []
version: beta
---

## Review brief

Shops now start at step three or later in every act. Later openings absorb displaced shops when route spacing permits. Across 500 beta seeds, choosing branches uniformly gives 1.18 shops per route on average, previously 1.24. Rest visits stayed close at 1.14 versus 1.11.

The Act 1 route simulator played 600 starts per strategy. Fuel losses stayed at 0.2% when avoiding battles and 0% when seeking them. Runs spending their last round fell from 3.0% to 2.5% and from 3.5% to 3.3%, respectively. Wins fell from 21.8% to 16.3% and from 6.3% to 5.0%. The changed map also changes later encounters, so this comparison cannot isolate the cause. Later acts were checked for map placement only.

Does the opening feel too punishing? I recommend accepting the placement rule and testing difficulty separately before changing combat or prices. Compare the first two rows after leaving port in seed 5. Both screenshots are live beta runs.

![Before · seed 5 offered a shop on the first jump at left](../../design/pictures/t208-previous.png)
![After · same seed with the first shop delayed until at least step three](../../design/pictures/t208-map5.png)

## Goal

A run shouldn't offer a shop right after leaving port.

## Requirements

- No shop node appears in the first two layers after the start, in any act, since each act begins at a port.
- Rest stops, battles and events stay as they are. Keep about the same number of shops per route, further on.
- The same seed still gives the same map.

## Done when

- A test generates many seeds and finds no shop in the first two layers of any act.
- `npm run sim -- --routes` shows runs don't run out of fuel or supplies noticeably more often.
- `npm test` and `npm run typecheck` pass.

## Progress log

- 2026-12-27, `main`. Started implementation.
- 2026-12-27, `main`. Reproduced an early shop on seed 1. Checked 200 seeds per act and replay, measured 500 route seeds, compared 1,200 simulated starts, and verified the seed 5 beta map in Chrome. Added fuel losses and ammo depletion to the route report. Build, tests and typecheck passed. Review lower simulated wins. Later-act balance not simulated.
