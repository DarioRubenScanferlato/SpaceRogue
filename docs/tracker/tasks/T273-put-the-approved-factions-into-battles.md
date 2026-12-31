---
id: T273
title: Put the approved factions into battles
epic: E7
kind: build
status: todo
depends_on: [T272, D62]
version: beta
---

## Goal

Fights belong to factions you can recognise and prepare for.

## Requirements

- Follow up on T272. Build only the factions approved in [factions.md](../../content/factions.md), with any changes from the owner's review and comments there and on T272.
- Settle from the T272 answers how factions relate to the five enemy families and where each one appears. Ask if either is still open.
- Each faction's bonus is shown before and during the fight, in a sentence.
- Ship art follows the approved studies at the game's pixel scale (T171).
- Simulate the bonuses against matched starts before settling numbers.

## Done when

- Tests cover each approved faction's bonus with fixed seeds, including what the player can do about it.
- A simulation report compares runs with and without the bonuses.
- Each faction is seen in a fight in the browser, with screenshots.
- Run `npm test` and `npm run typecheck`.
