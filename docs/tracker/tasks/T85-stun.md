---
id: T85
title: Stun
epic: E4
kind: build
status: done
depends_on: [D27, D39]
version: beta
---

## Goal

A Stunned module stops for a short time.

## Requirements

- The module stops, on either side.
- It hits a random module, all of them or a named one, as its source says. The source sets how long.
- Applying it again adds time.
- The fight screen shows the effect and how long it has left.

## Done when

- Tests with fixed seeds, including the effect running out.
- Played in a browser.

## Progress log

- 2026-12-26, `main`. Started implementation.
- 2026-12-26, `main`. Stun stops a module on either side: it keeps its charge, draws nothing, and its shield or drone does nothing. Random, all or named targets; repeat hits add time; the fight screen shows the time left. Typecheck and tests passed. Checked both sides in Chrome seed 1 with temporary stun sources, since removed. No module applies Stun until T124 (Arc net). Not checked in the browser: stunned shields and drones (unit tests cover shields).
