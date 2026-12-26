---
id: T118
title: Let trades move prices and show relative cost
epic: E9
kind: build
status: done
depends_on: [T98, D33]
version: alpha
---

## Goal

Apply the T98 owner note to trade prices and display $, $$ or $$$ by relative cost.

## Requirements

Follow the owner note on T98 and the [run start rules](../../design/run-start.md).

## Done when

Test repeated buys and sales, the spread and trade between shops. Check the displayed prices after each trade in a browser.

## Progress log

- 2026-12-25, `main`. Started implementation.
- 2026-12-25, `main`. Trades now move one tier per five net units. Quotes show relative cost, next-unit prices and actual bulk totals. A reversed unit retraces the price step to preserve the spread. Chrome seed 252 verified all three tiers, reversing a trade and selling ten ore at a different shop. Typecheck and 412 tests passed.
