---
id: T141
title: Review a content batch across catalogues
epic: E7
kind: build
status: done
depends_on: [T138, T139]
version: alpha
---

## Goal

Review each round of proposals in one place.

## Requirements

Discover batches from the wiki, link each round directly and keep the same rating, approval and comment controls. Keep the underlying catalogue as the only source of truth.

## Done when

Verify filters, ordering and editing across files in a browser without writing live owner feedback.

## Progress log

- 2026-12-26, `main`. Started implementation.
- 2026-12-26, `main`. Added cross-catalogue review batches with counts and links. Chrome rated a weapon and item on a local copy, checked sorting and filtering, retried a conflicting save and restored both files by clearing the scores. No live ratings written. Typecheck and 470 tests passed.
- 2026-12-30, T261. Batch and catalogue cards now share flags, comments, ratings and verdicts with [Content approvals](http://localhost:5180/#/approvals).
