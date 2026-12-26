---
id: T21
title: Power modules on and off
epic: E3
kind: build
status: done
depends_on: [T20, D11]
version: alpha
---

## Goal

The player's one control in a battle.

## Requirements

- A power action on `applyBattleAction`, as D11 says.
- An unpowered module neither charges nor spends.

## Done when

- Tests for switching off and on mid-charge.
- An unknown or unpowerable module is rejected.

## Progress log

- 2026-12-24, `main` (not committed): started, with the rest of the first battle slice.
- 2026-12-24, `main` (not committed): done as D11 and D20 say: energy rates in steps of 0.5, not on and off switches. 0 is off. A weapon keeps its charge while off (D23). Tested.
