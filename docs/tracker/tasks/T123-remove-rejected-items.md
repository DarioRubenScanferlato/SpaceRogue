---
id: T123
title: Remove rejected items from the playable pool
epic: E5
kind: build
status: done
depends_on: []
version: alpha
---

## Goal

Honor the owner's content reviews. Lean injectors was rejected while it was still in the active item pool.

## Requirements

- Remove rejected items from all playable sources while keeping proposals and owner verdicts available in the wiki.
- Guard against reintroducing a rejected item.

## Done when

- Check the active pool against the reviews and play through a port in Chrome.

## Progress log

- 2026-12-25, `main`. Started implementation.
- 2026-12-25, `main`. Removed Lean injectors from the shared playable pool. Preserved the rejected proposal and wiki art. Regression test failed first, then 413 tests and typecheck passed. Chrome seed 2 checked the initial shop, a reroll and leaving.
- 2026-12-25, `main`. Reopened after the owner also rejected Ram scoop.
- 2026-12-25, `main`. Started implementation.
- 2026-12-25, `main`. Removed Ram scoop and its unused jump effect. Verified the regression test failed before removal. Checked the first port, reroll and map in Chrome seed 2. Typecheck and 413 tests passed.
