---
id: T28
title: Shields
epic: E4
kind: build
status: done
depends_on: [T26, D14]
version: alpha
---

## Goal

The second energy consumer, and the first real allocation choice.

Size: medium.

## Requirements

- Shield points start full; a hit takes them first.
- Restoring costs energy, a point at a time.
- Deflector screen on sale at the port.

## Done when

- Tests for a hit larger than the shield, and restoring with exactly enough energy.

## Progress log

- 2026-12-24, `main` (not committed): started.
- 2026-12-24, `main` (not committed): done. Rules in `src/game/battle.ts`, the Deflector screen in `src/content/modules/shields.ts`. `npm test` (154) and `npm run typecheck` passed. Bought, placed and fought with it in headless Chrome. Balance is unchecked: it restores a point in 10 s and a skiff fight lasts about 20. Choices I made are added to D23.
