---
id: T294
title: Build the top rated modules
epic: E7
kind: build
status: in_review
depends_on: []
version: beta
---

## Review brief

**Four of the five are in beta ports:** the Coward’s core (34 credits, scarce), the Bounce screen (26), Jumper cables (24) and the Blood lance (42, scarce). Each is bought on Outfit like other modules. A hurt ship sees its Coward’s core go from 1 to 3 energy a second, a Bounce screen shows its −1 on the attacker, and Jumper cables fill the neighbouring gun's bar when one fires.

**Left out.**
- **Echo barrel.** You answered [D63](D63-set-the-echo-barrels-energy.md) with 12 energy, and T301 builds it next.

**Questions.**
1. Jumper cables are far too strong with three guns around them: the simulated wins went from 83% to 100% and hull lost halved. With two guns they add 6 points (88% to 94%). Cut the gain to half a second? Suggested: yes, after you have tried it once.
2. The Blood lance takes 15 energy rather than the card’s 14, so it draws 2.5 a second, as in D63. It is weak as your only gun: 80% of simulated fights against 90% for an Ion cannon, and half again as long. Beside a Pulse laser it matches the Ion cannon and loses a little less hull. Raise its damage to 5? Suggested: no, try the healing in a long run first.

**Balance otherwise.** The Bounce screen loses a little less hull than a Deflector or a Mirror veil (6.2 against 6.8 and 6.7). The Coward’s core at full hull is a small second reactor. Below half, wins rose from 77% to 86% and fights were nearly half as long, for more fuel.

**Numbers I picked.** Coward’s core: 8 energy cap, 2 to start, and the Fission core's 33 energy a fuel, so it burns faster when raised. Bounce screen: 3 energy and 3 seconds a point, like the Deflector. “Each shot it stops” counts a shot it takes any of. None of the three has upgrades, since you haven't reviewed any.

**Also changed.** New stock changes what a seed offers, so the Tutorial moved to seed 9022 (ship Whisper Loom), and some tests use new seeds.

**Not checked.** A whole run played by hand, and other window sizes. The pictures use a staged offer and ship.

Accepting means the four modules look and play as you wanted.

![The three new modules on offer at a port](../../design/pictures/t294-offers.png)

![The Bounce screen's card](../../design/pictures/t294-bounce-card.png)

![A fight below half hull: the Coward’s core raised, a Bounce screen hitting back and two guns linked by Jumper cables](../../design/pictures/t294-fight.png)

![The Blood lance’s card](../../design/pictures/t294-lance-card.png)

![A Blood lance hit: 4 damage to the skiff and 1 hull back](../../design/pictures/t294-lance-hit.png)

## Goal

Five modules you rated 4 are playable.

## Requirements

- Owner request (2026-12-31): implement batches of the items you reviewed with a high score. This is the module batch.
- Build each entry as written below. Exact numbers live in `src/content/`. Mark it “In game”, keep its review fields and run `npm run docs`.
- Before building, recheck each entry's verdict, rating, flags and comments (T261). An entry with feedback that still asks for changes is revised and reissued, not built.
- Where a card gives no number (a shield's recharge and energy cost, a reactor's cap, starting energy and fuel burn), pick one in line with comparable modules and name it in the review brief.
- Add the Rare ones to the scarce module list.

| Module | Text | State |
| --- | --- | --- |
| Coward’s core | Rare reactor, `##`, 34 credits. 1 energy a second, or 3 while your hull is below half. | Approved |
| Bounce screen | Uncommon shield, `##`, 26 credits. 3 shield points. Each shot it stops deals 1 damage to the shooter. | Approved |
| Jumper cables | Uncommon utility, `#`, 24 credits. When an adjacent weapon fires, every other adjacent weapon gains 1 second of charge. | Approved |
| Echo barrel | Rare weapon, `##`, 40 credits. Charge for 8 seconds using 10 energy, then repeat the last volley another weapon fired. | Approved |
| Blood lance | Rare weapon, `###`, 42 credits. 4 damage every 6 seconds using 14 energy. Hull damage it deals repairs 1 hull. | Build only if you approve the T293 revision |

## Done when

- Each module built here is playable in beta, with fixed-seed tests of its effect and limits.
- Any entry left out is named in the review brief with the reason.
- The simulator runs with them, and the brief reports anything far too strong or too weak.
- The brief has in-game screenshots from the beta browser build showing how each is offered and what it does.
- `npm test` and `npm run typecheck` pass.

## Progress log

- 2026-12-31 `development`: claimed. Rechecked the verdicts: Coward’s core, Bounce screen, Jumper cables and Echo barrel are approved. Blood lance’s revision has no verdict, so it stays out.
- 2026-12-31 `development`: built the Coward’s core, Bounce screen and Jumper cables. Left out the Blood lance (unapproved revision) and the Echo barrel (D63, T301). `npm test` and `npm run typecheck` pass, with 10 new fixed-seed tests. Ran a matched comparison over 300 fights a row (5 guns, every Act 1 enemy, 6 seeds). Muted Chrome: port offers and cards, a fight with all three, and the Tutorial route on seed 6143 up to the first power change. Not checked: a full run by hand, other window sizes.
- 2026-12-31 `development`: you approved the Blood lance revision after the build, so this is open again to add it.
- 2026-12-31 `development`: claimed again for the Blood lance. 14 energy over 6 seconds is not a multiple of 0.5 a second, so as in your D63 answer and T104 it keeps the time and takes 15.
- 2026-12-31 `development`: added the Blood lance with 15 energy over 6 seconds. It repairs 1 hull for each shot that gets past the shields into a hull. `npm test` and `npm run typecheck` pass, with 3 more fixed-seed tests. A matched comparison over 200 fights a row against similar guns. Muted Chrome: its card, a hit that repairs, and the Tutorial on seed 9022 up to the first power change.

