---
id: T120
title: Prevent repeat events on a route
epic: E5
kind: build
status: done
depends_on: []
version: alpha
---

## Goal

Keep seed-based encounters while preventing repeated events on a route until the pool runs out.

## Requirements

Follow the owner's P0 request and the rules in AGENTS.md.

## Done when

Test branching routes, small pools, seed repeatability and the full act.

## Progress log

- 2026-12-25, `main`. Started implementation.
- 2026-12-25, `main`. Seeded draws reserve distinct events across layers. Both new tests failed first, then all 386 tests and typechecking passed. Browser checks follow with T121.
