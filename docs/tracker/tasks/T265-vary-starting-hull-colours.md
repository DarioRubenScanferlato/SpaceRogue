---
id: T265
title: Vary starting hull colours
epic: E8
kind: build
status: done
depends_on: []
version: beta
---

## Review brief

**Accepting this keeps four starting finishes: grey, white, beige and dark grey.** It is on `main`, uncommitted.

- Each ship's finish comes from its own hull seed and stays the same on selection, port, ship panel and combat.
- The change is cosmetic. No gameplay roll moves, so a seed offers the same ships as before.
- The first station still colours the new hardware and a stripe, and the second paints the whole ship.

Worth knowing:

- Three offers can share a finish, since each ship draws its own.
- Installed modules already wear the ship's final colours on any primer, so a beige hull can carry pink modules. That is how T258 works; say if stock modules should be grey until the first station.
- Dark grey is the quietest against space. It reads in combat, but check it on your screen.
- The paint-stage pictures use a staged copy of the game that adds the two station rewards directly. Not checked: touch and other window sizes.

**Question:** are the four colours right? I suggest keeping them.

![Selection on seeds 16 and 17, showing all four finishes](../../design/pictures/t265-select.png)
![Grey, white, beige and dark grey at the port: at the start, after one station and after two](../../design/pictures/t265-paint-stages.png)
![The same ships in combat: at the start and after two stations](../../design/pictures/t265-combat.png)

## Goal

Give starting ships a wider range of neutral primer colours while preserving the colour progression earned at stations.

## Requirements

- Keep the current grey and add white, beige and dark grey to the seeded starting hull palette.
- Use the same primer for a given ship across selection, port, ship panel and combat. Keep shading, deck markings and installed modules legible on all four finishes.
- Preserve the first station reward’s coloured hardware and stripe and the second reward’s full paint scheme. Keep the colour change cosmetic.

## Done when

- Fixed-seed checks demonstrate all four finishes and repeatable offers without changing gameplay rolls.
- In the beta browser build, follow a starter through selection, port, combat and both paint stages. Include in-game screenshots of each starting colour and the reward progression with reproducible seeds.
- Run `npm test` and `npm run typecheck`.

## Progress log
- 2026-12-30, `main`. Claimed. The finish comes from the ship's own seed in the drawing code, so no gameplay roll changes.
- 2026-12-30, `main`. Added white, beige and dark grey primer beside grey, drawn from the hull seed. npm test (823) and typecheck pass. Muted Chrome: selection, port, ship panel and combat for all four at zero, one and two station rewards (later two staged in a scratchpad copy). Not checked: touch, other window sizes.
