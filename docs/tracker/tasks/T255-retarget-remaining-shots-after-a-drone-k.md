---
id: T255
title: Retarget remaining shots after a drone kill
epic: E4
kind: build
status: todo
depends_on: [D40]
version: beta
---

## Goal

Keep a multi-shot weapon firing at live targets when its selected drone dies mid-volley.

## Requirements

Resolve each remaining shot using the current targeting rules for that gun, falling back to the hull when no drones remain. Keep excess damage from the killing shot on the drone. Preserve other guns’ targets, volley cost and cooldown.

## Done when

Write a failing regression test first. Cover first, middle and last shot kills, another live drone, a surviving drone and no valid target. Verify damage and resource use with fixed seeds. Capture a browser fight showing the redirected shots. Run npm test and npm run typecheck.
