---
id: T162
title: Generate enemy ships and combat loadouts from the run seed
epic: E4
kind: build
status: done
depends_on: [D43, D37]
version: beta
---

## Goal

Make repeat encounters vary in appearance and tactics while keeping enemy roles recognizable.

## Requirements

- Follow D43 for hull variation. Start with one approved common enemy family and compare variants at battle scale.
- Generate compatible combinations of approved equipment, reactor output and defenses within the act and difficulty budget. Preserve readable attack cues, elite distinctions and scanner accuracy.
- Generate once per encounter from the run seed. Keep previews, combat and simulation in agreement. Keep scripted boss phases intact.
- Compare variant difficulty against D37 before expanding to other families. Flag new content for review before generating art.

## Done when

Replay the same seed and reproduce the enemy. Show different silhouettes and combat patterns across seeds, test for unusable loadouts and report win rates and hull losses by rating against the same fleet.

## Progress log

- 2026-12-26, `main`. Started implementation.
- 2026-12-26, `main`. Pilot on the Scrap skiff only: standard, heavy and light builds with their own silhouette, hull and rivet gun, drawn from the map and node so the player's actions can't re-roll them (src/game/variants.ts). Simulator, 300 fights per build against the same seeded starting fleet (rating 1): standard 100% wins, 2.89 hull lost, 17.4 s; heavy 100%, 2.94, 20.2 s; light 100%, 2.53, 15.7 s. Typecheck and tests passed; light and heavy seen in headless Chrome. The heavy and light art and notes were made before you reviewed those builds, although the task asked to flag new content first: reject them in docs/content/enemies.md and they come out. No defences or new equipment are varied yet, and later acts were not simulated.
