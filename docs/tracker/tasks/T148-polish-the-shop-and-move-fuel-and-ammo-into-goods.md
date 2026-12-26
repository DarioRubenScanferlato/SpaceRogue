---
id: T148
title: Polish the shop and move fuel and ammo into goods
epic: E9
kind: build
status: done
depends_on: [T146]
version: beta
---

## Goal

Polish the shop and move fuel and ammo into goods.

## Requirements

Group fuel and ammo with trade goods. Improve hierarchy, spacing, quantities, prices and cargo feedback. Keep stock and transactions consistent at every port.

## Done when

Play through purchasing both supplies, full cargo, insufficient funds, trading and switching tabs. Compare screenshots.

## Progress log

- 2026-12-26, `main`. Started implementation.
- 2026-12-26, `main`. Grouped resupply in beta Goods with shared capacity and per-order feedback. [Comparison](../../design/run-start.md). Chrome beta seed 21 bought fuel and ammo, bought and sold ore, filled cargo, switched tabs, dumped fuel and checked a credit shortfall. Typecheck and 478 tests passed. Later-act stores share this scene and were not separately visited.
