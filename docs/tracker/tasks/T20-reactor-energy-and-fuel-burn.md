---
id: T20
title: Reactor energy and fuel burn
epic: E3
kind: build
status: done
depends_on: [T19, D10, D12, D20]
version: alpha
---

## Goal

Reactors produce energy from fuel during a battle.

## Requirements

- Each reactor starts at its battle-start energy and stops at its cap.
- Fuel burns only while it produces.
- Weapons pay as D09 says.
- Upgrades and item effects apply (`moduleOnShip`).

## Done when

- Tests at exactly enough energy, one too few, a full store and no fuel.
- Fuel after a battle matches the energy produced.
- A new battle starts from battle-start energy, not from what was left.

## Progress log

- 2026-12-24, `main` (not committed): started, with the rest of the first battle slice.
- 2026-12-24, `main` (not committed): done, tested in `src/game/battle.test.ts`. A whole fuel unit is taken as a reactor starts on it (D23).
