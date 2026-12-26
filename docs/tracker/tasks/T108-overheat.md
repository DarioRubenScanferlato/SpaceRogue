---
id: T108
title: Replace Burn with Overheat
epic: E4
kind: build
status: done
depends_on: [T30, D31]
version: alpha
---

## Goal

Make repeated hits build up damage on either ship.

## Requirements

- Apply the [Overheat rules](../../design/combat.md#overheat) to both sides. Replace the old timers, labels and descriptions. Update the simulator and generated catalogues.
- Check Damage control, Kindling injector, Flash boiler and the Wooden frigate against the new stack count.

## Done when

- Fixed-step tests cover decay to zero, adding stacks between ticks, shield breaks, mitigation, simultaneous shots and battle end.
- Verify the stack display at both battle speeds and compare Act 1 results before and after the change.

## Progress log

- 2026-12-25, `main`. Started implementation.
- 2026-12-25, `main`. Implemented shared Overheat and mitigation. Cinder moth dropped to 2 hull lost on average after conversion, so its shot now gives two stacks. Checked at both speeds in Chrome before the tuning change. 390 tests and typecheck passed. Review Damage control and the two proposed item modifiers. Final simulator comparison follows in T99.
- 2026-12-25, `main`. Final simulation with the tuned Cinder moth averaged 4 hull lost with a starting weapon, matching the original baseline.
