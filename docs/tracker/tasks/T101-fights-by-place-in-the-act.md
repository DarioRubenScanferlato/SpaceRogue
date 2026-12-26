---
id: T101
title: Fights get harder along the act
epic: E4
kind: build
status: done
depends_on: [D23, D34]
version: alpha
---

## Goal

From your answer to D23: fights are fixed by the seed, the first ones are challenge rating 1, then 2, and you meet 3s by the end of act 1.

## Requirements

- Act 1 enemies are rated 1 to 3, leaving the higher ratings to acts 2 and 3.
- Each battle node's enemy is drawn with the seed from the rating its place on the map calls for.
- Fights against several ships at once are beta, and not built.

## Done when

- Tests show the same seed gives the same enemies, and that no path meets a 3 before the last layers.
- Catalogues regenerated.

## Owner note

Elites should be scattered around the map, from node 4 onward, but there should be only 3-4 elite nodes per act. To be honest my system for allocating monster sucks, and if you have a better proposal let me know.

## Progress log

- 2026-12-25, `main` (not committed): started.

## For you to check

- I read your "challenge rating 1, 2, 3" as the act 1 ratings: weak enemies are now 1, standard ones 2, elites 3. Ratings 4 to 10 are left for acts 2 and 3.
- The map has 11 layers before the boss. Layers 1 to 5 have 1s (two or three fights on most routes), 6 to 9 have 2s, 10 and 11 have 3s.

## Progress log

- 2026-12-25, `main` (not committed): enemies re-rated, and each battle node draws from the rating of its layer (`fightRatings` in `src/content/run.ts`). `npm test` and typecheck passed, with tests over 200 seeds. Not played through a whole run.
- 2026-12-26, `main`. Started implementation.
- 2026-12-26, `main`. Applied D34, which supersedes the earlier last-layers-only condition. Three or four visible elites occupy distinct steps 5–11, with a protected path around them. Regenerated docs, passed typecheck and 464 tests including 200 seeds. Chrome seed 33 entered a step-five elite. Whole-run simulation won 21.8% avoiding fights versus 5.7% upgrading. Balance follow-up T122.
