---
id: T218
title: Offer a choice of three rewards after a fight
epic: E5
kind: build
status: done
depends_on: []
version: beta
---

## Review brief

Following your note, the old payout is gone and the win screen now shows only the title and the three choices. A fight pays exactly what you pick.

This makes the game much harder. In the simulator, runs that clear Act 1 fall from 51% to 29%, and runs that win all three acts from 37% to 5%. Running out of fuel stays rare; the pilot mostly dies because it can afford less repair and fewer upgrades. Raising only the credit choice to about double did little (Act 1 33%). Should I raise the amounts in all the choices to make up for it, or do you want it this tight? I suggest playing an act first, then raising hull, fuel and credits together if it feels starved.

One related change: Exit Interview used to cost the fight's credits. It now costs the bonus choice, so it isn't free.

![A normal win](../../design/pictures/t218-normal.png)
![An elite win](../../design/pictures/t218-elite.png)
![Act reward after a boss](../../design/pictures/t218-boss.png)

## Goal

Winning a fight feels worth it: the player picks one of three varied rewards.

## Requirements

- After a won fight, offer three different rewards and let the player take one. Skipping is allowed.
- Draw them from a wider pool than today. Suggestions: a module, a ship mod, an upgrade, a grid cell, repairs, fuel or ammo, consumables, drone units, trade goods, credits or a shop discount.
- Harder fights give better or rarer choices. Elites and bosses keep a reward worth more than a normal fight.
- Say what guaranteed payout, if any, stays alongside the choice. Suggestion: a small amount of credits and fuel, so a run can't starve.
- A choice that doesn't fit in cargo or on the grid says so, and lets the player make room or pick another.
- The same seed and actions give the same offers. Other rewards, such as escape giving nothing, stay as they are.

## Done when

- Seeded tests cover offers, each reward kind, skipping, full cargo or grid, and determinism.
- `npm run sim` shows how win rate and resources change.
- A normal, elite and boss reward are played in the browser, with screenshots.
- `npm test` and `npm run typecheck` pass.

## Owner note

ok remove the older reward and all that bullshit text above "Choose one bonus or skip".

## Progress log

- 2026-12-28, `main`. Started implementation.
- 2026-12-28, `main`. Implemented scaled beta choices and act reward skip. Typecheck, strict sim check, production build and 635 tests passed. Existing bundle warning remains. Played normal, elite and boss rewards in Chrome with staged encounters and confirmed taking and skipping. Ran npm run sim and the full 78,000-attempt campaign in parallel batches. The 3,000 normal starts matched a separate rerun exactly. Review the payout values before tuning recovery.
- 2026-12-30, `main`. Reopened by the owner note: remove the old payout and the text above the choice.
- 2026-12-30, `main`. Non-boss fights now pay only the chosen bonus, including no listed goods. Removed the text above the choice. Boss fights and bounties, salvage mods and the boss act reward are unchanged. Also fixed a T210 bug the simulator found: a ship mod that shrinks cargo could be handed over into a hold with no room. `npm test` 741 passed, typecheck clean, `npm run sim -- --runs` compared before and after. Normal and elite wins played in headless Chrome (the elite in a copy with a 4-hull Wooden frigate). The boss picture is from the first pass. `docs/design/fight-reward-study.md` still describes the old numbers.
