---
id: T63
title: Your new port rules
epic: E2
kind: build
status: done
depends_on: [T08, D01]
version: alpha
---

## Goal

The port follows your answers in D01.

## Requirements

- A module can be upgraded twice.
- Starting modules list at 10.
- A change can leave too little cargo or hull until you leave.

## Done when

- Rules tests cover each.
- Played in a browser.

## Progress log

- 2026-12-24, `main` (not committed): built. `npm test` and `npm run typecheck` passed. Seen in headless Chrome: an upgrade offered and refused for too few credits. A second upgrade and leaving with too much cargo are covered by tests only. To stop a dead end, cargo can be thrown away, and a sale that leaves no hull is refused. The second upgrade gives the same boost as the first, at the same price: my pick.
