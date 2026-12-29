---
id: T243
title: Show how generated ships could grow across a run
epic: E8
kind: build
status: done
depends_on: []
version: beta
---

## Goal

Explore how a small starter becomes a loaded ship through player choices.

## Requirements

Connect appearance to gameplay and bonuses. Show seeded examples at launch, mid-run and late in the run. Proposal only.

## Done when

- Compare three stages of multiple generated ships and explain the trade-offs.

## Progress log

- 2026-12-29, main. Started design examples with the existing ship generator.
- 2026-12-29, main. [Interactive ship study](../../design/ship-growth.html) uses 15 stock hull sprites and draws proposed attachments at fixed scale. Keep each cockpit and paint, let the installed equipment determine the silhouette, and let the two inter-act choices extend it (T133). Use colour and markings to identify a bonus, with the effect printed on the choice. Next step if adopted is to test one attachment with real placement and energy limits. Previewed the study and exercised every seed and build with a mock canvas. Typecheck and 641 tests passed. No gameplay changes, balance simulation or in-game playtest.
