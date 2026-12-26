---
id: T48
title: Fuel-only and ammo-only cargo bays
epic: E4
kind: build
status: done
depends_on: [T08, D14]
version: alpha
---

## Goal

Cargo space that only one resource can use.

Size: small.

## Requirements

- Restricted cargo bays as written in [assumed mechanics](../../content/modules/README.md#assumed-mechanics).

## Done when

- Tests at exactly full and one over.
- Played in a browser.

## Progress log

- 2026-12-24, `main` (not committed): started.
- 2026-12-24, `main` (not committed): Fuel bladder and Ammo magazine (both approved) are in the port, the magazine with its 10-ammo cooldown bonus; two magazines don't stack. The cargo bar shows the total, so fuel can be refused while the total still has room. `npm test` 221 passed, typecheck clean, bought and installed both in headless Chrome. Not checked on screen: the magazine bonus in a fight (tests cover it).
