---
id: T135
title: Design multiple hyperjump stations
epic: E6
kind: build
status: done
depends_on: [P04]
version: beta
---

## Goal

Design multiple hyperjump stations based on P04.

## Requirements

Propose exactly three reachable destinations with different challenges, including non-combat access.

## Done when

Show one example map and explain how each exit advances the act.

## Progress log

- 2026-12-26, `main`. Started implementation.
- 2026-12-26, `main`. Proposed [three reachable stations](../../design/hyperjump.md) with an example map, explicit costs, fallback and act transitions. D46 queues the access rules for review before T157. Typecheck and 484 tests passed. Design only.
