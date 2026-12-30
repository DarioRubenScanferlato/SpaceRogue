---
id: T235
title: Balance difficulty across acts
epic: E6
kind: build
status: done
depends_on: [T230, T231, T232, T233, T234, T218]
version: beta
---

## Review brief

I measured where runs die and tried three changes on the same 3,000 starts. **Nothing in the game changed.** The Wooden frigate and Pyre carrier, as map elites and station guards, cause about two thirds of Act 1 deaths. Early Act 2 deaths are rare (22 of 502). The computer pilot wins 5.9% as the game is, 7.8% if it steers round elites, 11.8% with elite and guard hull at 75%, and 23.0% with the old fight rewards that paid credits and supplies. [Tables and limits](../../design/difficulty-study.md).

What should change? **A:** elite and guard hull to 75%. **B:** give ordinary fights a small guaranteed fuel and credit payout again, which reverses your T218 note. **C:** nothing until you have played. I suggest C, then A if the elites feel like a wall. The pilot is much weaker than a player, so its totals are not targets.

## Goal

Tune enemies, encounter frequency and resources on the longer maps. Compare route preferences and watch for early Act 2 deaths.

## Requirements

Use the beta rules and fixed seeds. Preserve the owner’s decisions and document any tuning assumptions.

## Done when

Report matched before and after results by act and cause of death. Check with human playtests before treating simulated survival as a player target. Run `npm test` and `npm run typecheck`.

## Progress log
- 2026-12-30, `main`. Claimed. Measuring deaths by act and cause.
- 2026-12-30, `main`. Added deaths by act, jump and cause to the campaign simulator and `tools/sim/difficulty.ts` with a test. Recorded `docs/design/difficulty-study.md`. `npm test` 764 passed, typecheck clean. Not done: no tuning applied, no human playtest, station-by-route split.
