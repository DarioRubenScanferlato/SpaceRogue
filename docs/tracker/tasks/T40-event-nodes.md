---
id: T40
title: Event nodes
epic: E5
kind: build
status: done
depends_on: [T24, D04]
version: alpha
---

## Goal

Choices with seeded outcomes.

## Requirements

- Unaffordable choices are shown but can't be picked.
- Outcomes can start a battle.

## Done when

- Tests for each outcome with fixed seeds.
- Played in a browser.

## Progress log

- 2026-12-24, `main` (not committed): started.
- 2026-12-24, `main` (not committed): the four approved events, with their odds shown, choices you can't pay for greyed with the reason, seeded outcomes and the freighter's fight. Each outcome is tested. `npm test` (213) and typecheck passed; played all four and the trap in headless Chrome. My picks are noted in T79.
