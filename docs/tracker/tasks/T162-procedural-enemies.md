---
id: T162
title: Generate enemy ships and combat loadouts from the run seed
epic: E4
kind: build
status: todo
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
