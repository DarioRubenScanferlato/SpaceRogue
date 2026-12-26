---
id: T152
title: Pan a larger map from the bottom upward
epic: E1
kind: build
status: done
depends_on: [T129]
version: beta
---

## Goal

Pan a larger map from the bottom upward.

## Requirements

Start the player at the bottom of a graph taller than the viewport. Support panning, bounded movement and returning to the current node. Keep route previews and travel costs readable.

## Done when

Play from bottom to top. Verify dragging never buys travel, distant nodes are reachable by panning and the camera returns correctly after encounters.

## Progress log

- 2026-12-26, `main`. Started implementation.
- 2026-12-26, `main`. Added bounded drag and wheel panning, recentering and guarded click release. [Map screenshots](../../design/run-start.md). Chrome seed 2 dragged from a live node, panned to the boss, recentered and entered battle. Seed 12 shop-only fixture played 12 jumps into boss combat. Typecheck and 484 tests passed. Wheel and touch hardware not tested.
