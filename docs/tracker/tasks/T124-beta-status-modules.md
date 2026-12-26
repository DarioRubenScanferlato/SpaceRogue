---
id: T124
title: Sell the approved beta status modules
epic: E4
kind: build
status: done
depends_on: [T83, T84, T85, T86, T87]
version: beta
---

## Goal

Make the five status effects accessible in a beta run. T95 kept these modules out of alpha.

## Requirements

- Use the approved Tar launcher, Arc net, Leech beam, Painter laser, Damper screen and Opportunist targeter. Recheck reviews before building.
- Shorten Weak on the Damper screen per its owner comment.
- Describe targeting, strength, duration and synergy in the shop. Keep alpha stock unchanged.

## Done when

- Test each source, including the targeter bonus with multiple effects, and play a seeded beta purchase and battle in Chrome.

## Progress log

- 2026-12-26, `main`. Started implementation.
- 2026-12-26, `main`. Beta shops sell the Arc net, Painter laser, Damper screen (2 s Weak) and Opportunist targeter beside the Tar launcher and Leech beam; alpha stock is unchanged. Module notes give strength, duration and synergy, and the targeter has a new drawing. Typecheck and 500 tests passed. Chrome seed 15: bought the Arc net and saw Stun on the enemy gun. Not played in the browser: the other three modules (unit tests cover them). Their balance is untested.
