---
id: T138
title: Rate and compare wiki entries
epic: E7
kind: build
status: done
depends_on: []
version: alpha
---

## Goal

Rate and compare wiki entries.

## Requirements

Give the owner an optional rating independent of review and comments, editable in the wiki and approval list. Support finding unrated entries and sorting low scores first.

## Done when

Verify saving, clearing, sorting, preservation of feedback and safe handling of concurrent edits.

## Progress log

- 2026-12-26, `main`. Started implementation.
- 2026-12-26, `main`. Added independent 1–5 quality controls, clear, low/unrated filters, ordering and rated counts. Recorded the owner-only artwork gate and review workflow. Typecheck and 470 tests passed. Chrome checked ratings, sorting, filtering, clearing and a concurrent edit retry on an isolated copy. No live scores or approvals submitted.
- 2026-12-30, T261. Rejection now sets quality to 1. Other verdicts leave quality editable.
