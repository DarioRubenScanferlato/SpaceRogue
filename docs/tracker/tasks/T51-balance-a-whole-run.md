---
id: T51
title: Balance a whole run
epic: E6
kind: build
status: done
depends_on: [T40, T41, T42, T50]
version: alpha
---

## Goal

Fuel, hull and credits should press all the way. Today no route to the boss runs out of fuel.

## Requirements

- Extend the simulator to whole runs.

## Done when

- A report of how often runs end by hull, by fuel and by winning.

## Balance evidence from T50

In isolated full-hull Dreadnought fights, 22% of 81 starting loadouts won with one starting weapon. All 49 loadouts that fit a stocked Slug cannon won with it added. Check how often real routes reach the boss with enough hull and ammo, and whether other builds can compete.

## Baseline before T109 and T101

Seeds 1–200, each starting offer. First affordable route and event option, repair when hurt, default power, take supplies and skip optional prizes.
Shoppers sell goods, top up fuel for two per remaining jump, then pursue one fitting ammo weapon if specified, up to 20 ammo and starter upgrades. No rerolls.
Avoid battles prefers repairs when hurt, shops, events and cheaper ties. It accepts any ammo weapon.
All policies take free bonuses. Gun subsets overlap their policy totals. Boss hull and ammo are player averages on arrival.

| Policy | Runs | Hull loss | Fuel loss | Victory | Draw | Reached boss | Boss hull | Boss ammo | End fuel | End credits |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| No shopping | 600 | 576 (96.0%) | 12 (2.0%) | 12 (2.0%) | 0 (0.0%) | 90 (15.0%) | 16.6 | 5.4 | 18.8 | 88.2 |
| Upgrades | 600 | 565 (94.2%) | 5 (0.8%) | 30 (5.0%) | 0 (0.0%) | 124 (20.7%) | 15.1 | 6.2 | 18.6 | 59.3 |
| Seek Slug cannon | 600 | 559 (93.2%) | 5 (0.8%) | 36 (6.0%) | 0 (0.0%) | 134 (22.3%) | 14.7 | 7.3 | 18.6 | 59.3 |
| ↳ Equipped Slug cannon | 31 | 24 (77.4%) | 0 (0.0%) | 7 (22.6%) | 0 (0.0%) | 13 (41.9%) | 10.0 | 17.1 | 20.6 | 45.5 |
| Other ammo weapons | 600 | 552 (92.0%) | 5 (0.8%) | 43 (7.2%) | 0 (0.0%) | 136 (22.7%) | 14.8 | 8.0 | 18.5 | 59.4 |
| ↳ Equipped Spike driver | 24 | 18 (75.0%) | 0 (0.0%) | 6 (25.0%) | 0 (0.0%) | 10 (41.7%) | 16.7 | 15.3 | 18.3 | 48.8 |
| ↳ Equipped Flechette rack | 32 | 20 (62.5%) | 0 (0.0%) | 12 (37.5%) | 0 (0.0%) | 16 (50.0%) | 13.1 | 13.9 | 21.0 | 50.7 |
| Avoid battles | 600 | 504 (84.0%) | 0 (0.0%) | 96 (16.0%) | 0 (0.0%) | 269 (44.8%) | 16.5 | 7.5 | 18.5 | 49.9 |

These are scripted strategies, not player win rates. The avoidance policy also accepts more weapon types. Only 31 runs equipped the Slug cannon, too few to conclude that it dominates other choices. T122 tracks the comparison after the next tuning pass.

## Progress log

- 2026-12-25, `main`. Started implementation.
- 2026-12-25, `main`. Added the whole-run simulator. Ran 3,000 seeded runs across five policies, typecheck and 401 tests successfully. No visible game change. See baseline above.
