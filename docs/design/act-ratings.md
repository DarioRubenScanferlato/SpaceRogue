# Later-act encounter calibration (T81, D37, D55)

Run `npm run sim -- --ratings`. For seeds 1–30, take every offer twice. Use both campaign pilots, rotate exit lanes by offer and seed and capture each ship immediately after shopping at the start of each act. Replay every ordinary candidate from the act's enemy lookup with the same departure supplies, default power, enemy generation seed and battle seed. This also tests lower-rated candidates currently excluded by the flat rating schedule. A loss is an enemy win. Draws and 600-second timeouts count separately. Sort first by enemy wins and then by mean hull damage.

This is a survivor sample. Stronger ships reach later ports and the campaign pilot now takes the Keel bunker. A low loss rate at departure does not predict survival after fifteen jumps. The support frigate is available only in Act 2. Bosses and elites are outside this comparison.

## First measurement

Seeds 1–30, both route policies, all offers. Default power, 600s cap.
--- | --- | ---: | ---: | ---: | ---:
Act | Template | Departures | Enemy wins | Mean hull lost | Draw or cap
1 | Scrap skiff | 180 | 0 | 2.38 | 0
1 | Cinder moth | 180 | 0 | 3.21 | 0
1 | Static wisp | 180 | 0 | 3.53 | 0
1 | Ore crawler | 180 | 0 | 3.53 | 0
1 | Bastion picket | 180 | 0 | 6.00 | 0
1 | Scrapper tender | 180 | 0 | 7.84 | 0
1 | Lancer interceptor | 180 | 0 | 8.09 | 0
1 | Corsair cutter | 180 | 2 | 9.74 | 0
2 | Scrap skiff | 90 | 0 | 1.20 | 0
2 | Cinder moth | 90 | 0 | 1.62 | 0
2 | Ore crawler | 90 | 0 | 2.04 | 0
2 | Static wisp | 90 | 0 | 2.11 | 0
2 | Bastion picket | 90 | 0 | 3.89 | 0
2 | Lancer interceptor | 90 | 0 | 8.26 | 0
2 | Corsair cutter | 90 | 1 | 5.90 | 1
2 | Corsair support frigate | 90 | 2 | 10.83 | 0
3 | Scrap skiff | 67 | 0 | 0.90 | 0
3 | Cinder moth | 67 | 0 | 1.01 | 0
3 | Ore crawler | 67 | 0 | 1.48 | 0
3 | Static wisp | 67 | 0 | 1.51 | 0
3 | Bastion picket | 67 | 0 | 2.75 | 0
3 | Corsair cutter | 67 | 0 | 3.93 | 0
3 | Lancer interceptor | 67 | 0 | 8.66 | 0

## Candidate schedule

D37 ranks by thirds. T229 extended the map to fifteen ordinary steps plus the station. Test five jumps per band, preserving elite markers separately.

| Jumps | Act 2 | Act 3 |
| --- | --- | --- |
| 1–5 | 4 · Scrap skiff, Cinder moth, Ore crawler | 7 · Scrap skiff, Cinder moth |
| 6–10 | 5 · Static wisp, Bastion picket | 8 · Ore crawler, Static wisp, Bastion picket |
| 11–15 | 6 · Lancer interceptor, Corsair cutter, Corsair support frigate | 9 · Corsair cutter, Lancer interceptor |

The support frigate killed two ships and cost 10.83 hull on average. No ordinary Act 3 candidate won, even though the Lancer still took 8.66 hull on average. Moving weak candidates back into early slots without increasing their pressure could make Act 3 easier. Test output and cooldown adjustments against the same departures before adopting these bands. Check the full campaign again once the two [separate bosses](../content/bosses.md) are selected.

## Bands as built (T68)

The table above is now in the game (`laterBands` in `src/content/run.ts`), five jumps to a band. Act 1 already matched its ranking: the four weakest are rated 1 on jumps 1–7 and the other four are rated 2 on jumps 8–15. Elites are rated one above the hardest ordinary band: 3, 7 and 10. A re-run on 2026-12-30 gave the same order. Challenge also sizes the fight bonus, so later bands pay more. The owner accepted these bands (T68).

`npm run sim -- --runs`, all station routes, 300 starts:

| Act | Entered before | Cleared before | Entered after | Cleared after |
| --- | ---: | ---: | ---: | ---: |
| 1 | 300 | 29.3% | 300 | 29.3% |
| 2 | 88 | 25.0% | 88 | 37.5% |
| 3 | 22 | 40.9% | 33 | 39.4% |

Act 2 got easier because its first jumps now meet the weakest templates. T235 owns difficulty across acts.

## Whole routes before boss selection

The default report with fight choices enabled (seeds 1–50, all three offers and both policies) cleared 155 of 300 first acts, 120 of 155 second acts and 114 of 120 third acts. These counts include paid passage. The 95% final-act clear rate among survivors reinforces the case for testing stronger later opponents. It is not a boss win rate.

## As built (T81)

The candidate schedule of bands within an act was not adopted: each later act still uses one rating. What changed:

- Act 2's station is Bell Buoy and Act 3's is Night Shift (D57), in place of the stronger Dreadnoughts.
- Act 3 guns reload in 85% of the time. Act 2 guns are unchanged, because Act 2 already stops most of the runs that reach it.

`npm run sim -- --runs`, all station routes, 300 starts, before and after:

| Act | Entered | Cleared before | Cleared after |
| --- | ---: | ---: | ---: |
| 1 | 300 | 29.3% | 29.3% |
| 2 | 88 | 26.1% | 25.0% |
| 3 | 22 | 60.9% | 40.9% |

The Act 3 figure rests on 22 entrants, so treat it as rough. The pilot does not move power, which makes Night Shift harder for it than for a player who saves energy.
