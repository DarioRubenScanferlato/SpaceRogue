---
id: T19
title: Battle state and fixed-step engine
epic: E3
kind: build
status: done
depends_on: [T08, D09, D12]
version: alpha
---

## Goal

Pure rules for a fight: weapons charge and fire, hull drops, someone wins.

## Requirements

- `src/game/battle.ts`, no Phaser and no timers.
- `createBattle(ship, enemy, seed)`, `stepBattle(state)` and `applyBattleAction(state, action)`.
- A fixed step of 0.1 s. State is plain serializable data.
- Weapons start uncharged and fire at full charge. Cooldowns are counted in whole steps.
- A step returns the events that happened, for the scene to animate.

## Done when

- Seeded tests: same seed and actions, same result.
- A weapon fires on the step its cooldown ends and not one before.
- Hull exactly 0 ends the battle; 1 hull does not.
- A tie resolves the way D12 says.

## Progress log

- 2026-12-24, `main` (not committed): started, with the rest of the first battle slice.
- 2026-12-24, `main` (not committed): done. `src/game/battle.ts`; `npm test` (139) and `npm run typecheck` passed. `createBattle` also takes the fuel and ammo aboard.
