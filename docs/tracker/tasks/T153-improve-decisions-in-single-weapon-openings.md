---
id: T153
title: Improve decisions in single-weapon openings
epic: E4
kind: build
status: done
depends_on: [P03, T128, T142]
version: alpha
---

## Goal

Improve decisions in single-weapon openings.

## Requirements

Follow up P03 and T128 with generated ships. Identify fights with no useful power choice, compare affordable alternatives and prototype a change using existing allocation controls.

## Done when

Compare matched seeds for decision frequency, survival and fight duration. Show an opening where timing changes the outcome.

## Progress log

- 2026-12-26, `main`. Started implementation.
- 2026-12-26, `main`. Added --openings and the [simulator prototype](../../design/opening-study.md). Timed jets retained opening fight length, saving hull in 206 of 468 matched fights. Six-hull stress replay flips a loss on seed 1. Typecheck and 478 tests passed. No live shop change or human playtest.
