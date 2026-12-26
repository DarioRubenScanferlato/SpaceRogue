---
id: T111
title: Expand the starting ship and weapon pools
epic: E2
kind: build
status: done
depends_on: [T108, D35]
version: alpha
---

## Goal

Give Act 1 more opening strategies, including Overheat.

## Requirements

- Propose additional hulls and starting weapons for owner review. Include a weapon that applies Overheat. Try 1 direct damage and 2 stacks per shot as a starting point.
- Add approved options to the seeded pools. Keep three offers, random loadouts and automatic placement.

## Done when

- Both pools grow. Fixed seeds show each addition, including the Overheat weapon, and reproduce the same offers.
- Every starting combination fits and can power its weapon. Check Act 1 balance with the simulator, regenerate catalogues and play a new loadout.

## Progress log

- 2026-12-25, `main`. Started implementation.
- 2026-12-25, `main`. Proposed Kestrel, Manta, Ember needle and Split beam. A temporary simulation checked 225 combinations for fit and tested both weapons on a Pathfinder over 40 seeds per ordinary enemy. Typecheck and 408 tests passed. No changes to the playable pool pending D35. Full simulation, seeded offers, catalogues and browser verification remain.
- 2026-12-26, `main`. T126 removed the duplicate unblock request. The decision dependency controls readiness.
- 2026-12-26, `main`. Started implementation.
- 2026-12-26, `main`. Added Kestrel, Manta, Ember needle and Split beam to seeded three-offer starts. Regenerated catalogues. Typecheck and 463 tests passed including all 225 combinations for fit and full power. Chrome seeds 1 and 8 confirmed both new pairs firing and Overheat. Act 1 simulation (200 seeds × 3 offers) won 1.7% without shopping, 6.3% upgrading and 20.3% avoiding fights. Balance remains provisional.
