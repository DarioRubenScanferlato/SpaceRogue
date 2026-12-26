---
id: T80
title: A run of three acts
epic: E6
kind: build
status: done
depends_on: [T50, D25, D42]
version: beta
---

## Goal

Beating a boss leads to the next act, and the third boss wins the run.

## Requirements

- Acts as D25 says.
- Ship, cargo and credits carry from act to act. Nothing carries between runs.

## Done when

- Tests with fixed seeds through all three acts.
- Played in a browser.

## Owner note

Ignore the ship change, let's not implement it.

## Progress log

- 2026-12-25, `main`. Started implementation.
- 2026-12-25, `main`. Recorded D25 in the run-start design. D42 asks how to transfer damaged and expanded ships and which boss rewards to offer. Typecheck and tests passed. Three-act code and playthrough await the decision, with later content tracked in T81.
- 2026-12-26, `main`. Started implementation.
- 2026-12-26, `main`. Opt-in beta now plays three twelve-step acts, keeping the ship, damage and supplies, with doubled bonus choices and new shops. D42 keeps the hull. Later acts provisionally rotate existing events, scale enemy hull and increase credit rewards pending T81. Typecheck and 464 tests passed. Chrome seed 12 played 36 jumps, three bosses, both reward ports, final victory and reset with a boosted gun and shop-only route. Normal run balance unverified.
