---
id: T89
title: Use a consumable in a fight
epic: E4
kind: build
status: done
depends_on: [T43, D26]
version: beta
---

## Goal

A second action in a fight, in the beta.

## Requirements

- Carried consumables can be used mid-fight, as [items](../../content/items.md) says.

## Done when

- Tests with fixed seeds.
- Played in a browser.

## Progress log

- 2026-12-25, `main`. Started implementation.
- 2026-12-25, `main`. The T43 controls also cover mid-fight use. Added a fixed-seed replay for using one of two carried charges. Chrome seed 12 used Chaff and Thermite while running, confirming one charge remained and one protected shot was spent. Typecheck and 459 tests passed.
