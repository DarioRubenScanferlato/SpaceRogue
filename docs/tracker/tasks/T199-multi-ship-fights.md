---
id: T199
title: Add fights against more than one enemy ship
epic: E4
kind: build
status: done
depends_on: []
version: beta
priority: high
---

## Review brief

Select a gun on the deck or by name, then click a ship, its row or a drone. Guns keep their orders until the target dies. Finishing the group pays once. Scans show group size. The first jump, bosses, elites, guards and event fights stay single.

I recommend keeping pairs and trios on these five enemy types for playtesting. In 9,720 [matched fights](../../design/combat.md#formations-t199), the biggest change from singles was 3.6 percentage points in win rate and 1.35 hull lost on average. These are starter ships at default power throughout. Upgraded campaigns and alternate targeting policies remain untested.

Does the letter and countdown layout make it easy to decide where to fire? I recommend keeping fixed slots so targets never shift. Acceptance confirms the controls and starting tuning for playtesting.

Chrome started at seeded encounters with staged supplies. Defeats started at one hull. Escape used a fitted burner and returned to the map. The drone example stages the Act 2 frigate on an Act 1 test map. To check motion, start playback and watch the attack clocks and target letters as ships fall.

![Pair with B selected](../../design/pictures/t199-fleet2.png)

![Trio with the drone on C selected](../../design/pictures/t199-drone3.png)

![Pair defeated](../../design/pictures/t199-won2.png)

![Trio defeated](../../design/pictures/t199-won3.png)

![Loss to a pair](../../design/pictures/t199-lost2.png)

![Loss to a trio](../../design/pictures/t199-lost3.png)

![Escape charged against a pair](../../design/pictures/t199-escape2.png)

![Map after leaving the pair](../../design/pictures/t199-map2.png)

![Escape charged against a trio](../../design/pictures/t199-escape3.png)

![Map after leaving the trio](../../design/pictures/t199-map3.png)

## Goal

Let some fights have more than two ships: the player against two or more enemies.

## Requirements

- A battle can hold several enemies, each with its own hull, reactor, shields, weapons and status effects. The fight is won when all are destroyed.
- The player aims each gun at a ship or a drone, as with drone targeting (T82). A gun moves to another target when its own dies.
- Enemy fire, escape, Overheat, exposed cores, attack countdowns and rewards work with several enemies.
- A multi-enemy fight is about as hard as a single fight at the same place in the act. Lower each ship's strength as needed, and show it with `npm run sim` on matched seeds.
- Only some fights have several enemies. The same seed gives the same fights.
- The screen fits every ship and stays readable.

## Done when

- Fights with two and three enemies can be played to victory, defeat and escape in the browser, with screenshots.
- Tests cover targeting, a target dying, rewards and determinism.
- The sim report compares win rate and hull lost against single-enemy fights at the same rating.
- `npm test` and `npm run typecheck` pass.

## Progress log

- 2026-12-29, `main`. Support independently targetable formations in seeded beta encounters.
- 2026-12-29, `main`. Seeded pairs and trios, independent combat and aiming, single payout, map scans and matched simulation. Chrome played both sizes to victory, loss and escape and targeted carrier drones. All 9,720 matched trials finished. Typecheck and 687 tests passed. Owner to assess readability and tuning. No campaign balance claim.
