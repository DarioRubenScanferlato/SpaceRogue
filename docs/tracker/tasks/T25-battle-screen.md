---
id: T25
title: Battle screen
epic: E3
kind: build
status: done
depends_on: [T24]
version: alpha
---

## Goal

A Phaser scene that shows the fight and sends the player's switches.

## Requirements

- Both hulls, each weapon's charge, stored energy, fuel and ammo.
- Power switches, pause and speed.
- Shots and damage animate from the step events. The scene holds no rules.
- Win and lose panels.

## Done when

- Played in a browser: win a fight, lose a fight, switch a weapon off and on.
- The same seed gives the same result at 1x and 2x.
- No console errors.

## Progress log

- 2026-12-24, `main` (not committed): started, with the rest of the first battle slice.
- 2026-12-24, `main` (not committed): done. Played in headless Chrome: a win, a loss and New run, a weapon turned off and on, space to pause, the same seed ending alike at 1x and 2x (step 200, hull 23, fuel 34), no console errors. Checked a ship with 3 reactors and 5 weapons fits the screen.
