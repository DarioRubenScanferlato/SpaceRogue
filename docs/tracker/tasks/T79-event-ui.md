---
id: T79
title: Polish the random event UI
epic: E9
kind: build
status: done
depends_on: [T40]
version: alpha
---

## Goal

Events are pleasant to read and their choices clear.

## Requirements

- Each choice shows what it costs and what it can give.

## Done when

- Played in a browser.

## Picks to check

Made while building the events (T40). Change any of them here.

- Fuel peddler: "Buy" takes as much as you can carry and pay for, up to 15. You don't choose the amount.
- Each event node picks one of the four at random, so an event can come up twice in a run.
- The Ion squall can destroy a ship with 4 hull or less.

## Progress log

- 2026-12-24, `main` (not committed): started.
- 2026-12-24, `main` (not committed): Each choice now shows its price, then each outcome with its odds and what it gives, losses in red and gains in green, built from the event data. `npm test` 226 passed, typecheck clean, all four events seen in headless Chrome. The prose `detail` lines are still used by the docs catalogue.
