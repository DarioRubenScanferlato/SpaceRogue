# A choice before the first volley

The unmodified starter can sustain its one gun. In a straight race to kill a Scrap skiff or Cinder moth there is no second powered system to protect. Cutting power to that gun delays its shot. P03’s quiet opening is a predictable consequence of the loadout.

**Prototype for review.** Reserve one first-shop offer for a fitting Vector jets module at its normal price, or offer a Deflector screen for players who prefer steady protection. Keep the 40-credit wallet. Show a short hint beside an idle drive when the first shot is two seconds away. The pilot can switch the drive on just before impact, then move power back to the gun. No automatic dodge, new controls or guaranteed hit avoidance.

## Matched experiment

Run `npm run sim -- --openings`. T153 tries the purchase directly on each generated deck where automatic installation works. It bypasses random shop stock to model guaranteed availability. The pilot uses only legal allocation changes and visible enemy countdowns. The regular shop and fights are unchanged.

Base holds default settings. Always requests full defensive power from the first step. Timed runs the jets only in the last second before each shot, or requests shield recharge only when the screen is empty. The gun stays at its normal setting. Changes count actual setting switches, including the opening adjustment. This is a measure of available interactions, not a measure of enjoyment. Compare policies within each purchase because their fit samples can differ.

Seeds 1–40. 120 offers against 4 opening enemies.

| Purchase | Policy | Fits | Fights | Changes per fight | Won | Mean ending hull | Mean seconds |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| None | base | 120 | 480 | 0.00 | 480 | 17.42 | 17.85 |
| Vector jets ¢16 | base | 117 | 468 | 0.00 | 468 | 17.26 | 17.85 |
| Vector jets ¢16 | always | 117 | 468 | 1.00 | 468 | 17.25 | 21.38 |
| Vector jets ¢16 | timed | 117 | 468 | 4.45 | 468 | 19.65 | 17.85 |
| Deflector screen ¢22 | base | 117 | 468 | 0.00 | 468 | 18.98 | 17.85 |
| Deflector screen ¢22 | always | 117 | 468 | 1.00 | 468 | 20.62 | 18.73 |
| Deflector screen ¢22 | timed | 117 | 468 | 5.76 | 468 | 19.05 | 17.93 |

At full hull, jet timing changed health or duration in 468 of 468 fights. It saved hull against idle jets in 370 fights.
At six starting hull, continuous jets won 354 of 468, timed jets won 456.
At six hull on seed 1, offer 1 (Rime Yawl-4X) against Ore crawler, continuous jets lost at 30.0s. Timed jets won at 28.0s with 3 hull and 4 changes.

## Recommendation

All full-health pilots survived. Timed jets kept the original fight length, averaging 4.45 changes and saving 2.39 hull against idle jets. The six-hull replay is a stress case. A continuously powered screen protected more hull with less input. Keep these purchases optional until players judge whether switching jets for each countdown feels like a decision or a chore.

## Timed defences (T223)

Run `npm run sim -- --timing` or the full report. These beta starts include their opening ship mod. Try each purchase separately wherever automatic placement fits. Use all eight ordinary Act 1 templates, with identical ship, opponent, supplies and random seed for each comparison. This isolates combat from shop stock and route generation.

Defensive timing · beta offers on seeds 1–30, ordinary Act 1 opponents
Mean hull lost (defeat costs all hull) and victories. Best fixed per fight, then timed before and after.

| Module | Fights | Fixed loss | Before loss | After loss | Wins fixed / before / after |
| --- | ---: | ---: | ---: | ---: | ---: |
| Deflector screen | 696 | 2.58 | 3.74 | 2.36 | 695 / 694 / 694 |
| Vector jets | 712 | 5.63 | 5.30 | 3.26 | 712 / 711 / 711 |

For each fight the fixed pilot tries every legal half-step setting of the gun and defence and keeps the victory with the most hull. It can stop early at full hull. A powered gun set to zero cannot win. A defeat, draw or fight still running at 180 seconds scores zero hull. The fixed pilot cannot trigger a burst, so the control is the same before and after.

The timed pilot keeps its starting gun setting. Jets request power for the final two seconds. At the start and after a shot, the screen waits two seconds if the next shot is at least three seconds away, then requests power through impact. Both respect available allocation. For the before column the same pilot forgets time spent at zero after every step, disabling bursts. Neither pilot targets drones.

Timing reduced mean loss by about 42% for jets and 9% for shields against the best fixed control. Fixed won one more fight in each group. This supports a hull-saving opportunity, especially against shots a screen cannot stop. It does not show a higher victory rate. The simpler empty-screen policy above still underperforms continuous power. Try the cadence at normal speed and paused before settling the tuning.

T223 owner follow-up. Retain the timing experiment for a fresh comparison against optimized allocation after Plasma and additional items (T250).
