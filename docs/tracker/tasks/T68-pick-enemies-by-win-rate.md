---
id: T68
title: Pick enemies by how often they are beaten
epic: E4
kind: build
status: done
depends_on: [T23, T31, D26, D37, T81]
version: beta
---

## Review brief

Acts 2 and 3 now place enemies by simulated strength (D37): jumps 1–5 draw the weakest third, 6–10 the middle and 11–15 the strongest. Ratings are 4 to 6 in Act 2 and 7 to 9 in Act 3. Act 1 already matched its ranking and is unchanged. Elites are rated 7 and 10 so they never mix with ordinary fights. The higher ratings also pay bigger fight bonuses.

The trade-off: Act 2 got easier. In the simulation, clears rose from 25% to 38% of the ships that reach it, because its first jumps now meet the weakest enemies. Act 3 is about the same (41% to 39%). Is that all right? I suggest keeping the bands and letting T235 raise Act 2 if it plays too soft. [Table and method](../../design/act-ratings.md#bands-as-built-t68).

The screenshot comes from a throwaway copy that starts on the Act 2 roster. Accepting means this placement is what you meant by D37. The change is not committed yet.

![A first-jump Act 2 fight](../../design/pictures/t68-act2.png)

## Goal

From D13 and D26: balance how enemies appear by how often they win in simulations, in the beta. The alpha picks at random.

## Requirements

- Rate each enemy from the simulator's win rate.
- Say which ratings appear where on the map. Ask the owner first.

## Done when

- Tests with fixed seeds.

## Progress log

- 2026-12-25, `main`. Started implementation.
- 2026-12-25, `main`. Queued the rating and placement proposal in D37 before changing the map. Corrected the stale T93 reactor note in the enemy catalogue. Typecheck and tests passed. No beta map built.
- 2026-12-26, `main`. T126 removed the duplicate unblock request. The decision dependency controls readiness.

- 2026-12-26, `main`. Started implementation.
- 2026-12-26, `main`. Not built; returned to todo. D37 ranks acts 2 and 3 against the fleet entering each act, but those acts only hold scaled copies of act 1 enemies until T81, and the simulator stops at the first boss. Best done after T81, with the simulator extended to capture the fleet entering each act.
- 2026-12-26, `main`. Rate enemies against the fleets entering each act once T81 extends the simulator.
- 2026-12-30, `main`. Claimed. Applying D37 to the 15-step map.
- 2026-12-30, `main`. Banded the Act 2 and 3 templates in `src/content/run.ts` (D37), with tests in `src/game/ratings.test.ts`. Changed one campaign test seed (smugglers out of fuel: 1 to 6). `npm test` 760 passed, typecheck clean, build succeeded, `npm run docs` run, `--ratings` and `--runs` compared. One Act 2 battle checked in headless Chrome on a staged copy. Not checked: Act 3 in the browser, a full run by hand.
