---
id: D51
title: When should combat lose a discarded item’s effects?
kind: decision
epic: E3
status: done
depends_on: [D48]
version: beta
---

## Question

D48 allows discards at any time. If you drop an item during a fight, should its effects end immediately or stay until combat ends? For example, dropping Reinforced ribs could reduce your current hull to zero. A reactor bonus can also change the energy available to charging guns. Combat currently calculates these effects at the start.

## Suggested answer

Remove the item from inventory immediately and keep the current fight’s bonuses until resolution. Show the pending loss in the confirmation, apply it before rewards and explain that losing the extra hull can be fatal. This preserves current charge and targeting. Immediate recalculation would make the change visible sooner but needs rules for partially charged modules and reduced capacity. Ordinary cargo should leave immediately in either case.

## Decision

no dont drop items during fights, I meant out of fights.
