# Three-act campaign after fight rewards

T218, 28 December 2026. Compare the [original T230 baseline](campaign-study.md) with the same seeds, ships, routes and shopping rules after adding fight choices. Neither study includes shop repairs or automatic healing at act transitions.

## What changed

| Measure | Skip optional loot | Choose a bonus |
| --- | ---: | ---: |
| Reached Act 2 | 714 / 3,000 | 1,070 / 3,000 |
| Average hull on Act 2 entry | 46.3% | 52.5% |
| Average credits on Act 2 entry | 37.3 | 49.1 |
| Average fuel on Act 2 entry | 27.1 | 27.6 |
| Entered Act 2 at half hull or below | 61.1% | 51.4% |
| Reached Act 3 | 249 | 688 |
| Won | 178 (5.9%) | 603 (20.1%) |

The pilot takes a repair whenever damaged and offered one. Otherwise it prefers fuel below 15, ammo below five with an ammo weapon, then extra credits. Supply thresholds use the end of combat before payout. It skips crates that cannot fit. It still ignores optional equipment, so these results measure the value of the resource choices. Existing enemy rewards and the random stream for later encounters are preserved. Choices can change purchases, routes and who survives to enter later acts.

**Watch the difficulty curve.** Almost two thirds of starts still fail in Act 1, but 87.6% of Act 3 entrants now win. Test each additional source of healing separately. Compare the share that survives the first half of Act 2 alongside total victories to avoid making the final act too easy.

**Starting mods.** Hair-trigger relays remain first under both policies. Nanite paste is second overall, though Fuel rebate chit won five more cautious runs than paste. That small gap is weak evidence for choosing between them. The pilot takes extra credits frequently and rarely builds around a particular mod. Treat the results as a comparison under that policy.

## Reproduction

These tables predate repairs. See the [recovery study](recovery-study.md) for the current results and comparison command. The [T230 method](campaign-study.md#reproduce-the-tables) applies except for the fight choice rule above. The full study uses 500 normal seeds and a separate 500 for the no-mod control and 24 matched starting mods, totalling 78,000 attempts. The shorter `npm run sim` comparison uses the first 50 normal seeds with and without fight choices.

## Survival by route preference

| Preference | Starts | Act 2 | Act 3 | Wins | Win rate | Hull losses | Stranded | Draw / cap | Mean jumps |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Cautious | 1500 | 692 | 454 | 390 | 26.0% | 1062 | 44 | 4 | 25.0 |
| Aggressive | 1500 | 378 | 234 | 213 | 14.2% | 1254 | 30 | 3 | 18.6 |
| All | 3000 | 1070 | 688 | 603 | 20.1% | 2316 | 74 | 7 | 21.8 |

## Where runs end

Entry resources are averages before the port bonus. Hull percentage averages each ship’s fraction of maximum hull. Fights and healing stops include partial acts. Reaching the station includes losing there. Clear rate uses everyone who entered that act.

| Act | Entered | Hull | Hull % | Fuel | Credits | Fights | Heals | Station | Cleared | Clear rate |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | 3000 | 24.4 | 100.0% | 35.0 | 40.0 | 6.5 | 1.2 | 1575 | 1070 | 35.7% |
| 2 | 1070 | 13.5 | 52.5% | 27.6 | 49.1 | 5.8 | 1.2 | 710 | 688 | 64.3% |
| 3 | 688 | 22.9 | 73.2% | 23.1 | 76.2 | 6.7 | 0.9 | 607 | 603 | 87.6% |

### Act 2 by arrival condition

Starting jump nine means the ship survived the first half and had fuel to continue. Differences also reflect build quality and routing.

| Entry hull | Ships | Started jump nine | Share | Reached Act 3 | Share |
| --- | ---: | ---: | ---: | ---: | ---: |
| Half or less | 550 | 388 | 70.5% | 300 | 54.5% |
| Above half | 520 | 477 | 91.7% | 388 | 74.6% |

### Station outcomes

Counts pool all acts. Paying includes handing over weapons. These are visits by survivors, so a high success rate alone does not establish the safest route.

| Station | Arrivals | Paid | Fought | Won fights | Failed to pass |
| --- | ---: | ---: | ---: | ---: | ---: |
| dealer | 873 | 20 | 853 | 515 | 338 |
| blockade | 914 | 0 | 914 | 725 | 189 |
| smugglers | 1105 | 1052 | 53 | 49 | 4 |

## Ship mod rankings

No-mod control won 517 of 3000 (17.2%) and averaged 20.28 jumps. Each mod uses the same 3000 starts. Gained and lost count victories that flipped relative to control. Lift is the difference in win rate in percentage points. Ties use change in mean jumps, including the final jump on a loss. Price is shown for context and was never charged.

| Mod | Price | Wins | Win rate | Lift (pp) | Gained | Lost | Δ jumps |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Hair-trigger relays | 24 | 876 | 29.2% | +11.97 | 373 | 14 | +4.83 |
| Nanite paste | 26 | 750 | 25.0% | +7.77 | 277 | 44 | +3.46 |
| Fuel rebate chit | 18 | 679 | 22.6% | +5.40 | 176 | 14 | +1.70 |
| Salvage bond | 20 | 596 | 19.9% | +2.63 | 91 | 12 | +0.87 |
| Salvage clamps | 24 | 581 | 19.4% | +2.13 | 81 | 17 | +0.72 |
| Recycler | 20 | 564 | 18.8% | +1.57 | 55 | 8 | +0.45 |
| Plating weave | 30 | 561 | 18.7% | +1.47 | 169 | 125 | +1.53 |
| Reinforced ribs | 24 | 548 | 18.3% | +1.03 | 144 | 113 | +1.41 |
| Ballast capacitors | 24 | 542 | 18.1% | +0.83 | 25 | 0 | +0.29 |
| Spare breech | 25 | 542 | 18.1% | +0.83 | 29 | 4 | +0.22 |
| Slow-burn gel | 22 | 541 | 18.0% | +0.80 | 38 | 14 | +0.38 |
| Heat reclamator | 26 | 533 | 17.8% | +0.53 | 17 | 1 | +0.29 |
| Clean-hands rebate | 22 | 528 | 17.6% | +0.37 | 15 | 4 | +0.12 |
| Cold trace | 24 | 519 | 17.3% | +0.07 | 9 | 7 | +0.02 |
| Manifest reader | 20 | 517 | 17.2% | 0.00 | 0 | 0 | 0.00 |
| Bounty licence | 22 | 484 | 16.1% | -1.10 | 104 | 137 | -1.43 |
| Tungsten slugs | 26 | 478 | 15.9% | -1.30 | 42 | 81 | -0.32 |
| Cargo netting | 20 | 431 | 14.4% | -2.87 | 38 | 124 | -1.84 |
| Load-bearing spine | 28 | 425 | 14.2% | -3.07 | 39 | 131 | -0.57 |
| Micro-capacitors | 26 | 404 | 13.5% | -3.77 | 3 | 116 | -1.95 |
| Weak-point charts | 22 | 387 | 12.9% | -4.33 | 8 | 138 | -1.44 |
| Overclocked coils | 30 | 348 | 11.6% | -5.63 | 106 | 275 | -2.36 |
| Focusing lens | 22 | 331 | 11.0% | -6.20 | 10 | 196 | -2.82 |
| Field harmonizer | 26 | 318 | 10.6% | -6.63 | 13 | 212 | -3.02 |

### Do the leaders depend on routing?

Wins per 1,500 attempts for each preference. The approximate 95% interval describes overall lift relative to control. For each of 500 seeds, average the six paired differences in victory (1 or 0) and convert to percentage points. Take the mean plus or minus 1.96 sample standard errors across seeds. This accounts for shared starts within seeds, but cannot capture pilot bias or correct for selecting the leaders.

| Starting equipment | Cautious wins | Aggressive wins | Overall lift interval (pp) |
| --- | ---: | ---: | ---: |
| No mod | 342 | 175 | — |
| Hair-trigger relays | 532 | 344 | +10.63 to +13.30 |
| Nanite paste | 448 | 302 | +6.54 to +9.00 |
| Fuel rebate chit | 453 | 226 | +4.43 to +6.37 |
