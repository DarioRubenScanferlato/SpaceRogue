---
id: D40
title: How should the player pick a drone target?
epic: E4
kind: decision
status: done
depends_on: []
version: beta
---

## Question

T82 needs a control for selecting enemy drones and a rule for destroying them. Should the player redirect all guns together, or pick separately for each weapon? When do enemies aim for our drones?

## Suggested answer

Use one target for all guns. Click the enemy hull or a visible drone, highlight it, and return to the hull when the target is destroyed. Give each drone two hull and no shield. Excess damage stays on the destroyed target. Enemies with anti-drone weapons prefer a live drone, breaking ties by seed. Relaunch costs the usual charge and another unit.

## Decision

Each gun has individual targeting, which you control by clicking a weapon and clicking the target. By default the weapons attack the hull, and if the target drone dies, they switch to the hull if no other drones are present.  Excess damage stays on the destroyed target. Enemies with anti-drone weapons prefer a live drone, breaking ties by seed. Relaunch costs the usual charge and another unit. Enemies also target the drone if its dps is stronger than other weapons
