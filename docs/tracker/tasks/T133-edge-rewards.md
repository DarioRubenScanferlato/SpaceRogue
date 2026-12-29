---
id: T133
title: Design boss modules that extend the grid
epic: E6
kind: build
status: done
depends_on: [P04]
version: beta
---

## Review brief

The owner confirmed that three special modules replace the inter-act bonus. T181 implements the choice. The starting bonus and final victory stay unchanged.

The Outrigger battery adds two cells, the Keel bunker adds three in a line and the Vane reactor adds three in an L. Rotate before placement and connect along an edge. Packing, moving or selling leaves the cells in place. The [placement guide](../../design/edge-rewards.md) shows full decks, rotation, rejection and reuse. Values remain playtest proposals.

## Goal

Design boss modules that extend the grid based on P04.

## Requirements

Propose three edge-mounted boss rewards, placement and extra grid cells during the run.

## Done when

Document connection, removal, rotation and full-grid examples before implementation.

## Owner note

yes you need to replace current rewards with 3 special modules that extend the grid

## Progress log

- 2026-12-26, `main`. Started implementation.
- 2026-12-26, `main`. Wrote the proposal in [edge-rewards](../../design/edge-rewards.md), with the examples the task asks for and open questions. Text only; nothing built. Needs your review.
- 2026-12-26, `main`. Started implementation.
- 2026-12-26, `main`. Revised permanent edge cells, rotation, support on a full ship and reuse after moving or packing. Proposal only. Typecheck and 513 tests passed. No gameplay or art change.
- 2026-12-27, `main`. Started implementation.
- 2026-12-27, `main`. Verified the current inter-act reward pool in completeAct and dockAfterBoss. Added a self-contained placement example, T180 for scenario shortcuts and T181 for implementation after approval. Typecheck and tests passed. No new module or artwork shipped.
- 2026-12-27, `main`. Started implementation.
- 2026-12-27, `main`. Recorded the owner’s replacement rule, checked D42 and the shared reward port, and added rotated reactor, bunker and invalid corner cases. Design complete, implementation in T181. Tests and typecheck passed. No gameplay or art changed.
