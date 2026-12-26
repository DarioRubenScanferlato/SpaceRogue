---
id: T99
title: Make energy scarce enough that allocation matters
epic: E4
kind: build
status: done
depends_on: [P02]
version: alpha
---

## Goal

Make energy allocation matter early on every ship. The first tuning pass still leaves surplus energy through most of Act 1 unless the largest ship is packed with modules.

## Requirements

- Keep the starting weapon fully usable on its own.
- With one or two additional powered modules, the player should have to choose what to run at full power during ordinary fights.
- Check starting reserves, generation and demand together. A deficit that appears only after the fight ends changes no decisions.

## Done when

- Compare seeded early and mid-act fights across starting hulls and reactors with typical first-shop purchases. Report when energy runs short and how allocation changes hull lost for each hull.
- Verify the level 1 and 2 [enemy targets](../../content/enemies.md) and check fuel use.
- The owner confirms the trade-off appears without filling the largest grid.

## Owner note

I had a run when I had the ammo generator and I couldn't raise the energy allocation. Also, I should be able to allocate energy to a weapon above the max ractor generation rate, if I have energy stored in the reactor

## Progress log

- 2026-12-25, `main` (not committed): started.
- 2026-12-25, `main` (not committed): energy costs raised in `src/content/modules/`, reactors burn fuel half as fast, proposals in `docs/content/modules/` updated to match. The simulator report now compares three ways of sharing energy. `npm test` 268 passed, typecheck clean, a fight with a bought Deflector screen played in headless Chrome. Not checked: how it feels, and whether whole runs have enough fuel (T51).

- 2026-12-25, `main`. Reopened after the owner found that the first pass still leaves surplus energy through most of Act 1.
- 2026-12-25, `main`. Started implementation.

- 2026-12-25, `main`. Starting weapons reserve 2.5 of 3 per second. Chrome seed 3 verified buying Vector jets and reallocating power before combat. All 390 tests, typecheck and sim passed. Starting weapons cost 2.0 to 3.3 fuel per ordinary fight on average. Owner playtest pending.
- 2026-12-25, `main`. Started implementation.

- 2026-12-25, `main`. Fixed workshop allocations and allowed requests above generation while stored power lasts. Reduced starter reserves and added full demand to the simulator. Verified the Ammo fabricator off, full, limited and reduced in Chrome on seed 44. All level 1 and 2 targets passed. Starter-only fights averaged 2.0 to 3.4 fuel by enemy. Typecheck and 398 tests passed. Awaiting owner playtest.

## For you to check

Buy Vector jets and set the jets and starting weapon to full power. Watch the reserve fall and the weapon charge more slowly after “Power limited” appears. Try powering the jets only in the last second before an enemy shot. Does the choice feel worthwhile on a small ship?

Against the Scrap skiff on seed 1, all 78 starting combinations that fit Vector jets ran dry after 2 seconds with the Lean burner, 4 with the Fission core or 6 with the Surge core. The weapon alone is sustainable.

With jets and a Deflector fitted, the simulator compared 40 seeds per compatible loadout. These are average hull losses. Timed jets get priority in the last second before a shot.

| Hull | Static wisp, full demand | Static wisp, timed jets | Lancer, full demand | Lancer, timed jets |
| --- | --- | --- | --- | --- |
| Bulwark | 3.1 | 1.3 | 8.1 | 6.8 |
| Pathfinder | 3.1 | 1.5 | 8.4 | 6.9 |
| Hauler | 3.1 | 1.5 | 8.4 | 6.9 |
