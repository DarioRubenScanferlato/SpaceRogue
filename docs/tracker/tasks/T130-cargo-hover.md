---
id: T130
title: Show cargo contents on hover
epic: E9
kind: build
status: done
depends_on: [P04]
version: alpha
---

## Goal

Show cargo contents on hover based on P04.

## Requirements

List held goods, supplies, stored modules and items when hovering Cargo. Distinguish items that take no cargo space.

## Done when

Check an empty hold and a mixed load in the browser.

## Progress log

- 2026-12-26, `main`. Started implementation.
- 2026-12-26, `main`. Added a live Cargo breakdown with amounts, packed modules and zero-space items. Chrome checked empty and mixed overloaded holds using temporary fixtures and dismissal. Typecheck and 467 tests passed.
