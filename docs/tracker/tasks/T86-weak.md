---
id: T86
title: Weak
epic: E4
kind: build
status: done
depends_on: [D27, D39]
version: beta
---

## Goal

A Weak ship deals less damage.

## Requirements

- 25% less weapon and drone damage, on either side. The source sets how long.
- Applying it again adds time; it doesn't get stronger.
- The fight screen shows the effect and how long it has left.

## Done when

- Tests with fixed seeds, including the effect running out.
- Played in a browser.

## Progress log

- 2026-12-26, `main`. Started implementation.
- 2026-12-26, `main`. Weak cuts weapon and drone hits by 25% on either side, rounded per hit; it cancels Vulnerable, adds time without stacking, and shows its countdown. Typecheck and tests passed. Checked both countdowns in Chrome seed 1 with a temporary source, since removed. No module applies Weak until a shield or weapon that does is added.
