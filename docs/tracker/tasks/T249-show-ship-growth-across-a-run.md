---
id: T249
title: Show ship growth across a run
epic: E8
kind: build
status: done
depends_on: []
version: beta
priority: high
---

## Review brief

**Should the equipment you fit determine the silhouette?** [Open the ship lab](http://localhost:5180/#/wiki/docs/content/ships.md) and scroll to From starter to flagship. Change Seed, Hull, Bridge or Paint to compare four views of one hull at the same scale.

I recommend keeping the cockpit and central hull recognisable. Start in grey primer with a single engine. Let the first jet purchase earn the paired exhausts and colour. Later, twin weapons and extended barrels give the gunship a long reach. Bracing and shield banks give the escort broad curved shoulders. Selling a part would remove its visible mount.

A cheaper alternative is to award stripes and a fresh paint job after each station. That preserves the original silhouette but tells you little about the loadout. Reserve paint for milestones and let equipment carry the larger change.

Acceptance covers the visual study only. These illustrations use the existing renderer with staged equipment. The wing, drive and markings are fixed per stage. Deck fit, actual run progression, animation and combat readability remain untested.

![Seed 2 · Twin boom progression](../../design/pictures/t249-boom.png)
![Seed 3 · Barge box with two possible endings](../../design/pictures/t249-barge.png)

## Goal

Research how the player can start with a plain, unimpressive spaceship and finish with a fully equipped, formidable version of it.

## Requirements

- Compare visual progression ideas with concrete examples of upgrades across a run.
- Provide screenshots, integrate with the parametric documentation interface proposed in T248, or both. Keep experiments outside the live game.

## Done when

- The owner can compare the same ship at the start and end, see how upgrades drive the transformation and review a recommendation.
- Verify any interactive examples and run tests and typecheck.

## Progress log

- 2026-12-29, `main`. Compare a stripped starter with two equipment paths in the tracker ship lab.
- 2026-12-29, `main`. Added a four-view progression study to the ship lab. Verified seed changes, hull selection and reset in Chrome. Typecheck and 681 tests passed. No live changes. Owner to choose equipment-driven or milestone visuals before testing fit.
