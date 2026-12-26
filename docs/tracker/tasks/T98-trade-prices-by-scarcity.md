---
id: T98
title: Shops sell for less than they charge, by scarcity
epic: E5
kind: build
status: done
depends_on: [T41, D21]
version: alpha
---

## Goal

As you decided in D21: a shop's selling price is lower than its buying price, so the only profit is in buying at one shop and selling at another that is short of the good.

## Requirements

- At each shop, what it pays for a unit is lower than what it charges.
- How scarce a good is at a shop sets both prices.
- A shop that is short of a good pays more than a well-stocked shop charges.

## Done when

- Tests: buying and selling at one shop loses money, and buying where a good is plentiful and selling where it is scarce makes money.
- Played in a browser.

## For you to check

Each shop now says "Plenty here", "Normal supply" or "Short here" for each good, with a buy and a sell price. My first numbers (buy / sell):

| Good | Plenty | Normal | Short |
| --- | --- | --- | --- |
| Ore | 2 / 1 | 4 / 3 | 7 / 6 |
| Scrap | 2 / 1 | 3 / 2 | 5 / 4 |
| Data core | 14 / 10 | 22 / 17 | 32 / 27 |

I read "prices change based on scarcity" as: each shop's supply sets its prices, and your own trading doesn't move them. If prices should also move as you buy and sell, say so.

You can't know a shop's supply before you reach it. Should the map or the Sensor mast show it?

## Owner note

Instead of the texts "Plenty here" etc.. just show 1, 2, or 3 dollar signs based on the relative cost 
Your trading does move prices

## Progress log

- 2026-12-25, `main` (not committed): started.
- 2026-12-25, `main` (not committed): prices by supply in `src/content/tradeGoods.ts`, drawn for each shop with the run's seed. Failing tests first. `npm test` 272 passed, typecheck clean, bought and sold in headless Chrome. Not checked: whether trading pays enough to steer a route.
