---
id: T87
title: Vulnerable
epic: E4
kind: build
status: done
depends_on: [D27, D39]
version: beta
---

## Goal

A Vulnerable ship takes more damage.

## Requirements

- 25% more damage taken, on either side. The source sets how long.
- Applying it again adds time; it doesn't get stronger.
- The fight screen shows the effect and how long it has left.

## Done when

- Tests with fixed seeds, including the effect running out.
- Played in a browser.

## Progress log

- 2026-12-26, `main`. Started implementation.
- 2026-12-26, `main`. Vulnerable increases each weapon or drone hit by 25% before shields and plating, rounded independently per D39. Repeated applications add duration. Checked both countdowns in Chrome seed 1 using temporary effect sources, pending T124 for shop stock. Typecheck, build and 467 tests passed, including expiry, shield order, one-point hits and unchanged Overheat. Weak interaction awaits T86.
