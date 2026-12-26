---
id: T69
title: Draw the enemy ship in battle
epic: E3
kind: build
status: done
depends_on: [T25]
version: alpha
---

## Goal

The battle screen shows the enemy's ship, as it shows yours.

## Done when

- The Scrap skiff is drawn facing your ship, and shots travel between the two ships.
- Played in a browser.

## Progress log

- 2026-12-24, `main` (not committed): started.
- 2026-12-24, `main` (not committed): done. The skiff's picture is in `src/content/enemies.ts`, my own shape. `npm test` (139) and `npm run typecheck` passed, and a fight was seen in headless Chrome.
