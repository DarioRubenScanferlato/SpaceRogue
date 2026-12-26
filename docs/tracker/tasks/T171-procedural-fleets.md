---
id: T171
title: Expand procedural enemy generation beyond the Scrap skiff pilot
epic: E4
kind: build
status: in_review
depends_on: [T162, D43, D37]
version: beta
---

## Review brief

Revised after your art feedback. Enemies now use the player ship pixel grid, material palettes, lighting and panel detail. Each family has its own hull and wing choices. Do the two sides now look like they belong in the same game? The screenshots below show the revised art. This pass leaves fight balance unchanged.

Nine existing enemy types now generate across five families. Light ships have less hull and attack sooner. Heavy ships trade sustained reactor power for hull. A split volley can be stopped more easily by plating. Scanning reveals the class before travel. Bosses, the Wooden frigate, station guards and event fights keep their previous behavior.

Can you recognize related ships across encounters, and do the classes change how you allocate power? I recommend keeping this pass for playtesting and tuning later acts in T81. Ordinary Act 1 wins barely changed, but the Pyre carrier went from 45.6% to 42.2% player wins. The current comparison uses unupgraded ships throughout.

![Light Scrap skiff with two barrels](../../design/pictures/t171-scrap-skiffLight.png)

![Heavy Scrap skiff with a single gun](../../design/pictures/t171-scrap-skiffHeavy.png)

![Heavy Pyre carrier with its half-hull warning](../../design/pictures/t171-pyre-carrier.png)

![Act 2 Corsair support frigate after launch](../../design/pictures/t171-launch.png)

![Arc family Bastion picket](../../design/pictures/t171-bastion-picket.png)

![Lancer interceptor](../../design/pictures/t171-lancer-interceptor.png)

![Sensor preview of the heavy skiff and light moth](../../design/pictures/t171-scans.png)

## Goal

Generate recognizable families of opponents with different hulls and tactics across beta encounters.

## Requirements

- Use the existing approved families and equipment. Give related ships shared colors and geometry, with seeded variations in silhouette, class, weapon patterns, reactor and defenses.
- Keep the map, scanner, battle and simulator in agreement. Preserve scripted bosses, elite cues and the Act 2 drone pilot restriction.
- Compare generated opponents with their originals on matched fleets. Leave final rating assignment to T68.

## Done when

Check determinism, varied silhouettes, legal loadouts and working attack cycles. Report win rates and hull losses by rating. Show in-game examples and note any limits.

## Matched battles

Run `npm run sim -- --fleets`. All three ship offers from seeds 1–30 fight each eligible type twice with identical starting supplies, default power and combat seed. The original uses the catalogue base. All 3,060 battles finished within 600 simulated seconds. Values show player wins and average hull lost including defeats.

| Act | Current rating | Pairs | Original wins | Generated wins | Original loss | Generated loss |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 1 | 360 | 100% | 100% | 4.02 | 4.22 |
| 1 | 2 | 270 | 99.6% | 99.3% | 9.48 | 9.46 |
| 1 | 3 | 90 | 45.6% | 42.2% | 21.28 | 21.64 |
| 2 | 2 | 360 | 87.2% | 85.6% | 14.24 | 14.03 |
| 2 | 3 | 90 | 17.8% | 14.4% | 23.64 | 23.74 |
| 3 | 2 | 270 | 89.6% | 91.9% | 14.60 | 13.84 |
| 3 | 3 | 90 | 1.1% | 6.7% | 24.30 | 24.09 |

Rating 3 covers the Pyre carrier alone. These starter ships lack the upgrades and damage a real fleet would bring into later acts. T81 owns tuning and T68 owns final ratings. The browser checks staged travel to seeded encounters with a common starter and supplied the scan effect separately.

## Owner note

Bring enemy colors and visual style closer to the player’s pixel art ships. The generators can differ.

## Progress log

- 2026-12-26, `main`. Started implementation.
- 2026-12-26, `main`. Implemented the seeded generator, battle art, sensor labels and paired simulator. Checked all nine types in Chrome and watched a drone launch. Regenerated docs, passed typecheck, 524 tests and the production build with the existing bundle warning. Full later-act journeys and owner recognition review remain unchecked.
- 2026-12-26, `main`. Started implementation.
- 2026-12-26, `main`. Reworked the nine procedural enemy types with the player hull renderer and faction-specific profiles. Replayed all nine in Chrome, including the support drone launch, and replaced the review screenshots. Typecheck, 524 tests and build passed with the existing chunk warning. The owner still needs to judge the revised look. Fixed enemies were outside this pass.
