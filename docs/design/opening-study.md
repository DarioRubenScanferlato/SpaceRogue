# A choice before the first volley

The unmodified starter can sustain its one gun. In a straight race to kill a Scrap skiff or Cinder moth there is no second powered system to protect. Cutting power to that gun delays its shot. P03’s quiet opening is a predictable consequence of the loadout.

**Prototype for review.** Reserve one first-shop offer for a fitting Vector jets module at its normal price, or offer a Deflector screen for players who prefer steady protection. Keep the 40-credit wallet. Show a short hint beside an idle drive when the first shot is two seconds away. The pilot can switch the drive on just before impact, then move power back to the gun. No automatic dodge, new controls or guaranteed hit avoidance.

## Matched experiment

Run `npm run sim -- --openings`. T153 tries the purchase directly on each generated deck where automatic installation works. It bypasses random shop stock to model guaranteed availability. The pilot uses only legal allocation changes and visible enemy countdowns. The regular shop and fights are unchanged.

Base holds default settings. Always requests full defensive power from the first step. Timed runs the jets only in the last second before each shot, or requests shield recharge only when the screen is empty. The gun stays at its normal setting. Changes count actual setting switches, including the opening adjustment. This is a measure of available interactions, not a measure of enjoyment. Compare policies within each purchase because their fit samples can differ.

Seeds 1–40. 120 offers against 4 opening enemies.

| Purchase | Policy | Fits | Fights | Changes per fight | Won | Mean ending hull | Mean seconds |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| None | base | 120 | 480 | 0.00 | 480 | 17.32 | 18.04 |
| Vector jets ¢16 | base | 117 | 468 | 0.00 | 468 | 17.16 | 18.04 |
| Vector jets ¢16 | always | 117 | 468 | 1.00 | 468 | 17.09 | 21.66 |
| Vector jets ¢16 | timed | 117 | 468 | 4.53 | 468 | 18.23 | 18.04 |
| Deflector screen ¢22 | base | 117 | 468 | 0.00 | 468 | 19.66 | 18.04 |
| Deflector screen ¢22 | always | 117 | 468 | 1.00 | 468 | 19.82 | 18.36 |
| Deflector screen ¢22 | timed | 117 | 468 | 1.91 | 468 | 19.73 | 18.32 |

At full hull, jet timing changed health or duration in 468 of 468 fights. It saved hull against idle jets in 206 fights.
At six starting hull, continuous jets won 342 of 468, timed jets won 425.
At six hull on seed 1, offer 1 (Rime Yawl-4X) against Ore crawler, continuous jets lost at 30.0s. Timed jets won at 28.0s with 3 hull and 4 changes.

## Recommendation

All full-health pilots survived. Timed jets preserved the original fight length, averaging 4.53 changes and saving about one hull per fight against idle jets. The six-hull replay isolates when timing can change survival. It is an artificial stress case, not a proposed starting health. The shield protected more hull with less input. Test both on the same starts and ask whether turning jets on for each countdown feels like a decision or a chore. Keep these purchases optional pending that test.
