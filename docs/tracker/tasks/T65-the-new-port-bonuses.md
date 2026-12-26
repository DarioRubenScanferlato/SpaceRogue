---
id: T65
title: The new port bonuses
epic: E2
kind: build
status: done
depends_on: [T41, T63, D18, D30]
version: alpha
---

## Goal

The port can offer every bonus you listed.

## Requirements

- As D18 says.

## Done when

- Tests for each bonus.
- Played in a browser.

## For you to check

Your D18 answer left these open, so I picked. Say what to change.

1. A blueprint names one module, drawn from everything a port sells, and builds it once.
2. It takes 4 Scrap a grid cell, so 4 to 24.
3. A new cell has to touch the ship, and the grid stops at 8 wide and 5 tall.
4. The bounty can name any of the seven enemies, and lasts until you beat that one.

## Progress log

- 2026-12-24, `main` (not committed): started.
- 2026-12-24, `main` (not committed): all five new bonuses are in, with tests for each. `npm test` (192) and typecheck passed. Took the grid extension, blueprint and bounty in headless Chrome with no page errors. Not tried on screen: building a blueprint and being paid a bounty; tests cover both.
