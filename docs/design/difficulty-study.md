# Where runs die (T235)

30 December 2026. Run `npm run --silent sim -- --difficulty`: seeds 1–500, three ships and two route preferences, 3,000 starts for each variant. No game number was changed by this study.

## What it shows

- **The two elite ships cause most deaths.** The Wooden frigate and Pyre carrier are both the map's elites and the station guards. In Act 1 they account for about two thirds of deaths.
- **Early Act 2 deaths are rare.** 22 of 502 Act 2 deaths happen on jumps 1–5.
- **Fuel matters later.** It ends about one death in seven in Acts 2 and 3.
- **Steering round map elites helps less than expected**: wins rise from 5.9% to 7.8%. The pilot only looks one jump ahead, so a player who plans the whole lane should do better.
- **Elite and guard hull at 75%** takes wins from 7.8% to 11.8%.
- **The old fight rewards** take wins to 23.0%. That is the system before fights offered one bonus (T218): a payout plus an optional prize. So the loss of guaranteed income weighs more than elite strength.

## Limits

The pilot keeps default power, never rearranges modules and takes the first safe event choice. Its win rates are far below what a player should reach, so read the differences between variants, not the totals. None of this has been checked against a human playtest, which T235 asks for before any of these numbers becomes a target. Changing rewards or hull also changes later random rolls, so the starts match but the runs soon differ.

The same day, T68 moved Act 2 clears from 25.0% to 37.5% on the smaller `--runs` sample ([act ratings](act-ratings.md#bands-as-built-t68)).

## Tables

### The game now

| Act | Entered | Cleared | jumps 1–5 | jumps 6–10 | jumps 11–15 | station | Most common causes |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 1 | 3000 | 29.0% | 0 | 635 | 755 | 741 | Wooden frigate (elite) 30.8%, Wooden frigate (station) 18.2%, Pyre carrier (elite) 15.1%, Dreadnought (station) 10.7%, Corsair cutter 7.3% |
| 2 | 869 | 42.2% | 22 | 132 | 203 | 145 | Wooden frigate (elite) 28.5%, Out of fuel 13.1%, Pyre carrier (elite) 11.4%, Bell Buoy (station) 10.4%, Wooden frigate (station) 10.4% |
| 3 | 367 | 48.2% | 17 | 54 | 49 | 70 | Wooden frigate (elite) 28.4%, Night Shift (station) 24.7%, Out of fuel 14.2%, Wooden frigate (station) 7.9%, Pyre carrier (elite) 6.3% |

Wins 177 of 3000 (5.9%).

### The game now, pilot steers round elites

| Act | Entered | Cleared | jumps 1–5 | jumps 6–10 | jumps 11–15 | station | Most common causes |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 1 | 3000 | 34.1% | 0 | 516 | 574 | 887 | Wooden frigate (station) 23.2%, Wooden frigate (elite) 21.0%, Dreadnought (station) 13.9%, Pyre carrier (elite) 10.8%, Corsair cutter 8.5% |
| 2 | 1023 | 44.9% | 27 | 159 | 179 | 199 | Wooden frigate (elite) 20.0%, Out of fuel 15.1%, Bell Buoy (station) 13.7%, Pyre carrier (station) 11.5%, Wooden frigate (station) 10.1% |
| 3 | 459 | 51.0% | 27 | 51 | 58 | 89 | Night Shift (station) 28.0%, Wooden frigate (elite) 21.3%, Out of fuel 17.3%, Wooden frigate (station) 7.1%, Corsair cutter 6.2% |

Wins 234 of 3000 (7.8%).

### Elite hull at 75%, pilot steers round elites

| Act | Entered | Cleared | jumps 1–5 | jumps 6–10 | jumps 11–15 | station | Most common causes |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 1 | 3000 | 42.3% | 0 | 400 | 574 | 756 | Wooden frigate (station) 20.4%, Wooden frigate (elite) 17.7%, Dreadnought (station) 17.6%, Corsair cutter 10.9%, Pyre carrier (elite) 8.8% |
| 2 | 1270 | 51.7% | 38 | 151 | 206 | 218 | Out of fuel 17.9%, Bell Buoy (station) 15.0%, Wooden frigate (elite) 11.9%, Wooden frigate (station) 11.9%, Pyre carrier (station) 8.6% |
| 3 | 657 | 54.0% | 37 | 72 | 74 | 119 | Night Shift (station) 23.2%, Out of fuel 19.9%, Wooden frigate (elite) 15.9%, Wooden frigate (station) 10.3%, Corsair cutter 7.9% |

Wins 355 of 3000 (11.8%).

### Fights pay credits and supplies, not a bonus, pilot steers round elites

| Act | Entered | Cleared | jumps 1–5 | jumps 6–10 | jumps 11–15 | station | Most common causes |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 1 | 3000 | 45.6% | 0 | 510 | 480 | 643 | Wooden frigate (station) 25.6%, Wooden frigate (elite) 24.2%, Dreadnought (station) 12.7%, Pyre carrier (elite) 12.4%, Corsair cutter 9.7% |
| 2 | 1367 | 68.7% | 2 | 113 | 163 | 150 | Wooden frigate (elite) 25.9%, Bell Buoy (station) 16.4%, Wooden frigate (station) 16.4%, Pyre carrier (elite) 11.2%, Corsair support frigate 9.1% |
| 3 | 939 | 73.6% | 2 | 49 | 76 | 121 | Night Shift (station) 39.5%, Wooden frigate (elite) 25.0%, Pyre carrier (elite) 7.7%, Wooden frigate (station) 7.3%, Lancer interceptor 6.9% |

Wins 691 of 3000 (23.0%).
