---
id: T235
title: Balance difficulty across acts
epic: E6
kind: build
status: todo
depends_on: [T230, T231, T232, T233, T234, T218]
version: beta
---

## Goal

Tune enemies, encounter frequency and resources on the longer maps. Compare route preferences and watch for early Act 2 deaths.

## Requirements

Use the beta rules and fixed seeds. Preserve the owner’s decisions and document any tuning assumptions.

## Done when

Report matched before and after results by act and cause of death. Check with human playtests before treating simulated survival as a player target. Run `npm test` and `npm run typecheck`.
