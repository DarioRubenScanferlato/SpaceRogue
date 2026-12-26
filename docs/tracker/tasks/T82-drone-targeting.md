---
id: T82
title: Drones can be targeted
epic: E4
kind: build
status: done
depends_on: [T32, D40, D50]
version: beta
---

## Goal

From the combat rules: a drone can be destroyed, and its port can launch another.

## Requirements

- Targeting as the owner describes it in [combat](../../design/combat.md). Ask how the player picks a target, which would be a new control.

## Done when

- Tests with fixed seeds.
- Played in a browser.

## Owner note

Use suggestion b. The hull can be 2 for now, but some bonus can influence their tankiness

## Evidence

Click the weapon or its name, then click the drone or hull. Killing a drone resets the target to hull. The second launch consumes the final unit. The screenshots use a staged Act 2 encounter with the starter ship. D50 limits this pilot to one faction until it can be compared against Act 2 fleets.

![Targeting a live drone](../../design/pictures/t82-aim.png)
![Second launch with the beam back on hull](../../design/pictures/t82-again.png)

## Progress log

- 2026-12-26, `main`. Started implementation.
- 2026-12-26, `main`. Not built. D40 is answered, but the current content leaves little to build: no enemy has drones, so there is nothing for your guns to target, and no anti-drone weapon exists.
- 2026-12-26, `main`. Wait for an approved enemy drone variant and implement both sides together. Base drone hull is two.
- 2026-12-26, `main`. Started implementation.
- 2026-12-26, `main`. Implemented individual gun targeting, enemy drone priorities, fixed-seed ties and replacement launches. The Act 2 Corsair support frigate uses the approved D50 loadout. Chrome verified aiming, no spillover, return to hull and the second launch. Player drone losses were checked in tests. Typecheck, build and 520 tests passed. No Act 2 fleet study or full manual run. Keep the pilot limited to one faction.
