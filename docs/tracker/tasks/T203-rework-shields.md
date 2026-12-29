---
id: T203
title: Rework and balance shields
epic: E4
kind: build
status: done
depends_on: []
version: beta
---

## Review brief

Rechargeable shields on both ships open empty and draw power alongside weapons. A Deflector costs 3 energy per point. It takes 3 seconds at full power or 6 at the starting half allocation here. Only Ablative opens full because it never recharges. Emergency waits for low hull.

**Win rate / mean hull lost** across 100 matched Act 1 fights per cell, including defeats. Both sides changed. Twin-loop leaves more spare power for equipment.

| Addition | Fission before | Fission after | Twin-loop before | Twin-loop after |
| --- | ---: | ---: | ---: | ---: |
| None | 81% / 9.71 | 80% / 9.91 | 81% / 9.71 | 80% / 9.91 |
| Deflector | 87% / 7.68 | 90% / 7.53 | 88% / 6.73 | 90% / 4.62 |
| Heavy | 90% / 4.33 | 90% / 4.67 | 90% / 3.99 | 90% / 3.01 |
| Vector jets | 81% / 9.71 | 80% / 9.91 | 86% / 7.61 | 86% / 7.90 |
| Disruptor | 90% / 7.54 | 87% / 7.78 | 100% / 5.23 | 100% / 5.57 |

I recommend accepting this tuning for beta. Heavy protects more hull while Disruptor wins more fights with power to spare. [All 4,200 fights per pass and previous rules](../../design/shield-study.md). Whole runs, manual allocation and fuel trade-offs remain untested.

**Review**. Is the slower first point at half power clear enough? In the staged beta fight below, hover the shield, click to pin and run the fight. At half power the enemy charges twice as fast. Approval accepts the new rules, display and numbers for the upgrade study (T197).

![Staged shop with recharge times, costs and the one-use shell](../../design/pictures/t203-shop.png)
![Both screens open empty. Hover the Deflector for details.](../../design/pictures/t203-cold.png)
![Pinned details update as both ships charge.](../../design/pictures/t203-active.png)
![After the first autogun volley the screen has spent its first point and the hull has lost one.](../../design/pictures/t203-charged.png)

## Goal

Make shields easy to understand and worth their power. The owner doesn't see why they charge so slowly, and doubts they were balanced against other modules.

## Requirements

- Start by writing down, in plain words, how each shield works now and why it charges as slowly as it does.
- Compare shields by simulation with weapons, thrusters and other modules that draw similar power and take similar space. Report win rate and hull lost.
- Rebalance charge time, energy cost and capacity so shields are a real choice against those alternatives.
- Most shields start a battle uncharged, as weapons do. Say which keep a starting charge and why. Suggestion: only those that never restore.
- Enemies follow the same shield rules.
- Show a shield's charge and what it costs clearly in the fight and on hover.
- Keep reviews and comments on the catalogue entries. Update `docs/design/combat.md`.

## Done when

- The review brief explains the new rules in a few lines and has the comparison, before and after.
- Tests cover starting charge and restoring.
- A fight with shields is shown in the browser, with screenshots.
- `npm test` and `npm run typecheck` pass.

## Progress log

- 2026-12-28, `main`. Started implementation.
- 2026-12-28, `main`. Resumed after interruption. Shield comparison and rules tests complete. Continuing combat readouts and browser verification.
- 2026-12-28, `main`. Reworked and compared 14 shields with six alternatives and a control. Verified the staged beta shop, cold start, pinned live charging and first impact in Chrome. Typecheck, build and 617 tests passed. Build retains the chunk warning. No whole-run tuning.
- 2026-12-28. Owner accepted T203 for beta in chat and requested T197 next.
