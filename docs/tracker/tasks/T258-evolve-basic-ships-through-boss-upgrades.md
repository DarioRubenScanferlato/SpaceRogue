---
id: T258
title: Evolve basic ships through boss upgrades
epic: E8
kind: build
status: todo
depends_on: [T249, T181, D59]
version: beta
---

## Goal

Start with a modest ship and let the player earn a distinctive silhouette through boss rewards.

## Requirements

Assign implementation to a separate agent at high reasoning effort after D59 approval. Use T249’s study to simplify starter paint and equipment while preserving recognisable hulls and cockpits. Generate colour, wings, thrusters and gun mounts from the seed and chosen upgrades. Apply only approved bonuses. Preserve station eligibility, preview, cancellation, skip and final victory.

## Done when

Test repeat and mixed choices across both station rewards, deterministic appearance, legal deck fit and the approved effects when equipment leaves. Check selection, rewards, ship panel and combat in the browser. Capture the same seed across three acts with contrasting upgrade paths. Run npm test and npm run typecheck.
