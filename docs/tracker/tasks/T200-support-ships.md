---
id: T200
title: Add small support enemy ships for multi-enemy fights
epic: E4
kind: build
status: todo
depends_on: [T199]
version: beta
---

## Goal

Give multi-enemy fights smaller ships that support a main enemy, so they aren't just two full ships.

## Requirements

- Add smaller support ships that look and feel weaker than a normal enemy: smaller generated hulls, less health and lighter equipment.
- Give them at least two distinct support roles. Suggestions: repairs or shields an ally, launches drones, applies a status effect, or adds light fire.
- Match the faction of the ship they escort (T171). Use the procedural ship generator, with no hand-drawn art.
- Add each as an entry in the enemy wiki for the owner to review.
- Keep the fight's total difficulty at the single-fight level for its place.

## Done when

- Each support role appears in a seeded fight and can be destroyed, with screenshots.
- The sim report shows the fights with support ships stay within the difficulty of their rating.
- `npm test` and `npm run typecheck` pass.
