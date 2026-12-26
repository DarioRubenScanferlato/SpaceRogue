---
id: T46
title: Escape
epic: E4
kind: build
status: done
depends_on: [T21, T25, D14, D26]
version: beta
---

## Goal

A second action in battle: leave.

Size: large.

## Requirements

- Escape as written in [assumed mechanics](../../content/modules/README.md#assumed-mechanics).

## Done when

- Tests: no rewards and damage kept; not possible before the charge is full.
- Played in a browser.

## Progress log

- 2026-12-24, `main` (not committed): moved to beta, as D26 says.
- 2026-12-25, `main`. Started implementation.
- 2026-12-25, `main`. Sold the approved Escape burner in beta. The charge pauses without power. No boss bypass because the final node has no onward route. Docs, typecheck and 439 tests passed. Chrome seed 13 confirmed early rejection and a successful escape at 26/30 hull with no reward.
