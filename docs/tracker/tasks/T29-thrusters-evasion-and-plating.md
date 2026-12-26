---
id: T29
title: Thrusters and evasion
epic: E4
kind: build
status: done
depends_on: [T24, T45, D14]
version: alpha
---

## Goal

Seeded misses.

Size: medium.

## Requirements

- Evasion rolls use the battle's seeded generator, at most 60%.
- Vector jets on sale, with upkeep.

## Done when

- Seeded tests for hits and misses; evasion never above 60%.

## Progress log

- 2026-12-24, `main` (not committed): started.
- 2026-12-24, `main` (not committed): Vector jets (25% evasion, 0.3 upkeep) on sale at ports and shops; seeded misses, capped at 60%. `npm test` (164) and `npm run typecheck` passed. Bought them and fought in headless Chrome with no page errors. A miss on screen was not caught in a screenshot.
- 2026-12-24: Cruise drive and Long-haul drive taken off sale, as you rejected them in the thrusters review. No jump discount is on sale now. `npm test` (192) passed.
