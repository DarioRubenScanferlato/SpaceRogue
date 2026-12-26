---
id: T41
title: Shop nodes and trade goods
epic: E5
kind: build
status: done
depends_on: [T08, D03]
version: alpha
---

## Goal

Shops on the map, and cargo to sell there.

## Requirements

- As D03 says.

## Done when

- Tests for selling and a full cargo bay.
- Played in a browser.

## Progress log

- 2026-12-24, `main` (not committed): shop nodes open a shop, with ore, scrap and a data core to trade. Prices and sizes are in `src/content/tradeGoods.ts`, my first guesses. `npm test` and `npm run typecheck` passed. Reached a shop in headless Chrome, bought and sold ore, and left. D21 asks whether the single price per shop is right.
