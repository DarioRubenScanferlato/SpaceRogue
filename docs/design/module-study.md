# Which upgrades earn their price?

Reproduce T154 with `npm run sim -- --modules`. This extends [T128](upgrade-study.md) to generated decks. It tests the current game without changing live numbers.

## What to try

- **Starter gun.** A Needle laser fit every starter. At 18 credits it saved twice as much hull per credit as upgrading the starter for 50. Try 25 for the first upgrade, consistent with the half-price experiment in [T140](reward-study.md). Its value is highest when room is tight. The starting wallet cannot normally cover 50.
- **Reactor.** With a Deflector screen the upgrade cleared the power deficit in every paired layout. Yet 590 of 819 fights were unchanged. Test a 25-credit first upgrade with a higher-demand build before changing generation. Extra generation has little return when a fight ends before the reserve does.
- **Deflector screen.** The extra point saved 0.013 hull per credit versus 0.054 for adding a Needle laser. Try 25 for the first upgrade and check harder, longer fights. The screen also saves space compared with adding another module.
- **Vector jets.** At default settings the starter leaves less than the one energy per second required. The jets stay off and the upgrade changes nothing. Manually powering the jets changed the comparison. The upgrade added five wins in 819 fights and slightly beat the Needle laser on hull saved per credit. Keep current evasion for now. Show when the jets are idle and teach the player to switch them on before a volley.
- **Slug cannon.** Strong per credit on the ships that can mount it, but only 70 of 117 screened starts had an immediate slot. The five rounds here are already owned. Retest with replenishment costs and multi-fight routes before raising the price.

## Reading the results

U upgrades the named module once. A leaves it alone and buys the indicated gun at list price. The shield and jets are already installed in their respective comparisons. Both are excluded from incremental cost. Each row uses only starts where the base equipment fits and the alternative fits without rearranging. Stock availability and the wallet are deliberately held out to study value conditional on having the choice. Never pool rows with different fit counts.

Over budget counts layouts where full draw exceeds sustained generation. Actual fights use default allocation, with one sensitivity check that powers the jets at the start for all three variants. Each fight starts at full hull with starting fuel and five rounds. Unchanged means identical victory status, remaining hull and duration. Savings per credit use fights won by all three variants. Positive time savings mean faster wins. Results cover ordinary opponents and say little about the boss.

Seeds 1–40, 120 offers, 7 ordinary opponents. First upgrade ¢50.

| Upgrade | Alternative | Both fit / base fits | Over budget U / A | Fights | Wins base / U / A | Unchanged U / A | Hull per credit U / A | Seconds per credit U / A |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Starter gun | Needle laser ¢18 | 120 / 120 | 0 / 120 | 840 | 839 / 840 / 840 | 204 / 24 | 0.030 / 0.062 | 0.088 / 0.261 |
| Starter gun | Slug cannon ¢28 | 82 / 120 | 0 / 0 | 574 | 573 / 574 / 574 | 112 / 0 | 0.033 / 0.167 | 0.095 / 0.439 |
| Reactor with screen | Needle laser ¢18 | 117 / 117 | 0 / 117 | 819 | 818 / 818 / 819 | 590 / 24 | 0.006 / 0.054 | 0.000 / 0.260 |
| Reactor with screen | Slug cannon ¢28 | 70 / 117 | 0 / 70 | 490 | 489 / 489 / 490 | 353 / 0 | 0.006 / 0.121 | 0.000 / 0.438 |
| Deflector screen | Needle laser ¢18 | 117 / 117 | 117 / 117 | 819 | 818 / 818 / 819 | 285 / 24 | 0.013 / 0.054 | 0.000 / 0.260 |
| Deflector screen | Slug cannon ¢28 | 70 / 117 | 70 / 70 | 490 | 489 / 489 / 490 | 170 / 0 | 0.013 / 0.121 | 0.000 / 0.438 |
| Vector jets | Needle laser ¢18 | 117 / 117 | 117 / 117 | 819 | 818 / 818 / 819 | 819 / 24 | 0.000 / 0.062 | 0.000 / 0.260 |
| Vector jets | Slug cannon ¢28 | 70 / 117 | 70 / 70 | 490 | 489 / 489 / 490 | 490 / 0 | 0.000 / 0.167 | 0.000 / 0.438 |
| Vector jets powered | Needle laser ¢18 | 117 / 117 | 117 / 117 | 819 | 813 / 818 / 818 | 522 / 0 | 0.019 / 0.017 | 0.000 / 0.091 |
| Vector jets powered | Slug cannon ¢28 | 70 / 117 | 70 / 70 | 490 | 484 / 489 / 490 | 304 / 0 | 0.020 / 0.170 | 0.000 / 0.562 |

## Playtest

Use seeds 1–10 and all three deck sizes. Replay each opening at 50 and 25 for the first upgrade, reversing order on even seeds. Record what the player could afford, when a gun needed rearrangement, which modules stayed idle and why, hull at the next shop, paid ammo, and boss arrival. Repeat a screen and a jet build against an elite. If only the smallest decks buy upgrades, separate the price question from the benefit of having an open slot. Compare with T140 before combining any discount with repair rewards.
