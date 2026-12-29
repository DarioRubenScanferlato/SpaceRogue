---
id: T230
title: Simulate three acts and rank ship mods
epic: E6
kind: build
status: done
depends_on: [T229]
version: beta
---

## Review brief

**Do you accept this 16-jump baseline for the recovery experiments?** I recommend testing T231 first, restoring half the missing hull after clearing a station, then comparing the same seeds before changing shops or rest stops.

[Read the campaign study and all 24 ship mod rankings](../../design/campaign-study.md). Of 3,000 normal starts, 714 reached Act 2, 249 reached Act 3 and 178 won. Act 2 entrants averaged 46.3% hull. Only 52.5% of ships arriving at half hull or below made the ninth jump, against 75.5% of healthier arrivals. A transition repair alone cannot help the 76.2% that failed in Act 1.

In a separate 75,000 attempts, Hair-trigger relays led at 11.1% wins, Nanite paste at 9.1% and Fuel rebate chit at 7.4% versus 4.0% without a mod. The same three led for both route preferences. Each mod was granted free at the start. The pilot skips manual power changes, optional loot and consumables. Use these comparisons for tuning, not as human win-rate targets.

Reproduce with `npm run --silent sim -- --campaign`. This task changes no gameplay or graphics.

## Goal

Measure survival, hull, resources and progression over thousands of complete seeded beta attempts with different route preferences. Compare the benefits of each ship mod in matched simulations.

## Requirements

Use the beta rules and fixed seeds. Preserve the owner’s decisions and document any tuning assumptions.

## Done when

Document reproducible commands, assumptions, per-act results, item rankings and limitations. Test progression through all exits and reproducibility. Run `npm test` and `npm run typecheck`.

## Progress log

- 2026-12-28, `main`. Started implementation.
- 2026-12-28, `main`. Simulated 78,000 attempts. Independently reproduced the survival and ranking tables with the CLI and verified the additional route splits and intervals against saved seed results. Chrome showed all six tables. Typecheck, strict simulation check, build and 631 tests passed. Existing bundle warning remains. No human playtest or recovery changes.
- 2026-12-29, `main`. Owner accepted the 16-jump simulation baseline in chat and requested proceeding with repairs.
