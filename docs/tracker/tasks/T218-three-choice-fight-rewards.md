---
id: T218
title: Offer a choice of three rewards after a fight
epic: E5
kind: build
status: todo
depends_on: []
version: beta
---

## Review brief

**Keep these reward amounts for beta?** I recommend testing the repair options separately before raising the payouts. On the same 3,000 starts, wins rose from 178 to 603 and mean Act 2 entry hull rose from 46.3% to 52.5%. Almost two thirds of runs still ended in Act 1. Of the ships that made Act 3, 87.6% won. [Full study and item rankings](../../design/fight-reward-study.md).

The original payout stays. Extra credits are always available. Two other choices draw from repairs, fuel and ammo with amounts based on challenge. Elite gear and the tender’s drone roll replace one slot. Packed modules and crates require cargo room. Decline supplies or open Ship to clear space, then take one bonus or skip. A station clear keeps the stronger act choices instead of adding a second payout. The final station ends the run.

Chrome checks covered collecting credits, packing the module and declining a reward. Use the local reward shortcut to try the act skip. The automated pilot prefers repairs, low supplies and then credits. It never picks optional equipment. No human playtest, shop repair service or transition healing is included in this comparison.

![Normal win with the guaranteed payout and three choices. Staged Scrap skiff fight using the local boss shortcut ship.](../../design/pictures/t218-normal.png)
![Wooden frigate victory with a packed module option. Staged at five enemy hull to reach the reward quickly.](../../design/pictures/t218-elite.png)
![Local Blockade playtest after winning. Choose one stronger act reward or skip it.](../../design/pictures/t218-boss.png)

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
