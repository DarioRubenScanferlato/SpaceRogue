---
id: T264
title: Research a dark glass UI for modals, cards and bars
epic: E9
kind: build
status: in_progress
depends_on: []
version: beta
---

## Goal

Propose a consistent design system for semi-transparent dark glass that lets the game scene show through while text, controls and bar fills stay easy to read.

## Requirements

- Study a representative modal, card and bar in the current game. Compare the flat surfaces with a dark glass treatment on both bright and dark backgrounds.
- Define reusable rules for tint, opacity, edges, highlights, spacing, text contrast and interactive states. Show how to distinguish a bar’s track, fill and segment marks.
- Assess feasibility and rendering cost in Phaser 4. Keep experiments isolated and leave the shipped UI unchanged.

## Done when

- The review brief shows matched in-game screenshots and clearly labelled prototype views for all three components at play size. Check readability in the browser over busy scenery.
- Recommend a treatment with concrete styling values, trade-offs, outstanding uncertainties and a suggested first implementation step. The owner can judge the proposal without a game-wide rollout.
- Run `npm test` and `npm run typecheck`.

## Progress log
- 2026-12-30, `main`. Compare the live Phaser surfaces with a browser-only glass treatment. Check luminance, text, controls and draw cost without changing shipped scenes.
