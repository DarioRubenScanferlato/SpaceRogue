---
id: T32
title: Drone units and drone ports
epic: E4
kind: build
status: done
depends_on: [T31, D16, P02]
version: beta
---

## Goal

Drones in battle.

## Requirements

- Drone units as a resource.
- Drone ports launch and act. In the alpha a drone can't be targeted (D16).

## Done when

- Tests for launching with exactly one unit and with none.

## Open questions for the beta

Nothing is built. You moved drones to the beta; these are still open for then:

1. **Which drone ports are in the alpha?** You haven't reviewed any of [the drone ports](../../content/modules/drone-ports.md). Suggested: Strike, Guard and Repair.
2. **Do drone units take cargo space, and what do they cost?** Suggested: one cargo space each, like ammo, sold at shops for about 6 credits.
3. **Which drones are used up, and which are kept?** In the alpha nothing can hit a drone, so nothing can blow one up. Suggested: every launch in a fight costs a unit, and kept drones come with targeting in the beta.
4. **How much energy does charging a launch cost?** The proposals give upkeep only. Suggested: 4 energy, on top of the upkeep.

## Owner note

drone units are more valuable than ammo, so maybe 3 cargo space each. Each drone launch expends one drone, which is not replenished once the drone is launched. For other questions, you can go with suggested.

## Progress log

- 2026-12-25, `main` (not committed): started.
- 2026-12-25, `main` (not committed): blocked before building. No drone port has a verdict, and unit cost, cargo, consumable or kept, and launch energy are not settled.
- 2026-12-25, `main` (not committed): moved to the beta, from your note.
- 2026-12-25, `main`. Started implementation.
- 2026-12-25, `main`. Added the opt-in ?beta shop, drone units, three approved ports and their timers, upkeep and cargo handling. Charge uses the upkeep rate until four energy is spent. Typecheck and 436 tests passed, including zero and last unit, guard, repairs, power loss, ammo space and carrying unused units onward. Chrome seeds 6, 21 and 49 bought and launched all three ports. Targeting and event sources remain outside this task.
