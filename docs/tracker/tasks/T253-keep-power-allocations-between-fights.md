---
id: T253
title: Keep power allocations between fights
epic: E4
kind: build
status: todo
depends_on: []
version: beta
---

## Goal

Carry the player’s chosen module settings through the run and show them on the ship screen.

## Requirements

Remember the latest player allocations, including zero and partial settings. Preserve valid choices through refits and reactor changes. Drop stale assignments and use existing opening rules for unset modules. Temporary combat effects must leave preferences intact. Reset stored energy and combat state as usual.

## Done when

Use fixed seeds to check consecutive battles, module removal and replacement, changed limits and a fresh run. Capture the last settings in one fight, the intervening ship panel and the next opening in the browser. Run npm test and npm run typecheck.
