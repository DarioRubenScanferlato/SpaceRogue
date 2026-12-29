---
id: T234
title: Rebalance rest stops
epic: E5
kind: build
status: done
depends_on: [T230]
version: beta
---

## Goal

Compare resting with exploring. Test raising recovery from 30% to 40% of maximum hull and keep exploration competitive.

## Requirements

Use the beta rules and fixed seeds. Preserve the owner’s decisions and document any tuning assumptions.

## Done when

Document resource and survival effects and test repair caps and exploration outcomes. Run `npm test` and `npm run typecheck`.

## Progress log

- 2026-12-29, `main`. Comparing rest policies at both repair rates on matched beta starts.
- 2026-12-29, `main`. Ran 15,000 matched attempts and documented supplies, actual repairs and survival in recovery-study.md. Exploring at 80% or above won 720 vs 719 at the D02 rate. Testing 40% yielded 760 wins when healing all damage. Kept D02 live. Typecheck and 646 tests passed including caps, ammo, credits and pilot accounting. No human trial or UI change.
