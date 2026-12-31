# Faction bonuses in battle

T273. Run `npm run --silent sim -- --factions` for the tables below. It takes about a minute and a half.

## What it shows

- **Together** the four lower the simulated pilot's whole-run win rate from 4.8% to 3.3%, and its mean run from 18.7 jumps to 17.2. The pilot is weak, so read the difference and not the level.
- **Dominion** bites hardest in single fights: up to 14 points fewer wins in Act 3. Over whole runs it costs 0.6 of a point of wins. Haste without the plating won 3.5% with all four, and plating without the haste 3.8%, too close to 3.3% to justify softening either.
- **Omnigrasp** changes no fight. A fight costs about 11 of the 14 credits the bill can reach, so it is close to a flat toll. Over whole runs it costs 1 point of wins.
- **Long Table** hurts a starter with no shields (6.7 points fewer wins in Act 3) and barely touches a ship with a screen. Keeping a shield point up is a real answer.
- **Armrest** costs a little hull and no wins. It hurts most with defence powered first, as intended: up to 2.5 more hull in Act 3.

The numbers are the ones the owner approved (D62). Nothing was tuned from these results.

## Results

Single fights, seeds 1–60: the three starting ships, alone and with a Deflector screen and Vector jets, against each faction ship of each act.
Each pair of columns is without the bonus, then with it. Full hull at the start of every fight, default fuel, 40 credits.

| Faction | Act | Ship and power | Fights | Wins | Hull lost | Seconds | Billed |
| --- | ---: | --- | ---: | --- | --- | --- | ---: |
| Armrest | 1 | screen and jets, default power | 360 | 83.9% → 83.9% | 5.9 → 6.1 | 48.3 → 35.4 | 0.0 |
| Armrest | 1 | screen and jets, defence first | 360 | 83.9% → 83.9% | 3.9 → 5.1 | 114.2 → 99.2 | 0.0 |
| Armrest | 1 | screen and jets, guns first | 360 | 83.9% → 83.9% | 5.9 → 6.1 | 48.3 → 35.4 | 0.0 |
| Armrest | 1 | starter, default power | 360 | 83.9% → 83.9% | 7.3 → 7.6 | 31.7 → 28.5 | 0.0 |
| Armrest | 2 | screen and jets, default power | 360 | 83.9% → 83.9% | 6.4 → 6.7 | 51.6 → 38.8 | 0.0 |
| Armrest | 2 | screen and jets, defence first | 360 | 83.9% → 83.9% | 4.3 → 5.7 | 122.8 → 108.3 | 0.0 |
| Armrest | 2 | screen and jets, guns first | 360 | 83.9% → 83.9% | 6.4 → 6.7 | 51.6 → 38.8 | 0.0 |
| Armrest | 2 | starter, default power | 360 | 83.9% → 83.9% | 8.3 → 8.6 | 35.0 → 31.8 | 0.0 |
| Armrest | 3 | screen and jets, default power | 360 | 83.9% → 83.9% | 7.9 → 8.5 | 45.8 → 37.7 | 0.0 |
| Armrest | 3 | screen and jets, defence first | 360 | 83.9% → 83.9% | 5.4 → 7.9 | 124.8 → 105.2 | 0.0 |
| Armrest | 3 | screen and jets, guns first | 360 | 83.9% → 83.9% | 7.9 → 8.4 | 45.8 → 37.7 | 0.0 |
| Armrest | 3 | starter, default power | 360 | 83.9% → 83.9% | 10.4 → 10.9 | 36.2 → 33.2 | 0.0 |
| Dominion | 1 | screen and jets, default power | 360 | 83.9% → 83.1% | 10.0 → 12.1 | 28.3 → 31.2 | 0.0 |
| Dominion | 1 | screen and jets, defence first | 360 | 70.8% → 63.3% | 14.0 → 16.1 | 62.3 → 66.7 | 0.0 |
| Dominion | 1 | screen and jets, guns first | 360 | 83.9% → 82.8% | 10.0 → 12.1 | 28.3 → 31.1 | 0.0 |
| Dominion | 1 | starter, default power | 360 | 83.9% → 83.3% | 10.9 → 13.1 | 27.1 → 29.9 | 0.0 |
| Dominion | 2 | screen and jets, default power | 360 | 83.3% → 80.0% | 11.6 → 14.3 | 32.2 → 35.8 | 0.0 |
| Dominion | 2 | screen and jets, defence first | 360 | 63.6% → 53.6% | 15.8 → 17.7 | 69.8 → 73.7 | 0.0 |
| Dominion | 2 | screen and jets, guns first | 360 | 83.1% → 80.0% | 11.6 → 14.3 | 32.2 → 35.8 | 0.0 |
| Dominion | 2 | starter, default power | 360 | 83.1% → 79.2% | 12.5 → 15.4 | 31.0 → 34.4 | 0.0 |
| Dominion | 3 | screen and jets, default power | 360 | 80.0% → 66.9% | 14.4 → 17.6 | 32.5 → 36.0 | 0.0 |
| Dominion | 3 | screen and jets, defence first | 360 | 50.3% → 40.8% | 18.2 → 20.2 | 67.4 → 69.8 | 0.0 |
| Dominion | 3 | screen and jets, guns first | 360 | 80.0% → 66.9% | 14.4 → 17.6 | 32.4 → 35.9 | 0.0 |
| Dominion | 3 | starter, default power | 360 | 79.2% → 65.0% | 15.6 → 18.9 | 31.7 → 35.1 | 0.0 |
| Long Table | 1 | screen and jets, default power | 180 | 83.9% → 83.9% | 3.8 → 4.2 | 94.8 → 94.1 | 0.0 |
| Long Table | 1 | screen and jets, defence first | 180 | 83.9% → 83.9% | 0.1 → 0.2 | 129.6 → 129.6 | 0.0 |
| Long Table | 1 | screen and jets, guns first | 180 | 83.9% → 83.9% | 3.8 → 4.2 | 94.8 → 94.1 | 0.0 |
| Long Table | 1 | starter, default power | 180 | 83.9% → 83.9% | 7.3 → 9.8 | 22.4 → 18.8 | 0.0 |
| Long Table | 2 | screen and jets, default power | 180 | 83.9% → 83.9% | 4.8 → 5.3 | 98.4 → 97.7 | 0.0 |
| Long Table | 2 | screen and jets, defence first | 180 | 83.9% → 83.9% | 0.1 → 0.2 | 138.6 → 138.6 | 0.0 |
| Long Table | 2 | screen and jets, guns first | 180 | 83.9% → 83.9% | 4.8 → 5.3 | 98.4 → 97.7 | 0.0 |
| Long Table | 2 | starter, default power | 180 | 83.9% → 83.9% | 9.5 → 13.3 | 26.0 → 22.5 | 0.0 |
| Long Table | 3 | screen and jets, default power | 180 | 83.9% → 82.8% | 8.1 → 9.0 | 91.6 → 91.0 | 0.0 |
| Long Table | 3 | screen and jets, defence first | 180 | 83.9% → 83.9% | 0.6 → 0.8 | 145.2 → 145.0 | 0.0 |
| Long Table | 3 | screen and jets, guns first | 180 | 83.9% → 82.8% | 8.1 → 8.9 | 91.6 → 91.0 | 0.0 |
| Long Table | 3 | starter, default power | 180 | 83.9% → 77.2% | 11.7 → 17.1 | 27.2 → 24.1 | 0.0 |
| Omnigrasp | 1 | screen and jets, default power | 360 | 83.1% → 83.1% | 8.8 → 8.8 | 43.3 → 43.3 | 10.4 |
| Omnigrasp | 1 | screen and jets, defence first | 360 | 69.2% → 69.2% | 6.3 → 6.3 | 232.5 → 232.5 | 6.4 |
| Omnigrasp | 1 | screen and jets, guns first | 360 | 83.1% → 83.1% | 8.8 → 8.8 | 43.3 → 43.3 | 10.4 |
| Omnigrasp | 1 | starter, default power | 360 | 83.1% → 83.1% | 11.3 → 11.3 | 32.7 → 32.7 | 12.2 |
| Omnigrasp | 2 | screen and jets, default power | 360 | 82.8% → 82.8% | 10.0 → 10.0 | 48.1 → 48.1 | 11.3 |
| Omnigrasp | 2 | screen and jets, defence first | 360 | 68.3% → 68.3% | 6.9 → 6.9 | 249.7 → 249.7 | 6.8 |
| Omnigrasp | 2 | screen and jets, guns first | 360 | 82.8% → 82.8% | 10.0 → 10.0 | 48.1 → 48.1 | 11.2 |
| Omnigrasp | 2 | starter, default power | 360 | 80.6% → 80.6% | 13.2 → 13.2 | 37.4 → 37.4 | 13.3 |
| Omnigrasp | 3 | screen and jets, default power | 360 | 80.6% → 80.6% | 12.4 → 12.4 | 46.9 → 46.9 | 12.7 |
| Omnigrasp | 3 | screen and jets, defence first | 360 | 66.7% → 66.7% | 10.4 → 10.4 | 253.7 → 253.7 | 9.4 |
| Omnigrasp | 3 | screen and jets, guns first | 360 | 80.6% → 80.6% | 12.3 → 12.3 | 46.9 → 46.9 | 12.7 |
| Omnigrasp | 3 | starter, default power | 360 | 70.0% → 70.0% | 15.9 → 15.9 | 40.0 → 40.0 | 14.0 |

Whole runs, seeds 1–200, three starting ships and two route preferences: 1200 matched runs a row.

| Variant | Reached Act 2 | Reached Act 3 | Won | Mean jumps |
| --- | ---: | ---: | ---: | ---: |
| No factions | 26.2% | 11.0% | 4.8% | 18.7 |
| All four | 21.3% | 7.6% | 3.3% | 17.2 |
| Only Armrest | 26.2% | 10.8% | 4.8% | 18.7 |
| Only Dominion | 22.9% | 9.4% | 4.2% | 17.9 |
| Only Omnigrasp | 24.4% | 9.3% | 3.8% | 18.1 |
| Only Long Table | 25.9% | 10.9% | 4.7% | 18.6 |
