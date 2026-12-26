---
id: T64
title: Removed modules go into cargo
epic: E2
kind: build
status: done
depends_on: [T63, D17, D30]
version: alpha
---

## Goal

A removed module is taken apart and carried as cargo.

## Requirements

- It takes the space D17 says.
- It stays that module (D30): it can be installed again at any stop, or sold at a shop.
- With no room it has to be sold or abandoned.

## Done when

- Tests at exactly full cargo and one over.
- Played in a browser.

## Progress log

- 2026-12-24, `main` (not committed): started.
- 2026-12-24, `main` (not committed): a removed module takes 3 cargo a cell, stays that module, and can be installed again, sold at a shop or abandoned (two clicks). A module bought and not yet installed counts the same. Tested at exactly full cargo and one over. `npm test` (184) and typecheck passed; removed and abandoned one in headless Chrome.
