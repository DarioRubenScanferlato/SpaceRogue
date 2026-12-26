---
id: D43
title: Enemy hull variations
epic: E8
kind: decision
status: done
depends_on: []
version: beta
---

## Question

Should each approved enemy class get seeded hull, paint and engine variations while keeping its signature silhouette and weapon cues?

## Suggested answer

Approve a pilot on one common enemy. Compare recognition at battle scale before expanding.

## Decision

We should have thematic enemies. We can have enemies ships from a specific faction for example, with same color and similar shapes, but different classes/sizes and strengths (e.g. small vessel, frigate, admiral etc). So the procedural workflow should be like:
1. pick type/faction
2. generate base ship from the faction ruleset/algorithm
