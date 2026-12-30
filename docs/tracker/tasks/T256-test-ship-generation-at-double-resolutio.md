---
id: T256
title: Test ship generation at double resolution
epic: E8
kind: build
status: todo
depends_on: []
version: beta
---

## Goal

Find out whether generating ships at twice the width and height improves their appearance at game scale.

## Requirements

Experiment with the generation procedure at native 2× resolution. Compare the same approved ships and seeds with the current generator and a simple enlargement. Keep the experiment outside the shipped game.

## Done when

Provide labelled side-by-side captures at normal display size and enlarged detail. Check silhouette, deck and mount alignment, readability and rendering cost across several hulls. Document how to reproduce the comparison and whether to adopt the change. Run npm test and npm run typecheck.
