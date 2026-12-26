---
id: T133
title: Design boss modules that extend the grid
epic: E6
kind: build
status: in_review
depends_on: [P04]
version: beta
---

## Review brief

The first placement adds permanent cells to the main deck. Moving, selling or packing the module frees those cells. On a full ship, a new support extends the edge. For example, rotate the battery to add a vertical pair at the bow.

## Goal

Design boss modules that extend the grid based on P04.

## Requirements

Propose three edge-mounted boss rewards, placement and extra grid cells during the run.

## Done when

Document connection, removal, rotation and full-grid examples before implementation.

## Owner note

You gain the cells permanently after attaching the module. You can remove the module and use the cells for something else. The added cells can't be moved, and they're permanent. So the boss reward is basically a module, plut the bonus of having the new grid cells for later use. You can also move the received boss module after it's placed, but the cells will remain in the same place.

## Needs from you

The new cells now stay permanently where the module first attaches. Do you approve the proposed choice of an Outrigger battery (two cells, four damage per five seconds), Keel bunker (three cells, 40 cargo and four hull) or Vane reactor (three cells in an L, two energy per second)? I suggest testing those three after a boss with edge support for full decks. [Review placement examples](../../design/edge-rewards.md).

## Progress log

- 2026-12-26, `main`. Started implementation.
- 2026-12-26, `main`. Wrote the proposal in [edge-rewards](../../design/edge-rewards.md), with the examples the task asks for and open questions. Text only; nothing built. Needs your review.
- 2026-12-26, `main`. Started implementation.
- 2026-12-26, `main`. Revised permanent edge cells, rotation, support on a full ship and reuse after moving or packing. Proposal only. Typecheck and 513 tests passed. No gameplay or art change.
