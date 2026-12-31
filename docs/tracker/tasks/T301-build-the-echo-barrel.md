---
id: T301
title: Build the Echo barrel
epic: E7
kind: build
status: todo
depends_on: [D63]
version: beta
---

## Goal

The Echo barrel you rated 4 is playable.

## Requirements

- Build [Echo barrel](../../content/modules/weapons.md) as written, with the energy D63 settles: Rare weapon, `##`, 40 credits. It charges, then repeats the last volley another weapon fired, and pays that volley's ammo.
- Recheck its verdict, rating, flags and comments first (T261). Mark it “In game” and run `npm run docs`.
- Add it to the scarce module list.

## Done when

- It is playable in beta, with fixed-seed tests of its effect and limits.
- The simulator runs with it, and the brief reports anything far too strong or too weak.
- The brief has in-game screenshots.
- `npm test` and `npm run typecheck` pass.
