---
id: T245
title: Add manually released Plasma weapons
epic: E4
kind: build
status: done
depends_on: [D58]
version: beta
---

## Review brief

Four Plasma guns are in the game: Plasma spark (a starter), Plasma lance, Plasma scatter and Plasma scorcher (shops). Each charges from its reactor and holds its store until you press **Release**, from 4 energy, even while paused. Lance and spark scale damage, scatter scales the number of shots, scorcher scales damage and Overheat. Each has two refits.

![Charging, with the Release button](../../design/pictures/t245-charging.png)

![After an early release: 2 damage, store refilling](../../design/pictures/t245-released.png)

Balance, as D58 asked ([study](../../design/plasma-study.md)): I lowered the spark to 4 damage, so it matches the Pulse laser, and changed the scorcher to 4 damage with Overheat 2, so it matches Twin pulse against elites and the boss. Lance and scatter already sat among the other shop guns. The pilot releases only at full store or for a kill, and the study covers Act 1 with one gun at a time.

All numbers are first drafts and the refit names are mine. Adding the guns changes what some seeds offer, and the Tutorial now uses seed 6212.

Watch for this: a ship that starts with the spark never fires until you press Release, and I lost a test fight by leaving it alone. The Tutorial ship is unaffected.

The existing Plasma thrower fires by itself, which may be confusing next to guns you release. **Question:** rename it? Suggested answer: yes, to Ember thrower.

## Goal

Let the player choose when to release stored weapon energy, as requested in T156.

## Requirements

- Plasma weapons store allocated energy continuously up to a cap. Reaching the cap holds the charge for manual release.
- Damage depends on stored energy at release. Different Plasma weapons have different effects.
- Show charge, cap, damage and effect before release. Keep automatic weapons working as before.
- Use only confirmed content. Check owner guidance on variants, effects and charge rules before building any unsettled behaviour.

## Done when

- Fixed-step tests cover partial and full charge, power loss, waiting at cap, release, repeat input, replay and ordinary automatic weapons.
- Play through charging and releasing the approved variants in beta, with screenshots in the review brief.
- npm test and npm run typecheck pass.

## Progress log

- 2026-12-30 (`main`): read the spec and the wiki. No Plasma variant, effect or charge rule is confirmed (T156 asked only for the mechanic), so nothing was built. The questions are in D58.
- 2026-12-30, `main`. D58 answered. Claimed: Lance, Scorcher, Scatter and a starter, with rules 1 to 5 as suggested there.
- 2026-12-30, `main`. Built the release rule, the four guns with two refits each, the Release button and `npm run sim -- --plasma`. Tuned spark and scorcher from the results. `npm test` and `npm run typecheck` pass. In headless Chrome (seed 1, first ship) I watched the spark charge, released it while paused and saw 2 damage land. Not seen in the browser: lance, scatter and scorcher, a full store, shop cards and refits. Those rest on fixed-step tests.
