---
id: T119
title: Telegraph enemy attacks and openings
epic: E4
kind: build
status: done
depends_on: []
version: alpha
---

## Goal

Give enemies distinct attack rhythms, readable countdowns and windows to shift power between offence and defence.

## Requirements

Follow the owner's P0 request and the rules in AGENTS.md.

## Done when

Test fixed-step timing and show attack intent in a browser. Keep allocation as the only combat action.

## Progress log

- 2026-12-25, `main`. Started implementation.
- 2026-12-25, `main`. Added countdowns, paired pulses and drain, piercing artillery, accelerating guns and openings. Chrome seed 1 checked the warning and core window. All 392 tests, typecheck and level targets passed. With jets and a Deflector, powering jets for the last second cut average Lancer damage from 9.0 to 6.9 and Bastion damage from 6.0 to 3.6. Other patterns checked by simulation.
