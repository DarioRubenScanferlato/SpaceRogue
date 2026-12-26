---
id: T128
title: Measure opening choices and upgrade value
epic: E4
kind: build
status: done
depends_on: [P03]
version: alpha
---

## Goal

Measure opening choices and upgrade value based on P03.

## Requirements

Compare single-weapon openings with multi-weapon starts. Measure damage saved and fight duration per credit for common upgrades.

## Done when

Publish seeded comparisons and flag upgrades that rarely change an outcome.

## Progress log

- 2026-12-26, `main`. Started implementation.
- 2026-12-26, `main`. Added the seeded opening comparison and docs/design/upgrade-study.md. Ion cannon and Rail driver upgrades each left 161 of 280 fights unchanged. A second gun saved more hull per purchase credit in this Hauler test. No gameplay tuning. T140 covers discounts. Typecheck, production build and 471 tests passed. Vite reported a large chunk.
