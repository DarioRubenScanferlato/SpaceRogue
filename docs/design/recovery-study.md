# Three-act recovery and ship mod rankings

Beta, 29 December 2026. Each act takes 16 jumps. The comparison uses 3,000 starts per row with the same 500 seeds, all three ship offers and two route preferences. Each row adds one change to the preceding row. Arrival hull is the mean percentage of maximum hull before the new act bonus. Jump nine counts ships that made it past the midpoint of Act 2.

## Where repairs help

| Rules | Act 2 | Arrival hull | Act 2 jump 9 | Act 3 | Wins | Win rate | Stranded |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Original baseline | 714 | 46.3% | 439 | 249 | 178 | 5.9% | 34 |
| Fight choices | 1070 | 52.5% | 865 | 688 | 603 | 20.1% | 74 |
| Choices and shops | 1165 | 54.1% | 1020 | 780 | 667 | 22.2% | 86 |
| Choices, shops and transitions | 1165 | 78.0% | 1067 | 833 | 719 | 24.0% | 86 |

**Paid repairs (T232).** Shops added 95 Act 2 arrivals. Among matched starts, 116 losses became wins and 52 wins became losses. Paying for repairs leaves fewer credits for equipment. Mean credits on arrival fell from 49.1 to 46.8, though the mix of surviving ships also changed.

**Transition repairs (T231).** The same 1,165 ships reached Act 2 with or without the free repair. Restoring half the missing hull, rounded up, raised the share making jump nine from 87.6% to 91.6%. That is 47 additional ships. Across the campaign 64 losses became wins and 12 wins became losses. The policy may choose different routes or purchases after healing.

**Next playtest.** Check the first station and the final act before increasing recovery further. Only 38.8% of starts cleared Act 1, while 86.3% of ships that entered Act 3 won. Later survivors already have strong builds. Record whether the Act 1 loss was before the station or in the station fight, and how much spare hull the player had at the end of Act 3.

**Starting mods.** Hair-trigger relays lead both route preferences. Nanite paste and Fuel rebate chit are eight wins apart overall. The chit leads for cautious play, while paste does better for aggressive play. Ship mods were free at the start. Shop prices are included for reference.

## Reproduce the results

- `npm run --silent sim -- --recovery` runs the four comparisons above. See the [original pilot](campaign-study.md) and [fight choice policy](fight-reward-study.md) for the controls.
- `npm run --silent sim -- --campaign` produces the remaining tables. The study uses 3,000 normal starts and 75,000 matched attempts across the no-mod control and 24 starting mods. Normal seeds are 1–500 and the mod tests use 1001–1500.
- The pilot sells trade goods and buys supplies first. It then spends up to the amount needed to reach 75% hull rounded up, keeping its planned smuggler fee from jump eight. Equipment and paid upgrades come afterward. Players can buy repairs up to full. Transition repairs apply before the next port bonus on all routes, including payment for passage.
- The pilot uses automatic power allocation, skips optional equipment after fights and does not use consumables or rearrange modules. These are policy comparisons. They cannot establish a human win rate.

## Survival by route preference

| Preference | Starts | Act 2 | Act 3 | Wins | Win rate | Hull losses | Stranded | Draw / cap | Mean jumps |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Cautious | 1500 | 744 | 551 | 471 | 31.4% | 979 | 46 | 4 | 27.3 |
| Aggressive | 1500 | 421 | 282 | 248 | 16.5% | 1208 | 40 | 4 | 19.9 |
| All | 3000 | 1165 | 833 | 719 | 24.0% | 2187 | 86 | 8 | 23.6 |

## Where runs end

Entry resources are averages before the port bonus. Hull percentage averages each ship’s fraction of maximum hull. Fights and healing stops include partial acts. Reaching the station includes losing there. Clear rate uses everyone who entered that act.

| Act | Entered | Hull | Hull % | Fuel | Credits | Fights | Heals | Station | Cleared | Clear rate |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | 3000 | 24.4 | 100.0% | 35.0 | 40.0 | 6.5 | 1.2 | 1653 | 1165 | 38.8% |
| 2 | 1165 | 20.1 | 78.0% | 27.7 | 46.8 | 6.4 | 1.2 | 874 | 833 | 71.5% |
| 3 | 833 | 27.3 | 87.1% | 22.7 | 75.1 | 6.7 | 0.8 | 732 | 719 | 86.3% |

### Act 2 by arrival condition

Starting jump nine means the ship survived the first half and had fuel to continue. Differences also reflect build quality and routing.

| Entry hull | Ships | Started jump nine | Share | Reached Act 3 | Share |
| --- | ---: | ---: | ---: | ---: | ---: |
| Half or less | 0 | 0 | — | 0 | — |
| Above half | 1165 | 1067 | 91.6% | 833 | 71.5% |

### Station outcomes

Counts pool all acts. Paying includes handing over weapons. These are visits by survivors, so a high success rate alone does not establish the safest route.

| Station | Arrivals | Paid | Fought | Won fights | Failed to pass |
| --- | ---: | ---: | ---: | ---: | ---: |
| dealer | 992 | 22 | 970 | 619 | 351 |
| blockade | 1080 | 0 | 1080 | 895 | 185 |
| smugglers | 1187 | 1133 | 54 | 48 | 6 |

## Ship mod rankings

No-mod control won 606 of 3000 (20.2%) and averaged 21.69 jumps. Each mod uses the same 3000 starts. Gained and lost count victories that flipped relative to control. Lift is the difference in win rate in percentage points. Ties use change in mean jumps, including the final jump on a loss. Price is shown for context and was never charged.

| Mod | Price | Wins | Win rate | Lift (pp) | Gained | Lost | Δ jumps |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Hair-trigger relays | 24 | 971 | 32.4% | +12.17 | 383 | 18 | +4.95 |
| Nanite paste | 26 | 812 | 27.1% | +6.87 | 247 | 41 | +3.01 |
| Fuel rebate chit | 18 | 804 | 26.8% | +6.60 | 219 | 21 | +2.01 |
| Salvage bond | 20 | 696 | 23.2% | +3.00 | 105 | 15 | +1.01 |
| Salvage clamps | 24 | 696 | 23.2% | +3.00 | 104 | 14 | +0.99 |
| Recycler | 20 | 673 | 22.4% | +2.23 | 76 | 9 | +0.65 |
| Slow-burn gel | 22 | 653 | 21.8% | +1.57 | 67 | 20 | +0.64 |
| Reinforced ribs | 24 | 648 | 21.6% | +1.40 | 175 | 133 | +1.74 |
| Plating weave | 30 | 638 | 21.3% | +1.07 | 175 | 143 | +1.41 |
| Ballast capacitors | 24 | 630 | 21.0% | +0.80 | 25 | 1 | +0.29 |
| Spare breech | 25 | 627 | 20.9% | +0.70 | 24 | 3 | +0.20 |
| Heat reclamator | 26 | 624 | 20.8% | +0.60 | 20 | 2 | +0.32 |
| Clean-hands rebate | 22 | 617 | 20.6% | +0.37 | 16 | 5 | +0.11 |
| Cold trace | 24 | 608 | 20.3% | +0.07 | 8 | 6 | -0.05 |
| Manifest reader | 20 | 606 | 20.2% | 0.00 | 0 | 0 | 0.00 |
| Bounty licence | 22 | 594 | 19.8% | -0.40 | 111 | 123 | -1.23 |
| Tungsten slugs | 26 | 536 | 17.9% | -2.33 | 40 | 110 | -0.50 |
| Cargo netting | 20 | 535 | 17.8% | -2.37 | 56 | 127 | -1.91 |
| Load-bearing spine | 28 | 503 | 16.8% | -3.43 | 55 | 158 | -0.70 |
| Overclocked coils | 30 | 501 | 16.7% | -3.50 | 173 | 278 | -1.56 |
| Micro-capacitors | 26 | 491 | 16.4% | -3.83 | 7 | 122 | -2.08 |
| Weak-point charts | 22 | 460 | 15.3% | -4.87 | 17 | 163 | -1.52 |
| Focusing lens | 22 | 437 | 14.6% | -5.63 | 18 | 187 | -2.67 |
| Field harmonizer | 26 | 410 | 13.7% | -6.53 | 14 | 210 | -3.03 |

### Do the leaders depend on routing?

Wins per 1,500 attempts for each preference. The approximate 95% interval describes overall lift relative to control. For each of 500 seeds, average the six paired differences in victory (1 or 0) and convert to percentage points. Take the mean plus or minus 1.96 sample standard errors across seeds. This accounts for shared starts within seeds, but cannot capture pilot bias or correct for selecting the leaders.

| Starting equipment | Cautious wins | Aggressive wins | Overall lift interval (pp) |
| --- | ---: | ---: | ---: |
| No mod | 400 | 206 | — |
| Hair-trigger relays | 581 | 390 | +10.83 to +13.50 |
| Nanite paste | 490 | 322 | +5.72 to +8.01 |
| Fuel rebate chit | 531 | 273 | +5.54 to +7.66 |

## Rest or explore (T234)

Keep the D02 repair share for the current beta. Try exploring with light damage. At 80% hull or better, exploring instead of topping up more than doubled the credits and fuel recovered at stops. It barely changed the total number of wins, though 83 starts gained a win and 82 lost one. Always exploring cost 161 net wins.

A larger repair is worth a human trial if the longer routes still feel punishing. Healing whenever hurt at 40% raised wins from 719 to 760 out of 3,000 (+1.37 percentage points). Exploring at 80% hull or better still came within five wins of that result. There is little evidence here for increasing exploration payouts. These pilots cannot tell us whether the player finds the choice interesting.

Run `npm run --silent sim -- --rests` on the T234 beta map. Each row repeats the same 3,000 starts from the [campaign study](campaign-study.md) with fight choices, paid repairs and station repairs enabled. Only change the repair fraction and the hull threshold at the stop. Below the threshold the pilot repairs, otherwise it explores. Zero always explores, so changing repair size there has no effect. The 80% threshold tests the cost of spending a stop on at most one fifth of a hull. Both policies still seek stops when damaged.

| Repair % | Heal below % | Wins | Gained | Lost | Stranded | Rests | Hull | Explores | Credits | Fuel | Ammo | Goods | Left |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 30 | 100 | 719 | 0 | 0 | 86 | 5698 | 30960 | 2337 | 19167 | 2169 | 822 | 1279 | 612 |
| 40 | 100 | 760 | 45 | 4 | 92 | 5710 | 35311 | 2469 | 20283 | 2312 | 863 | 1327 | 645 |
| 30 | 80 | 720 | 83 | 82 | 87 | 3096 | 23696 | 4960 | 40609 | 4762 | 1743 | 2500 | 1439 |
| 40 | 80 | 755 | 121 | 85 | 90 | 3066 | 28035 | 5121 | 42124 | 4872 | 1772 | 2582 | 1477 |
| 30 | 0 | 558 | 79 | 240 | 73 | 0 | 0 | 7462 | 62298 | 6865 | 2691 | 3401 | 2252 |

Gained and Lost count victory changes against the first row. Stranded counts fuel losses. Hull is total actual repair after rounding down and capping at missing hull. Credits, fuel, ammo and goods count units collected from exploration alone. Left counts units that did not fit. Totals include partial runs and reflect how many stops each policy survived to visit. They do not measure final inventory. Exploration advances the random stream, and changed hull or supplies can alter later routes and purchases. The matches control starting conditions, not every later roll.

## Recovery on every route (T233)

For seeds 1–500, enumerate every connection sequence from the port to each exit, counting paths equally. Before the change, 351,696 of 527,664 paths missed a rest around jump four, 345,784 missed one around eight and 376,952 missed one at jumps 12–14. A path on seed 3 offered neither a shop nor a rest across all 15 encounters. The previous generator counted forced encounters only and reset at forks.

After the change no path missed a window. The longest gap fell to three encounters without a shop or rest, or four jumps between services. The same bound held on 10,546,656 paths across seeds 1–10,000. The station itself is excluded. On the first 500 seeds, mean rests per path rose from 1.65 to 3.22, shops fell from 1.60 to 1.49 and battles fell from 7.06 to 6.28. These are route counts, not player visit rates. Run `npx vitest run src/game/map.test.ts` for the regression across all three act pools.

Repeating `npm run --silent sim -- --rests` on these maps produced 1,021 wins instead of 719 at the D02 rate with the usual pilot. Exploring at 80% or above cost 22 wins and gained 39,626 credits across the sample. Keep the current repair share for human testing. The pilots now win about one in three starts and their choices may differ from a player's. Changed encounter draws also affect later random rolls, including starting mods. This comparison measures the overall map change across the same seeds and ship indices. It cannot isolate healing alone. The older tables above and the T230 rankings are historical snapshots.

| Repair % | Heal below % | Wins | Gained | Lost | Stranded | Rests | Hull | Explores | Credits | Fuel | Ammo | Goods | Left |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 30 | 100 | 1021 | 0 | 0 | 90 | 10176 | 54762 | 6577 | 55823 | 5890 | 2142 | 3069 | 2031 |
| 40 | 100 | 1082 | 68 | 7 | 101 | 10278 | 61931 | 6899 | 58823 | 6101 | 2256 | 3207 | 2086 |
| 30 | 80 | 999 | 105 | 127 | 87 | 5290 | 41483 | 11235 | 95449 | 10197 | 3867 | 5020 | 3530 |
| 40 | 80 | 1071 | 167 | 117 | 86 | 5288 | 49159 | 11691 | 99438 | 10531 | 4019 | 5271 | 3701 |
| 30 | 0 | 732 | 100 | 389 | 64 | 0 | 0 | 14411 | 122123 | 12889 | 5132 | 6406 | 4621 |
