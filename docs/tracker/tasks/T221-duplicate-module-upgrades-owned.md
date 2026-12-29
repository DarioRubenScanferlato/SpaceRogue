---
id: T221
title: Upgrade a module when another copy is obtained
epic: E2
kind: build
status: todo
depends_on: []
version: beta
---

## Goal

Getting a second copy of a module you own upgrades that module.

## Requirements

- Buying or claiming a copy of an owned module upgrades it one level instead of adding a second one. This covers shops, fight rewards, events and port bonuses.
- Show before taking it that the copy upgrades, and what changes. The upgraded module stays where it is.
- With several matching copies installed or packed, say which one is upgraded. Suggestion: the player picks.
- When the module can't be upgraded further, or has no upgrade, the copy is added as a normal module. Upgrades that need more cells don't apply.
- Keep the station exit that takes two spare guns reachable. If duplicates no longer make spares, ask the owner what counts as spare.
- Owned duplicates from a ship's start or an earlier action stay as they are.

## Done when

- Tests cover buying and claiming a copy, the last level, several matches, exact credits and determinism.
- A duplicate is bought and claimed in the browser, with before and after screenshots.
- `npm test` and `npm run typecheck` pass.
