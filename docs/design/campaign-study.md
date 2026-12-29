# Three-act survival and ship mods

Beta baseline from 28 December 2026 after T229. Each act takes 16 jumps beyond its starting port, including the exit station. This snapshot precedes the proposed repair changes.

See the [recovery study and current item rankings](recovery-study.md) for the results with reward choices enabled.

## What to test first

**Try a partial repair between acts.** Only 714 of 3,000 starts reached Act 2. They arrived with 12 hull on average, and 436 of them (61.1%) were at or below half health. Of those damaged ships, only 26.4% reached Act 3. Healthier arrivals reached it 48.2% of the time. Reuse these seeds to test restoring half the missing hull and measure how many more ships start jump nine. Stronger builds may both retain more hull and win later fights, so the gap alone cannot predict what healing will fix.

**Address Act 1 separately.** A transition repair cannot help the 1,803 ships lost before reaching the first station or the 483 that failed there. Test one reachable recovery stop before the exit, then compare shop repairs and changes to rest stops separately. Track combat rewards too. Prioritising fights won only 2.2% of runs, versus 9.7% when prioritising recovery and shops. Recheck Act 3 after those changes since its current entrants are unusually strong survivors.

**Use three mods as benchmarks.** Hair-trigger relays led by 212 extra wins per 3,000 starts. Charging weapons at the start of every fight appears worth the reduction in stored energy. Nanite paste added 153 wins by providing access to repeated small paid repairs. Fuel rebate chit added 102 wins and was the cheapest of the three. It rewards jumps with credits at shops, which can fund both equipment and passage. The same three mods led in the same order under both route preferences. These are separate comparisons against the same control. They do not measure combinations.

Focusing lens, Field harmonizer and Overclocked coils finished last. Test them with compatible builds and deliberate power allocation before tuning their penalties. Manifest reader had no effect because the routing logic ignores scouting information.

## Reproduce the tables

These historical tables used `npm run --silent sim -- --campaign` before T218. That command now reports the live beta rules. The command simulates 78,000 attempts without rendering. The interpretation above is specific to this snapshot.

- **Normal starts** use seeds 1–500 with all three ship offers and two route preferences per seed. The usual beta starter mods apply. Each offer favours one lane across all acts, rotating by seed and offer so both policies try the same lane. Ships choose an affordable connection and favour cheaper travel on ties.
- **Cautious** prefers healing stops when hurt, then shops, events and fights. At full hull, rest falls behind events. **Aggressive** moves battles to the front. Both heal when hurt and explore otherwise. They prefer event choices without direct costs, damage, deliveries or combat where possible. That uses knowledge of possible outcomes a new player might lack.
- **Ports** favour maximum hull, upgrades, credits, fuel, grid space, goods, bounty and blueprint bonuses in that order. Sell trade goods, refuel toward the starting supply, then stock up to 12 ammo for kinetic guns. Buy the first affordable fitting shield and kinetic weapons up to two guns total, or three for dealer routes. Spend spare credits on upgrades, weapons first. Reserve the smuggler fee from jump eight after supplies. Pay for passage whenever possible, otherwise fight.
- **Combat** uses automatic starting allocations. No targeting, escape, consumables, manual rearrangement, optional loot selection or further mod purchases. Ordinary draws continue. A station draw or unresolved fight after 600 seconds ends the attempt. A victory requires clearing the third station by payment or combat.
- **Matched mod tests** use separate seeds 1001–1500, again with all offers and both preferences. Disable starter mods, then grant one free permanent mod at full starting hull after rolling the opening offers, or grant nothing for the control. Follow the same rules in both runs. Routes, purchases and later encounters can diverge. These results measure the benefit of starting with a mod across builds, including incompatible ones. They do not estimate the value of buying it late or using consumables.
- **Limits** Six attempts share each seed. Small gaps can change with the sample or pilot. Use these figures as a reproducible balance check, not a forecast of human win rates.

## Survival by route preference

| Preference | Starts | Act 2 | Act 3 | Wins | Win rate | Hull losses | Stranded | Draw / cap | Mean jumps |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Cautious | 1500 | 514 | 200 | 145 | 9.7% | 1332 | 21 | 2 | 19.6 |
| Aggressive | 1500 | 200 | 49 | 33 | 2.2% | 1452 | 13 | 2 | 13.5 |
| All | 3000 | 714 | 249 | 178 | 5.9% | 2784 | 34 | 4 | 16.6 |

## Where runs end

Entry resources are averages before the port bonus. Hull percentage averages each ship’s fraction of maximum hull. Fights and healing stops include partial acts. Reaching the station includes losing there. Clear rate uses everyone who entered that act.

| Act | Entered | Hull | Hull % | Fuel | Credits | Fights | Heals | Station | Cleared | Clear rate |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | 3000 | 24.4 | 100.0% | 35.0 | 40.0 | 6.1 | 1.3 | 1197 | 714 | 23.8% |
| 2 | 714 | 12.0 | 46.3% | 27.1 | 37.3 | 4.4 | 1.2 | 284 | 249 | 34.9% |
| 3 | 249 | 16.6 | 52.7% | 22.8 | 52.7 | 5.6 | 1.6 | 187 | 178 | 71.5% |

### Act 2 by arrival condition

Starting jump nine means the ship survived the first half and had fuel to continue. Differences also reflect build quality and routing.

| Entry hull | Ships | Started jump nine | Share | Reached Act 3 | Share |
| --- | ---: | ---: | ---: | ---: | ---: |
| Half or less | 436 | 229 | 52.5% | 115 | 26.4% |
| Above half | 278 | 210 | 75.5% | 134 | 48.2% |

### Station outcomes

Counts pool all acts. Paying includes handing over weapons. These are visits by survivors, so a high success rate alone does not establish the safest route.

| Station | Arrivals | Paid | Fought | Won fights | Failed to pass |
| --- | ---: | ---: | ---: | ---: | ---: |
| dealer | 534 | 9 | 525 | 207 | 318 |
| blockade | 552 | 0 | 552 | 355 | 197 |
| smugglers | 582 | 515 | 67 | 55 | 12 |

## Ship mod rankings

No-mod control won 121 of 3000 (4.0%) and averaged 15.43 jumps. Each mod uses the same 3000 starts. Gained and lost count victories that flipped relative to control. Lift is the difference in win rate in percentage points. Ties use change in mean jumps, including the final jump on a loss. Price is shown for context and was never charged.

| Mod | Price | Wins | Win rate | Lift (pp) | Gained | Lost | Δ jumps |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Hair-trigger relays | 24 | 333 | 11.1% | +7.07 | 215 | 3 | +3.79 |
| Nanite paste | 26 | 274 | 9.1% | +5.10 | 172 | 19 | +3.00 |
| Fuel rebate chit | 18 | 223 | 7.4% | +3.40 | 110 | 8 | +1.19 |
| Salvage bond | 20 | 172 | 5.7% | +1.70 | 60 | 9 | +0.63 |
| Salvage clamps | 24 | 169 | 5.6% | +1.60 | 54 | 6 | +0.56 |
| Tungsten slugs | 26 | 158 | 5.3% | +1.23 | 59 | 22 | +0.31 |
| Reinforced ribs | 24 | 151 | 5.0% | +1.00 | 65 | 35 | +1.35 |
| Recycler | 20 | 140 | 4.7% | +0.63 | 24 | 5 | +0.31 |
| Plating weave | 30 | 134 | 4.5% | +0.43 | 64 | 51 | +1.02 |
| Spare breech | 25 | 134 | 4.5% | +0.43 | 13 | 0 | +0.12 |
| Ballast capacitors | 24 | 132 | 4.4% | +0.37 | 11 | 0 | +0.18 |
| Slow-burn gel | 22 | 125 | 4.2% | +0.13 | 9 | 5 | +0.10 |
| Clean-hands rebate | 22 | 123 | 4.1% | +0.07 | 5 | 3 | +0.05 |
| Heat reclamator | 26 | 122 | 4.1% | +0.03 | 1 | 0 | +0.18 |
| Manifest reader | 20 | 121 | 4.0% | 0.00 | 0 | 0 | 0.00 |
| Cold trace | 24 | 118 | 3.9% | -0.10 | 0 | 3 | -0.02 |
| Bounty licence | 22 | 117 | 3.9% | -0.13 | 44 | 48 | -1.21 |
| Cargo netting | 20 | 101 | 3.4% | -0.67 | 13 | 33 | -1.47 |
| Micro-capacitors | 26 | 89 | 3.0% | -1.07 | 1 | 33 | -1.51 |
| Weak-point charts | 22 | 84 | 2.8% | -1.23 | 7 | 44 | -0.80 |
| Load-bearing spine | 28 | 82 | 2.7% | -1.30 | 18 | 57 | -0.28 |
| Overclocked coils | 30 | 74 | 2.5% | -1.57 | 32 | 79 | -1.72 |
| Field harmonizer | 26 | 72 | 2.4% | -1.63 | 8 | 57 | -1.98 |
| Focusing lens | 22 | 70 | 2.3% | -1.70 | 3 | 54 | -1.88 |

### Do the leaders depend on routing?

Wins per 1,500 attempts for each preference. The approximate 95% interval describes overall lift relative to control. For each of 500 seeds, average the six paired differences in victory (1 or 0) and convert to percentage points. Take the mean plus or minus 1.96 sample standard errors across seeds. This accounts for shared starts within seeds, but cannot capture pilot bias or correct for selecting the leaders.

| Starting equipment | Cautious wins | Aggressive wins | Overall lift interval (pp) |
| --- | ---: | ---: | ---: |
| No mod | 102 | 19 | — |
| Hair-trigger relays | 240 | 93 | +6.01 to +8.12 |
| Nanite paste | 199 | 75 | +4.11 to +6.09 |
| Fuel rebate chit | 183 | 40 | +2.71 to +4.09 |
