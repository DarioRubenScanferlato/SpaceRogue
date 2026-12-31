---
id: T300
title: Keep module rows from overlapping on a crowded ship
epic: E9
kind: build
status: todo
depends_on: [T275]
priority: low
version: beta
---

## Goal

A fight stays readable when the ship has many powered modules.

## Requirements

- Found while checking T275, and present before it: with eight powered modules the rows are 31 px apart, and each charge bar covers the next module's name.
- Keep every row's name, charge, setting and countdown readable. No change to combat rules.

## Done when

- In the browser, a fight with one, five and eight powered modules has no overlapping text or bars. Include screenshots.
- Run `npm test` and `npm run typecheck`.
