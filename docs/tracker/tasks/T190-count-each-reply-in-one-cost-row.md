---
id: T190
title: Count each model reply in one cost row when sessions overlap
epic: E7
kind: build
status: done
depends_on: []
version: beta
---

## Goal

Stop cost totals counting the same usage twice when two agent sessions work at once.

## Requirements

- `npm run cost` gives each row every reply logged inside its time window, whichever session made it. Two rows that overlap therefore both count both sessions, as T187 and T188 T189 did on 2026-12-27.
- Each reply should count in one row only, the row for the work that session was doing.
- Figures for rows without local logs stay as they are.

## Done when

- A test with two overlapping rows from two sessions gives each row only its own session's usage.
- The total in `costs.md` equals the total of the replies counted, apart from rounding.
- `npm test` and `npm run typecheck` pass.

## Progress log

- 2026-12-28, `main`. Started implementation.
- 2026-12-28, `main`. Reproduced double counting first. Added per-session tags for Claude and Codex, one matching interval per reply, backward compatibility for historic rows and updated shared instructions. Legacy overlap ownership cannot be reconstructed without tags. Verified session CLI, ledger against local logs (token totals equal, dollar difference under a cent), typecheck and 614 tests. No game UI change.
