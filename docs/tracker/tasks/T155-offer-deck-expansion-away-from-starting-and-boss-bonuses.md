---
id: T155
title: Offer deck expansion away from starting and boss bonuses
epic: E2
kind: build
status: done
depends_on: [P04, T142]
version: beta
---

## Review brief

Refit at any rest stop instead of repairing or exploring. No scrap cost and no per-act cap. One refit adds one permanent body cell. A ship with one free cell needs two refits or a packed neighbour for a three-cell gun. If the hull has no legal expansion spot, reinforce it for +3 maximum hull instead. Boss modules remain separate.

Approve spending the visit on a refit and the +3 maximum hull fallback? I recommend both to keep the route choice meaningful. Approval covers the design for implementation. No game change yet. [Worked example](../../design/deck-expansion.md)

## Goal

Offer deck expansion away from starting and boss bonuses.

## Requirements

Propose a mid-act way to earn extra cells from P04, with a resource cost and a useful fallback when the body has no room. Keep thin wings clear.

## Done when

Show a worked example and a full deck case, including how this differs from T133 boss modules.

## Owner note

remove the scrap cost and the 2 per act limit

## Progress log

- 2026-12-26, `main`. Started implementation.
- 2026-12-26, `main`. Wrote the proposal in [deck-expansion](../../design/deck-expansion.md), with the examples the task asks for and open questions. Text only; nothing built. Needs your review.
- 2026-12-27, `main`. Started implementation.
- 2026-12-27, `main`. Removed scrap pricing and the per-act limit from the proposal and queue. Updated the worked and full-body cases. Typecheck and tests passed. No gameplay changes.
