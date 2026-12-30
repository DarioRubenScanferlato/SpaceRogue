---
id: T270
title: Add the 10 highest rated reviewed items
epic: E7
kind: build
status: done
depends_on: []
version: beta
---

## Review brief

**What changed.** Ten entries you approved are playable in beta: Last gun (rated 5), Feed hopper, Evasion dynamo, Counterclaim, Recut hull, Heirloom gun and Glass gunner (4), and Welding plant, Backdraft and Crash pads (3). Glass gunner or the Heirloom gun sometimes replaces the third bonus at the port. Counterclaim is never sold: it comes from the elite that drops a ship mod, or as a passenger's payment.

**Picks.** Survey warrant is left out: it was already split into the two items you asked for (Clean-hands rebate and Manifest reader, T156), and both are in game. Backseat gunner is left out because your comment says it sells in an exotic shop, and there is no such shop yet.

**Choices I made where the text was silent.**
- The Heirloom gun costs 2.5 energy a shot, and keeps the same energy per second as its cooldown grows.
- The port shows Glass gunner or the Heirloom gun 60% of the time.
- "Every fourth kinetic shot" on the Feed hopper means every fourth volley that costs ammo.
- The tutorial seed moved from 11614 to 1629, because new stock changed what the old seed offered.

**Balance.** In the campaign simulator, holding Counterclaim from the start raises the win rate from 3.3% to 11.7%, the biggest gain of any ship mod. You can't start with it in play, so the real effect is smaller. Crash pads (+0.3 points) and Evasion dynamo (0) barely register; I did not check whether the simulated pilot uses them as you would. Whole-run clear rates moved by a few points. The new modules and the two bonuses were not measured one by one.

Not checked in the browser: the Heirloom gun growing after a kill (tests cover it), hover text for every entry, touch and other window sizes.

**Questions.**
1. Keep Counterclaim as written? Suggested: yes, and revisit after playtesting, because it is hard to get.
2. Backdraft, Last gun and Welding plant can't be upgraded, unlike other weapons and reactors. Should I propose two refits for each, for you to review first? Suggested: yes.

![Port bonuses](../../design/pictures/t270-bonuses.png)
![Shop cards](../../design/pictures/t270-shop.png)
![Recutting the deck](../../design/pictures/t270-recut.png)
![Backdraft, Heirloom gun and Last gun in a fight](../../design/pictures/t270-fight.png)

## Goal

The ten best rated pieces of content that you approved are playable.

## Requirements

- Owner request (2026-12-30): "add 10 highest rated items from reviewed content".
- "Items" means entries from any content catalogue: modules, ship mods, events and bonuses. Only entries with Review: Approved that are not in the game yet count. Ship mods alone would not reach ten.
- Take them by rating, highest first. Recheck verdicts, ratings, flags and comments before building.
- An entry with owner feedback that still asks for changes is revised and reissued for review (T261), not built. The next one by rating takes its place.
- Rated 4 or 5 when this task was written: Last gun (5), Feed hopper, Survey warrant, Evasion dynamo, Counterclaim, Recut hull, Heirloom gun, Glass gunner. Survey warrant has an unanswered comment asking for two separate, stronger items.
- The rest come from the entries rated 3. The implementer picks among equal ratings for variety of kinds and archetypes, and names the picks in the review brief.
- Build each entry as its catalogue text says. Exact numbers live in `src/content/`. Mark each built entry "In game" and regenerate the catalogues.

## Done when

- Ten new entries are playable in beta, each with fixed-seed tests of its effect and limits.
- The simulator runs with them, and the review brief reports anything that looks far too strong or too weak.
- In the beta browser build, check how each one is offered and what it does. Include in-game screenshots.
- Run `npm test` and `npm run typecheck`.

## Progress log
- 2026-12-30, `main`. Claimed. Checking current ratings and comments first.
- 2026-12-30, `main`. Ten entries built and marked In game: Last gun, Feed hopper, Evasion dynamo, Counterclaim, Recut hull, Heirloom gun, Glass gunner, Welding plant, Backdraft, Crash pads. Survey warrant was already split by T156, so it was not built (the Requirements list it as unbuilt). Ran npm run docs, npm test (854 pass), npm run typecheck, npm run build, sim --runs with and without the entries and --campaign; muted headless Chrome captures of the port bonuses, shop, Recut hull and two fights. Waiting on review.
