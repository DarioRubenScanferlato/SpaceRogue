---
id: T223
title: Add mechanics that reward good energy allocation in fights
epic: E4
kind: build
status: done
depends_on: []
version: beta
---

## Review brief

**Keep both timing bonuses for beta?** I recommend a playtest at 1×. Two seconds at zero primes two seconds of triple paid shield charge or 35 extra percentage points of evasion, capped at 60%. Try resetting the shield between slow volleys, keeping it on through paired shots and saving the jets for a piercing shot. Both use the existing sliders and pause.

[Matched results](../../design/opening-study.md#timed-defences-t223) cover 1,408 ordinary encounters. With a Deflector, mean hull loss was 2.58 for the best fixed settings in each fight, 3.74 for timed power without the bonus and 2.36 with it. For Vector jets those figures were 5.63, 5.30 and 3.26. Fixed settings won one more fight in each group. The advantage was hull saved, strongest for jets. The study uses enemy templates and fitting starter decks. It leaves out stock, route costs and how repetitive the controls feel.

On seed 215, choose the first ship and first port bonus. Buy Vector jets and the Deflector screen. Enter the first battle at the left. Set both to zero. Start and pause when the Arc emitter has about two seconds left, then move both sliders to maximum. Resume and watch for the faster shield point, the evasion cap and the follow-up shot. Does the window give enough time to decide without pausing?

![Both defences ready as the Arc emitter counts down](../../design/pictures/t223-ready.png)
![One shield point and 60% evasion before the shot](../../design/pictures/t223-on.png)
![The first shot misses and the next countdown begins](../../design/pictures/t223-impact.png)

## Goal

Moving energy well during a fight clearly beats setting it once and waiting.

## Requirements

- Add more reasons to change allocation during a fight, building on attack countdowns and exposed cores.
- Suggestions: a bonus for raising a shield just before a hit, a burst from dumping stored energy, weapons that gain from a full or empty store, enemy windups that evasion can beat, or a reward for using no more energy than needed.
- The player sees each chance coming, with time to react while unpaused or paused.
- Reward good play without making a fixed allocation hopeless in ordinary fights.
- The alpha rule of no other actions still shapes this: the reward comes from allocation, not from aiming or clicking faster.
- Start with two or three mechanics. Show which fight situations each one serves.

## Done when

- `npm run sim` shows timed allocation beating the best fixed allocation by a clear margin on matched seeds, before and after.
- Each mechanic is tested and played in the browser, with screenshots.
- `npm run typecheck` passes.
- `npm test` passes.

## Owner note

Save this idea for testing with comparison of optimal and fixed allocation, so that we can retest after we implement plasma weapons and additional content items. Open a task for further simulation for optimal allocation comparisons.

## Progress log

- 2026-12-29, `main`. Measure fixed and timed defences on identical fights, then test two countdown-based allocation rewards.
- 2026-12-29, `main`. Added timed shield and jet bonuses, live prompts and the matched report. Chrome seed 215 showed both effects through impact. Full sim finished at 09:22 UTC before the session resumed. Timing saved hull but fixed won one extra fight per group. Typecheck, build (chunk warning), openings, timing, full sim and all 665 tests passed. Owner to judge cadence and tuning.
- 2026-12-30 (`main`): closed on the owner note. The timing bonuses stay in the beta as they are. T250, which already existed, holds the retest with optimal allocation after the Plasma weapons and more content. The first Done when line held for hull saved, not for wins, and T250 rechecks it.
