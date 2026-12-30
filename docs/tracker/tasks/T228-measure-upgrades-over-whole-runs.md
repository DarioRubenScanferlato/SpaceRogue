---
id: T228
title: Measure upgrades over whole runs
epic: E4
kind: build
status: done
depends_on: [T197]
version: beta
---

## Review brief

I compared buying an upgrade with keeping the 50 credits over 600 paired whole runs per row. Shield upgrades clearly pay, weapon upgrades break even when bought with spare money, and reactor and cargo bay upgrades leave you worse off. Thrusters had too few runs to say.

Should reactor and cargo bay upgrades cost 30 instead of 50? Suggested answer: yes, then run the study again. Nothing has been changed. Two cautions: the computer pilot wins only 8 runs in 100, and it never trades, so a bigger cargo bay may be worth more to you than it was to it. [Full table and method](../../design/upgrade-study.md#upgrades-over-whole-runs-t228).

## Goal

Test whether the refits justify their cost over a run, especially where T197 found zero change to single-fight wins.

## Requirements

Compare buying each level with saving the credits on new paired seeds. Include cargo space, restricted bays, trade returns, salvage, fuel, ammo and reserve power. Exercise manual allocation and track lost purchases due to capacity. Keep ship, route policy and starting supplies matched.

## Done when

Report survival, net credits, cargo constraints and supplies at comparable checkpoints. Recommend any pricing or tuning changes with the evidence. Include a reproducible command and tests.

## Progress log

- 2026-12-30 (`main`): claimed.
- 2026-12-30 (`main`): added an optional study hook to `tools/sim/campaign.ts` and `tools/sim/upgradeRuns.ts` (`npm run sim -- --upgrade-runs`) with a test. Recorded results in `docs/design/upgrade-study.md`. Sim tests and typecheck passed. No game rule or number changed.
