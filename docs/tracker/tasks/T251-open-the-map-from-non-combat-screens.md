---
id: T251
title: Open the map from non-combat screens
epic: E9
kind: build
status: todo
depends_on: []
version: beta
---

## Goal

Let players check their route without losing the choice in front of them.

## Requirements

Add a map icon to the in-run GUI at stations, fight rewards, events, shops, rest stops and other non-fight screens where a route exists. Let the player return to the same screen. Respect travel restrictions and keep the shortcut unavailable during combat.

## Done when

In the browser, open and close the map from each supported screen. Capture a pending choice and its map view. Test that repeated visits preserve offers, selections, resources and seeded outcomes and cannot bypass a node or pay twice. Run npm test and npm run typecheck.
