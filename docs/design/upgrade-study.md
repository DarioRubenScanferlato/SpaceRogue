# Opening purchases and the value of upgrades

T128 follows P03. Reproduce with `npm run sim -- --upgrades`.

The Ion cannon and Rail driver upgrades each left 161 of 280 fights unchanged in result, duration and remaining hull. The Rail driver upgrade still turned seven losses into wins. Pulse laser and Split beam already won all 280 matchups, so hull and time saved reveal more about their upgrades than win rate does.

The Slug cannon saved more hull and time per purchase credit with every starter. This is a favourable case for the second gun. The Hauler can fit its four cells, starts this test with five rounds and never has to buy replacements. A first upgrade costs 50, more than the default opening wallet. Treat this as a comparison of equipment, not a claim that both purchases are always offered or affordable.

Test a first-upgrade discount against the current price before increasing all damage. Check smaller hulls and longer routes where room and ammunition matter. A second kinetic gun can also shorten the fight without giving the player another power decision.

Hauler, Fission core, Cargo pod, 5 ammo, default power. Seeds 1–40 per ordinary Act 1 opponent.
Each purchase is compared against the unupgraded starter alone. Equal supplies, no discounts. Time and hull savings average only fights won by both ships.

| Starter | Purchase | Credits | Pairs | Wins before → after | Joint wins | Hull saved / credit | Seconds saved / credit | Unchanged fights |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Pulse laser | Upgrade | 50 | 280 | 280 → 280 | 280 | 0.039 | 0.087 | 0 |
| Pulse laser | Slug cannon | 28 | 280 | 280 → 280 | 280 | 0.159 | 0.386 | 0 |
| Ion cannon | Upgrade | 50 | 280 | 279 → 279 | 279 | 0.014 | 0.047 | 161 |
| Ion cannon | Slug cannon | 28 | 280 | 279 → 280 | 279 | 0.154 | 0.412 | 0 |
| Rail driver | Upgrade | 50 | 280 | 272 → 279 | 272 | 0.014 | 0.045 | 161 |
| Rail driver | Slug cannon | 28 | 280 | 272 → 280 | 272 | 0.160 | 0.452 | 0 |
| Ember needle | Upgrade | 50 | 280 | 278 → 279 | 278 | 0.030 | 0.105 | 1 |
| Ember needle | Slug cannon | 28 | 280 | 278 → 280 | 278 | 0.204 | 0.526 | 0 |
| Split beam | Upgrade | 50 | 280 | 280 → 280 | 280 | 0.051 | 0.157 | 0 |
| Split beam | Slug cannon | 28 | 280 | 280 → 280 | 280 | 0.169 | 0.456 | 0 |
