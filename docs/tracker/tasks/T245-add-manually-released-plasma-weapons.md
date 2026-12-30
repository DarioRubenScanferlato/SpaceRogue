---
id: T245
title: Add manually released Plasma weapons
epic: E4
kind: build
status: todo
depends_on: [D58]
version: beta
---

## Goal

Let the player choose when to release stored weapon energy, as requested in T156.

## Requirements

- Plasma weapons store allocated energy continuously up to a cap. Reaching the cap holds the charge for manual release.
- Damage depends on stored energy at release. Different Plasma weapons have different effects.
- Show charge, cap, damage and effect before release. Keep automatic weapons working as before.
- Use only confirmed content. Check owner guidance on variants, effects and charge rules before building any unsettled behaviour.

## Done when

- Fixed-step tests cover partial and full charge, power loss, waiting at cap, release, repeat input, replay and ordinary automatic weapons.
- Play through charging and releasing the approved variants in beta, with screenshots in the review brief.
- npm test and npm run typecheck pass.

## Progress log

- 2026-12-30 (`main`): read the spec and the wiki. No Plasma variant, effect or charge rule is confirmed (T156 asked only for the mechanic), so nothing was built. The questions are in D58.
