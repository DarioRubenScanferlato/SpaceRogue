---
id: T122
title: Check whether fighting pays for the damage it costs
epic: E6
kind: build
status: done
depends_on: [T51, T101, T109, P03]
version: alpha
---

## Goal

Make taking a battle a useful route choice. T51 found few fuel losses and frequent hull losses. The policy that avoided battles also bought different guns, so that comparison alone cannot isolate the cause.

## Requirements

- Compare matched routes with identical shopping and combat policies after the encounter and fuel changes. Report the effect of battle frequency on hull, credits and reaching the boss.
- Use the owner's P03 findings to guide any tuning. Keep the early battle targets in view.

## Done when

- Reproducible whole-run results show the trade-off between taking a battle and avoiding it, including results by starting ship.

## Progress log

- 2026-12-26, `main`. Started implementation.
- 2026-12-26, `main`. Added npm run sim -- --routes and docs/design/route-study.md. In 600 matched pairs, seeking fights raised mean end credits by 8 but reduced boss arrival from 49.7% to 20.2%. P03 suggests testing upgrade value next (T140). No balance changes. Typecheck and tests passed.
