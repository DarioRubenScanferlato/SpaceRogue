# What would make fighting worth the damage?

T140 reruns the [T122 route comparison](route-study.md) with the current generated hulls. Run `npm run sim -- --rewards`. The old five-hull results are historical. The control here matches the current `--routes` run on every deck size.

**Playtest two points of repair first.** On fight-seeking routes it moved boss arrival from 19.3% to 34.0% and victory from 7.2% to 13.0%. The discount brought those to 21.3% and 8.5%. Almost half of fight-seeking runs never spent a discount. A repair can matter before the next shop.

There is a catch. Repairs also raised fight-avoiding victory from 19.7% to 29.8%. Both policies fight, and the win gap grew from 12.5 to 16.8 percentage points. Neither reward by itself makes seeking fights competitive. The large decks still lag. The pilot buys at most one extra gun and cannot use all that space.

## Experiment

For each of 600 identical opening offers, run both route preferences under three rules. Keep regular loot, default allocation, fuel and ammo purchases, first affordable event choices and rest policy. A different hull total can change the next stop. These are policy outcomes, not a pure estimate of damage per encounter.

- Control uses the live rewards.
- Repair restores up to two lost hull after every non-boss win, capped at maximum. Count only actual healing.
- A win grants one non-stacking voucher for the next paid upgrade at half price, rounded up. Free upgrades leave it intact. Count only redeemed vouchers.

All starts count, including losses before the boss. Balance in the playable game is unchanged.

Seeds 1–200. Each offer plays both routes under all three reward rules.

| Deck | Route | Reward | Starts | Used at least once | Reached boss | Won |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| All | avoid | Current | 600 | — | 54.2% | 19.7% |
| 14–16 cells | avoid | Current | 200 | — | 62.0% | 25.0% |
| 17–20 cells | avoid | Current | 200 | — | 57.5% | 23.0% |
| 21–24 cells | avoid | Current | 200 | — | 43.0% | 11.0% |
| All | avoid | Repair 2 | 600 | 98.3% | 64.5% | 29.8% |
| 14–16 cells | avoid | Repair 2 | 200 | 99.0% | 71.0% | 38.5% |
| 17–20 cells | avoid | Repair 2 | 200 | 98.0% | 67.5% | 31.5% |
| 21–24 cells | avoid | Repair 2 | 200 | 98.0% | 55.0% | 19.5% |
| All | avoid | Half-price upgrade | 600 | 62.3% | 57.5% | 22.7% |
| 14–16 cells | avoid | Half-price upgrade | 200 | 66.5% | 66.0% | 30.0% |
| 17–20 cells | avoid | Half-price upgrade | 200 | 62.5% | 61.5% | 25.0% |
| 21–24 cells | avoid | Half-price upgrade | 200 | 58.0% | 45.0% | 13.0% |
| All | seek | Current | 600 | — | 19.3% | 7.2% |
| 14–16 cells | seek | Current | 200 | — | 24.0% | 8.5% |
| 17–20 cells | seek | Current | 200 | — | 20.0% | 8.5% |
| 21–24 cells | seek | Current | 200 | — | 14.0% | 4.5% |
| All | seek | Repair 2 | 600 | 100.0% | 34.0% | 13.0% |
| 14–16 cells | seek | Repair 2 | 200 | 100.0% | 40.5% | 13.5% |
| 17–20 cells | seek | Repair 2 | 200 | 100.0% | 34.0% | 14.5% |
| 21–24 cells | seek | Repair 2 | 200 | 100.0% | 27.5% | 11.0% |
| All | seek | Half-price upgrade | 600 | 52.5% | 21.3% | 8.5% |
| 14–16 cells | seek | Half-price upgrade | 200 | 58.5% | 27.0% | 10.0% |
| 17–20 cells | seek | Half-price upgrade | 200 | 52.5% | 22.0% | 9.5% |
| 21–24 cells | seek | Half-price upgrade | 200 | 46.5% | 15.0% | 6.0% |

## Suggested playtest

Pair the same offer across seeds 1–10 with current rewards and the repair variant, alternating which is played first. At each fork record whether the player deliberately chooses a fight, hull on entry, recovery wasted at full health, the next shop reached and victory. Include all three deck sizes. If extra survival leaves route choices unchanged, test giving the player a choice of repair or an immediate upgrade on a risky encounter. Check early fight duration against the 15–25 second target.
