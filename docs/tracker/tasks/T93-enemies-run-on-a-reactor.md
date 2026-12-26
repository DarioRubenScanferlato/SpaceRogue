---
id: T93
title: Enemies run on a reactor
epic: E4
kind: build
status: done
depends_on: [D27]
version: beta
---

## Goal

Enemies have a reactor and energy, as you said in D27, so that limiting energy works on them.

## Requirements

- Each enemy has a reactor, and its weapons charge from its energy.
- With its reactor untouched, an enemy fires as often as it does today.
- The fight screen shows the enemy's energy.

## Done when

- Tests with fixed seeds, including too little energy.
- Played in a browser.

## Progress log

- 2026-12-25, `main`. Started implementation.
- 2026-12-25, `main`. Enemy weapons share reactor output and a one-second reserve for playtesting. Energy and shot estimates are visible. Typecheck and 422 tests passed including seeded starvation, draw and intact shot schedules. Won seed 2 at 1-0 in Chrome. Other enemies covered by tests, not played individually.
