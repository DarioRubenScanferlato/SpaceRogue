---
id: T168
title: Vary generated hull profiles and add isolated wing weapon bays
epic: E8
kind: build
status: done
depends_on: [T142, T147]
version: beta
---

## Goal

Use more of the supplied spaceship generator's silhouette variety. Most offers currently have an almond-shaped body.

## Requirements

- Generate recognizably different profiles from the seed, including broad fighters. Preserve thin wings and fit the grid to usable structure.
- Give some fighters two isolated weapon-only areas of two or three cells each, one per substantial wing. Leave clear gaps between them and the main deck.
- Preserve valid starting equipment, placement, rotation, shopping, expansion and the same ship across screens.

## Done when

Check a seeded sample for variety, reproducibility and fit. Test weapon placement in each wing and rejection of other modules and gap crossings. Share in-game screenshots.

## Progress log

- 2026-12-26, `main`. Started implementation.
- 2026-12-26, `main`. Restored nine distinct profiles. Across 12,000 seeded offers, 279 had paired two-cell mounts and 241 had paired three-cell mounts. Verified fit and expansion in the sample. In Chrome moved the beam between wings, bought a laser, checked inspection and entered combat. [Profiles](../../design/pictures/t168-profiles.png), [shop](../../design/pictures/t168-bays.png), [battle](../../design/pictures/t168-battle.png). Typecheck, build and 513 tests passed including gap, rotation and auto-install checks. Isolated the transition fixture from credit and fuel modifiers. No full manual run.
