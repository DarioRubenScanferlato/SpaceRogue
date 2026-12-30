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

This is the historical comparison from T223. The current rerun is below. These beta starts include their opening ship mod. Try each purchase separately wherever automatic placement fits. Use all eight ordinary Act 1 templates, with identical ship, opponent, supplies and random seed for each comparison. This isolates combat from shop stock and route generation.

Defensive timing · beta offers on seeds 1–30, ordinary Act 1 opponents
Mean hull lost (defeat costs all hull) and victories. Best fixed per fight, then timed before and after.

| Module | Fights | Fixed loss | Before loss | After loss | Wins fixed / before / after |
| --- | ---: | ---: | ---: | ---: | ---: |
| Deflector screen | 696 | 2.58 | 3.74 | 2.36 | 695 / 694 / 694 |
| Vector jets | 712 | 5.63 | 5.30 | 3.26 | 712 / 711 / 711 |

For each fight the fixed pilot tries every legal half-step setting of the gun and defence and keeps the victory with the most hull. It can stop early at full hull. A powered gun set to zero cannot win. A defeat, draw or fight still running at 180 seconds scores zero hull. The fixed pilot cannot trigger a burst, so the control is the same before and after.

The timed pilot keeps its starting gun setting. Jets request power for the final two seconds. At the start and after a shot, the screen waits two seconds if the next shot is at least three seconds away, then requests power through impact. Both respect available allocation. For the before column the same pilot forgets time spent at zero after every step, disabling bursts. Neither pilot targets drones.

Timing reduced mean loss by about 42% for jets and 9% for shields against the best fixed control. Fixed won one more fight in each group. This supports a hull-saving opportunity, especially against shots a screen cannot stop. It does not show a higher victory rate. The simpler empty-screen policy above still underperforms continuous power. Try the cadence at normal speed and paused before settling the tuning.

## Power allocation after Plasma (T250)

Run `npm run --silent sim -- --timing`. The two starter rows repeat T223 on the current ships. In 704 matched fights per defence, timing jets in the last two seconds saved 2.48 hull per fight against the best fixed setting. Timing the shield saved 0.26. Neither changed the number of wins. The T223 results above had different offers and fits, so compare pilots within each row.

**When to switch.** With jets, try powering up for the final two seconds before impact, especially after a gap long enough to prime the bonus. The search beat fixed settings in 456 of 704 starts. The simple timing rule already got most of that saving. With a screen, steady power is often enough. Even with hindsight, switching improved only 113 of 704 starts. A reset is worth considering when the next volley leaves time to rest for two seconds and still recharge before impact.

The Plasma trials include tougher ships. With both mods, the search gained 10 wins in 400 shield fights and 17 in 400 jet fights over fixed power. The simple T223 pilot got all 10 and 16 of those extra wins respectively. This is a reason to try switching in close fights. It does not isolate a benefit from buying the mods.

### Matched trials

- **Starts** use all three offers on each seed from 1 through 30. Fit one defence with automatic placement wherever possible. Keep the starter mod and weapon, including Plasma spark. Fight each of the eight ordinary Act 1 templates.
- **Plasma** pairs Spark, Lance, Scatter and Scorcher individually with one defence on the same 30-hull, 6 × 3 test deck with a Fission core and Cargo pod. Fight all ten generated Act 1 opponents, including elites, on seeds 1 through 10. Run each loadout bare and then with Focusing lens and Ballast capacitors together. These staged comparisons ignore shop rolls and prices.
- Every pilot replays the same initial battle, including enemy, seed, 35 fuel, no ammo, charge and equipment. Every pilot uses the T245 release rule, firing at full store or for a lethal volley against an unshielded target. Power can change when that becomes possible. No targeting or consumables. A loss, draw or timeout at 180 seconds costs all starting hull.
- A slider input is one change of setting, including edits before the first step. Moving both sliders counts twice. Releases are separate. The original T223 report did not count inputs.

### What the pilots know

**F** searches all legal opening gun and defence settings in half units, including zero and demand above generation while the store has energy. Reduce demand before increasing it elsewhere. Fixed settings never change after the start. The search checks fewer edits first and can stop at an undamaged win. This gives an exact best fixed score for the stated objective and release rule.

**B** and **T** repeat the countdown pilot described above with the timing bonus disabled and enabled respectively. Only B changes a game rule. It measures the effect of the burst and is excluded from the search.

**S** takes the best result per fight from F, T and twelve more policies. These request maximum legal defence when a shot is within 0.5, 1, 1.5, 2, 2.5 or 3 seconds, and zero otherwise. For each lead time, either request full gun power throughout or lower the gun to leave room for defence within generation during the window. Restore gun demand as the reactor permits. Score by surviving hull, breaking ties by fewer slider edits. Both searches have hindsight. S is a lower bound on what optimally timed changes could achieve. It cannot prove the best sequence, predict a player's results or measure the effort of watching the countdown.

### Replays

Loss and inputs are means per fight. The last column counts fights in which S kept more hull than F.

| Module | Fights | Fixed loss | Before loss | Timed loss | Search loss | Wins F/B/T/S | Sliders F/B/T/S | Releases F/B/T/S | Search improves fixed |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Deflector screen | 704 | 2.55 | 3.66 | 2.29 | 2.04 | 703 / 703 / 703 / 703 | 1.17 / 5.71 / 5.57 / 2.92 | 0.94 / 0.92 / 0.93 / 0.92 | 113 |
| Deflector screen + Plasma | 400 | 4.66 | 5.60 | 4.10 | 3.96 | 390 / 390 / 400 / 400 | 0.53 / 5.91 / 5.88 / 2.99 | 4.05 / 4.04 / 4.09 / 4.11 | 102 |
| Deflector screen + Plasma + mods | 400 | 4.65 | 5.53 | 4.08 | 3.96 | 390 / 390 / 400 / 400 | 1.03 / 5.68 / 5.71 / 3.35 | 4.05 / 4.04 / 4.09 / 4.12 | 99 |
| Vector jets | 704 | 5.62 | 5.29 | 3.14 | 2.92 | 704 / 704 / 704 / 704 | 0.39 / 4.39 / 4.40 / 3.99 | 0.92 / 0.92 / 0.92 / 0.92 | 456 |
| Vector jets + Plasma | 400 | 7.75 | 7.36 | 5.14 | 4.67 | 384 / 393 / 398 / 399 | 0.28 / 5.54 / 5.55 / 4.72 | 3.97 / 4.06 / 4.08 / 4.04 | 237 |
| Vector jets + Plasma + mods | 400 | 7.64 | 7.36 | 5.14 | 4.64 | 382 / 393 / 398 / 399 | 0.66 / 5.04 / 5.06 / 4.60 | 3.96 / 4.06 / 4.08 / 4.05 | 231 |
