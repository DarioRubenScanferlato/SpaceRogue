---
id: T26
title: Make the port's weapons work in battle
epic: E3
kind: build
status: done
depends_on: [T24]
version: alpha
---

## Goal

The port already sells weapons and items whose rules only describe them.

## Requirements

- Slug cannon: ammo per shot and its bonus below half hull.
- Twin pulse: two shots and a third at full energy.
- Cascade beam: ramp and reset.
- Tungsten slugs and Overclocked coils in battle.

## Done when

- A test for each, including one ammo too few.

## Progress log

- 2026-12-24, `main` (not committed): started, with the rest of the first battle slice.
- 2026-12-24, `main` (not committed): done, a test for each. The Slug cannon was also played in the browser.
