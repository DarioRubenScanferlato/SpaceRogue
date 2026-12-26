---
id: P01
title: Playtest 1: the first battle
epic: E3
kind: playtest
status: done
depends_on: [T23, T25, T26]
version: alpha
---

## Goal

Check that a battle is correct and readable before building more on it.

## Note

With one starting weapon (about 1 energy a second) and a 3-energy reactor, energy is never short, so switching modules off has no point yet. This playtest does **not** judge whether combat is fun. Playtest 2 does.

## Script

1. `npm run dev`. Play at least one run with each of the three ships.
2. At every battle node, watch the fight once at 1x.
3. Buy a second weapon in one run and compare.

## Questions

- Can you tell why you lost hull?
- Is 15 to 25 seconds the right length?
- Does fuel burn register?
- Is anything on screen wrong or confusing?

## Done when

- Your answers are written below, and each problem has a task.
- The simulator report and your runs agree on fight length.

## Please re-test

2026-12-24: burn is built, and so are five more enemies. The Cinder moth burns. Enemies are picked at random, one of seven at each battle, so it can take a few runs to meet it. Add what you see under your findings.

## Findings

I think we can close this for now

## Progress log

- 2026-12-24: sent back for a re-test of burn. The first findings stand.
